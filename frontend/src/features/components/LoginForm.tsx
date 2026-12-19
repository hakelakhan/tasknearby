
import { useState, type FormEvent } from "react";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none focus:border-primary focus:ring-4 focus:ring-primary/15";
const outlineBtn =
  "flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50";

function LoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // TODO: call your login API
  };

  return (
    <div className="flex w-full flex-col items-center justify-center bg-white px-5 py-8 md:min-h-screen md:w-1/2 md:p-10">
      <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-3.5">
        <div className="mb-3 text-center">
          <h1 className="mb-1.5 text-[28px] font-semibold text-heading">Welcome Back!</h1>
          <p className="text-sm text-muted">Login to continue</p>
        </div>

        <input
          className={inputClass}
          type="text"
          placeholder="Email or Mobile Number"
          aria-label="Email or mobile number"
          autoComplete="username"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />

        <div className="relative">
          <input
            className={`${inputClass} pr-11`}
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            aria-label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            {showPassword ? "🙈" : "👁"}
          </button>
        </div>

        <button
          type="submit"
          className="w-full cursor-pointer rounded-lg bg-primary py-3 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          Login
        </button>

        <div className="flex items-center gap-3 text-xs text-gray-400 before:h-px before:flex-1 before:bg-gray-200 after:h-px after:flex-1 after:bg-gray-200">
          OR
        </div>

        <button type="button" className={outlineBtn}>
          <span className="font-bold text-blue-500">G</span> Continue with Google
        </button>
        <button type="button" className={outlineBtn}>Create Account</button>
      </form>

      <p className="mt-7 text-[13px] text-muted">A community powered by you ❤️</p>
    </div>
  );
}

export default LoginForm;