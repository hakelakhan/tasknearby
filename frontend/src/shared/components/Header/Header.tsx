import { useState } from "react";
import { Link } from "react-router";
import { APP_NAME } from "../../../app/contants";
import APP_LOGO from "../../../assets/logo.png";

export interface UserInfo {
  name: string;
  email: string;
  profilePictureUrl: string;
}

function Header() {
  const [userInfo] = useState<UserInfo | null>(null);

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
      {/* Left side: logo + app name */}
      <Link to="/" className="flex items-center gap-3">
        <img src={APP_LOGO} alt="" className="h-9 w-9 object-contain" />
        <span className="text-lg font-bold text-heading">{APP_NAME}</span>
      </Link>

      {/* Right side: user info or Login button */}
      <div className="flex items-center gap-3">
        {userInfo !== null ? (
          <>
            <img
              src={userInfo.profilePictureUrl}
              alt={userInfo.name}
              className="h-9 w-9 rounded-full object-cover"
            />
            <span className="hidden text-sm font-medium text-gray-700 sm:inline">
              Welcome, {userInfo.name}!
            </span>
          </>
        ) : (
          <Link
            to="/login"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            Login
          </Link>
        )}
      </div>
    </header>
  );
}

export default Header;