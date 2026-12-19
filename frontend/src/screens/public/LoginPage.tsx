import LoginBranding from "../../features/components/LoginBranding";
import LoginForm from "../../features/components/LoginForm";

function LoginPage() {
  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row">
      <LoginBranding />
      <LoginForm />
    </div>
  );
}

export default LoginPage;