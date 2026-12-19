
import { useState, type FormEvent } from "react";
import "./LoginForm.css";

function LoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // TODO: call your login API with identifier and password
  };

  return (
    <div className="login-form-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <div className="login-heading">
          <h1>Welcome Back!</h1>
          <p>Login to continue</p>
        </div>

        <input
          className="login-input"
          type="text"
          placeholder="Email or Mobile Number"
          aria-label="Email or mobile number"
          autoComplete="username"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />

        <div className="password-wrapper">
          <input
            className="login-input"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            aria-label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            className="password-toggle"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((s) => !s)}
          >
            {showPassword ? "🙈" : "👁"}
          </button>
        </div>

        <button type="submit" className="btn btn-primary">Login</button>

        <div className="divider"><span>OR</span></div>

        <button type="button" className="btn btn-outline">
          <span className="google-icon">G</span> Continue with Google
        </button>
        <button type="button" className="btn btn-outline">Create Account</button>
      </form>

      <p className="login-tail">A community powered by you ❤️</p>
    </div>
  );
}

export default LoginForm;