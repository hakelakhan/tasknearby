import LoginBranding from "../../features/components/LoginBranding";
import LoginForm from "../../features/components/LoginForm";
import "./LoginPage.css";


function LoginPage() {
    return (
        <div className="login-page-container">
            <LoginBranding/>
            <LoginForm/>
        </div>
    );
}
export default LoginPage;