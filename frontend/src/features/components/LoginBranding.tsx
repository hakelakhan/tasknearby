import { APP_NAME, APP_TAGLINE } from "../../app/contants";
import loginIllustration from "../../assets/login-page-illustrative.png"
import "./LoginBranding.css"
function LoginBranding() {
    return (
    <div className="login-branding">

      {/* App name at the top */}
      <div className="branding-header">
        <span className="branding-app-name">{APP_NAME}</span>
      </div>
      {/* Main content */}
      <div className="branding-content">

        <div className="location-icon">
          📍
        </div>

        <h1>{APP_NAME}</h1>
        <p>{APP_TAGLINE}</p>

      </div>

 {/* Background illustration */}
      <div
        className="branding-illustration"
        style={{ backgroundImage: `url(${loginIllustration})` }}
      />


    </div>)

}
export default LoginBranding;