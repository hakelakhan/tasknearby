import { Link, NavLink } from "react-router";
import { APP_NAME } from "../../../app/contants";
import APP_LOGO from "../../../assets/logo.png";
import { CURRENT_USER_ID, switchDemoUser } from "../../api/httpClient";

// Matches the users in mock/data.json.
const DEMO_USERS = [
  { id: "u1", name: "Rohit" },
  { id: "u2", name: "Priya" },
  { id: "u3", name: "Amit" },
  { id: "u4", name: "Sneha" },
];

const NAV = [
  { to: "/tasks-nearby", label: "Nearby" },
  { to: "/create-task", label: "Create" },
  { to: "/my-tasks", label: "My Tasks" },
  { to: "/profile", label: "Profile" },
];

function Header() {
  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
      <Link to="/" className="flex items-center gap-3">
        <img src={APP_LOGO} alt="" className="h-9 w-9 object-contain" />
        <span className="text-lg font-bold text-heading">{APP_NAME}</span>
      </Link>

      <nav className="order-3 flex w-full justify-between gap-4 text-sm font-semibold md:order-2 md:w-auto">
        {NAV.map(({ to, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "text-primary" : "text-gray-600")}>
            {label}
          </NavLink>
        ))}
      </nav>

      <label className="order-2 flex items-center gap-2 text-xs text-gray-500 md:order-3">
        Demo user
        <select
          value={CURRENT_USER_ID}
          onChange={(e) => switchDemoUser(e.target.value)}
          className="rounded-lg border border-gray-200 px-2 py-1.5 text-sm font-semibold text-gray-700"
        >
          {DEMO_USERS.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}

export default Header;
