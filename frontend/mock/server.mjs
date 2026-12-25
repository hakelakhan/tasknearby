// Mock backend for local development: `npm run mock`.
// Loads data.json into memory, so restarting the server resets all changes.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const { users, tasks } = JSON.parse(readFileSync(new URL("./data.json", import.meta.url), "utf8"));
const PORT = Number(process.env.PORT) || 4000;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const check = (ok, status, message) => {
  if (!ok) throw new HttpError(status, message);
};

const summary = (id) => {
  const user = users.find((u) => u.id === id);
  return user ? { id: user.id, name: user.name, rating: user.rating, phone: user.phone } : null;
};

// data.json stores user ids; responses include the user's name and rating.
const present = ({ createdById, acceptedById, assignments, ...task }) => ({
  ...task,
  createdBy: summary(createdById),
  acceptedBy: acceptedById ? summary(acceptedById) : null,
  assignments: assignments.map(({ volunteerId, ...a }) => ({ volunteer: summary(volunteerId), ...a })),
});

// Latest reported volunteer position per task.
const locations = new Map();

const profile = (id) => {
  const user = users.find((u) => u.id === id);
  const done = tasks.filter((t) => t.status === "completed" && t.acceptedById === id);
  return {
    ...user,
    stats: {
      tasksCompleted: done.length,
      totalEarnings: done.reduce((sum, t) => sum + t.reward, 0),
    },
  };
};

function userRoute(method, userId, body) {
  if (method === "GET") return [200, profile(userId)];
  check(method === "PATCH", 404, "Not found");
  const user = users.find((u) => u.id === userId);
  const changes = {};
  for (const key of ["name", "email", "phone"]) {
    if (body[key] === undefined) continue;
    check(typeof body[key] === "string" && body[key].trim(), 400, `${key} is required`);
    changes[key] = body[key].trim();
  }
  check(!changes.email || /^\S+@\S+\.\S+$/.test(changes.email), 400, "Enter a valid email");
  check(!changes.phone || /^\+?[\d ]{10,16}$/.test(changes.phone), 400, "Enter a valid phone number");
  Object.assign(user, changes);
  return [200, profile(userId)];
}

function locationRoute(method, task, userId, body) {
  check([task.createdById, task.acceptedById].includes(userId), 403, "Not your task");
  if (method === "PUT") {
    check(task.acceptedById === userId, 403, "Only the volunteer can share a location");
    check(["accepted", "in_progress"].includes(task.status), 409, "Task is not being tracked");
    check(Number.isFinite(body.lat) && Number.isFinite(body.lng), 400, "lat and lng are required");
    locations.set(task.id, {
      volunteerId: userId, lat: body.lat, lng: body.lng, updatedAt: new Date().toISOString(),
    });
  } else {
    check(method === "GET", 404, "Not found");
  }
  const found = locations.get(task.id);
  // Never show the position left behind by an earlier volunteer.
  return [200, found && found.volunteerId === task.acceptedById ? found : null];
}

const distanceKm = (a, b) => {
  const rad = (deg) => (deg * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

const FIELDS = ["type", "title", "description", "reward", "pickup", "drop"];
const pickFields = (body) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const validate = (task) => {
  check(["Shopping", "Delivery", "Assistance"].includes(task.type), 400, "Invalid task type");
  check(typeof task.title === "string" && task.title.trim(), 400, "Title is required");
  check(Number.isFinite(task.reward) && task.reward > 0, 400, "Reward must be a positive number");
  for (const key of ["pickup", "drop"]) {
    const l = task[key];
    check(l?.label && Number.isFinite(l.lat) && Number.isFinite(l.lng), 400, `Invalid ${key} location`);
  }
};

const activeAssignment = (task) => task.assignments.find((a) => a.outcome === "active");

const actions = {
  accept(task, userId, _body, now) {
    check(task.status === "open", 409, "Task is no longer open");
    check(task.createdById !== userId, 403, "You cannot accept your own task");
    task.status = "accepted";
    task.acceptedById = userId;
    task.assignments.push({
      volunteerId: userId, outcome: "active", acceptedAt: now,
      startedAt: null, endedAt: null, abandonReason: null,
    });
  },
  start(task, userId, _body, now) {
    check(task.acceptedById === userId, 403, "Only the assigned volunteer can start");
    check(task.status === "accepted", 409, "Task cannot be started now");
    task.status = "in_progress";
    activeAssignment(task).startedAt = now;
  },
  complete(task, userId, _body, now) {
    check(task.acceptedById === userId, 403, "Only the assigned volunteer can complete");
    check(task.status === "in_progress", 409, "Start the task before completing it");
    Object.assign(activeAssignment(task), { outcome: "completed", endedAt: now });
    task.status = "completed";
    task.completedAt = now;
  },
  abandon(task, userId, body, now) {
    check(task.acceptedById === userId, 403, "Only the assigned volunteer can abandon");
    check(["accepted", "in_progress"].includes(task.status), 409, "Task cannot be abandoned now");
    Object.assign(activeAssignment(task), {
      outcome: "abandoned", endedAt: now, abandonReason: body.reason ?? null,
    });
    task.status = "open"; // available to the next volunteer
    task.acceptedById = null;
  },
  cancel(task, userId, body, now) {
    check(task.createdById === userId, 403, "Only the creator can cancel");
    check(["open", "accepted"].includes(task.status), 409, "Task cannot be cancelled now");
    const active = activeAssignment(task);
    if (active) Object.assign(active, { outcome: "cancelled", endedAt: now });
    task.status = "cancelled";
    task.acceptedById = null;
    task.cancelledAt = now;
    task.cancelReason = body.reason ?? null;
  },
};

function route(method, url, userId, body) {
  const parts = url.pathname.split("/").filter(Boolean); // ["api", "tasks", ...]
  const [root, resource, id, sub] = parts;
  const query = url.searchParams;
  check(root === "api", 404, "Not found");
  check(summary(userId), 401, "Unknown or missing X-User-Id");
  const now = new Date().toISOString();

  if (resource === "users" && id === "me" && !sub) return userRoute(method, userId, body);

  if (resource === "users" && sub === "tasks" && method === "GET") {
    check(id === userId, 403, "You can only list your own tasks");
    const filters = {
      created: (t) => t.createdById === id,
      accepted: (t) => t.assignments.some((a) => a.volunteerId === id && ["active", "completed", "cancelled"].includes(a.outcome)),
      abandoned: (t) => t.assignments.some((a) => a.volunteerId === id && a.outcome === "abandoned"),
    };
    const filter = query.get("filter");
    check(Object.hasOwn(filters, filter ?? ""), 400, "filter must be created, accepted or abandoned");
    const status = query.get("status");
    return [200, tasks.filter((t) => filters[filter](t) && (!status || t.status === status)).map(present)];
  }

  check(resource === "tasks", 404, "Not found");

  if (!id && method === "POST") {
    const fields = pickFields(body);
    const draft = { description: "", ...fields };
    validate(draft);
    const task = {
      id: `t${Date.now()}`, ...draft, status: "open", createdById: userId, acceptedById: null,
      assignments: [], createdAt: now, updatedAt: now,
      completedAt: null, cancelledAt: null, cancelReason: null,
    };
    tasks.push(task);
    return [201, present(task)];
  }

  if (id === "nearby" && method === "GET") {
    const here = { lat: Number(query.get("lat") ?? NaN), lng: Number(query.get("lng") ?? NaN) };
    check(Number.isFinite(here.lat) && Number.isFinite(here.lng), 400, "lat and lng are required");
    const radius = Number(query.get("radiusKm") ?? 5);
    const type = query.get("type");
    const found = tasks
      .filter((t) => t.status === "open" && t.createdById !== userId && (!type || t.type === type))
      .map((t) => ({ ...present(t), distanceKm: Math.round(distanceKm(here, t.pickup) * 10) / 10 }))
      .filter((t) => t.distanceKm <= radius)
      .sort((a, b) => a.distanceKm - b.distanceKm);
    return [200, found];
  }

  const task = tasks.find((t) => t.id === id);
  check(task, 404, "Task not found");

  if (sub === "location") return locationRoute(method, task, userId, body);

  if (!sub && method === "GET") return [200, present(task)];

  if (!sub && method === "PATCH") {
    check(task.createdById === userId, 403, "Only the creator can edit");
    check(task.status === "open", 409, "Only open tasks can be edited");
    const changes = pickFields(body);
    validate({ ...task, ...changes });
    Object.assign(task, changes, { updatedAt: now });
    return [200, present(task)];
  }

  if (method === "POST" && Object.hasOwn(actions, sub ?? "")) {
    actions[sub](task, userId, body, now);
    task.updatedAt = now;
    return [200, present(task)];
  }

  throw new HttpError(404, "Not found");
}

createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-User-Id");
  if (req.method === "OPTIONS") return res.writeHead(204).end();

  let status, payload;
  try {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    let body = {};
    try {
      if (raw) body = JSON.parse(raw) ?? {};
    } catch {
      throw new HttpError(400, "Invalid JSON");
    }
    [status, payload] = route(req.method, new URL(req.url, "http://localhost"), req.headers["x-user-id"], body);
  } catch (error) {
    status = error.status ?? 500;
    payload = { message: error.message };
    if (status === 500) console.error(error);
  }
  res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(payload));
}).listen(PORT, () => console.log(`Mock API on http://localhost:${PORT}/api`));
