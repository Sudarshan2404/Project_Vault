import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";
import Logo from "../assets/Logo.svg";
import HomeIcon from "../assets/navcons/Home.svg";
import ExploreIcon from "../assets/navcons/Explore.svg";
import notiIcon from "../assets/navcons/Notifications.svg";
import ProfileIcon from "../assets/navcons/person.svg";
import LogoutIcon from "../assets/logout.svg";
import useAuth from "../hooks/Useauth";
import { DEFAULT_AVATAR, getApiErrorMessage, handleImageError } from "../lib/utils";

const navItems = [
  { to: "/", label: "Home", icon: HomeIcon, end: true },
  { to: "/explore", label: "Explore", icon: ExploreIcon, end: false },
  {
    to: "/notifications",
    label: "Notifications",
    icon: notiIcon,
    end: false,
  },
  { to: "/profile", label: "Profile", icon: ProfileIcon, end: false },
];

const Vertnav = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const displayName =
    user?.name && user.name.length > 18 ? user.name.split(" ")[0] : user?.name;

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Logged out successfully");
      navigate("/auth", { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not log out"));
    } finally {
      setLoggingOut(false);
      setMobileOpen(false);
    }
  };

  const sidebarContent = (onNavigate?: () => void) => (
    <>
      <div className="mb-4 border-b border-gray-800 px-2 pb-4">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex h-12 items-center gap-3"
        >
          <img
            className="h-9 w-9 rounded-[10px]"
            src={Logo}
            alt="Project Vault logo"
          />
          <span className="kavoon text-lg text-white">Project Vault</span>
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-1.5">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                isActive
                  ? "bg-[#4345A6]/25 text-white"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <img
              className="h-6 w-6 filter invert"
              src={item.icon}
              alt=""
              aria-hidden="true"
            />
            <span className="Roboto text-[16px] font-bold">{item.label}</span>
          </NavLink>
        ))}

        <Link
          to="/projects/new"
          onClick={onNavigate}
          className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#4345A6] px-4 py-2.5 text-center text-[15px] font-semibold text-white transition-colors hover:bg-[#4f52c4]"
        >
          <span aria-hidden="true" className="text-lg leading-none">
            +
          </span>
          Share Project
        </Link>
      </nav>

      <div className="mt-4 border-t border-gray-800 pt-4">
        <div className="flex items-center gap-3 rounded-xl p-2">
          <Link to="/profile" onClick={onNavigate} className="shrink-0">
            <img
              className="h-11 w-11 rounded-full border border-[#4345A6] object-cover"
              src={user?.avtar || DEFAULT_AVATAR}
              onError={handleImageError}
              alt="User avatar"
            />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-center gap-2">
              <h2 className="Roboto truncate text-[15px] font-semibold text-white">
                {displayName}
              </h2>
              <button
                type="button"
                className="ml-auto shrink-0 rounded-md p-1 transition-colors hover:bg-white/10 disabled:opacity-50"
                onClick={handleLogout}
                disabled={loggingOut}
                aria-label="Log out"
                title="Log out"
              >
                <img
                  className="h-[19px] w-[19px] cursor-pointer"
                  src={LogoutIcon}
                  alt=""
                  aria-hidden="true"
                />
              </button>
            </div>
            <h4 className="truncate text-[13px] text-gray-400">
              @{user?.username}
            </h4>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-72 flex-col border-r border-gray-800 bg-[#01001F] px-3 py-4 md:flex">
        {sidebarContent()}
      </aside>

      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-gray-800 bg-[#01001F]/95 px-4 backdrop-blur-sm md:hidden">
        <Link to="/" className="flex items-center gap-2">
          <img
            className="h-8 w-8 rounded-[10px]"
            src={Logo}
            alt="Project Vault logo"
          />
          <span className="kavoon text-lg text-white">Project Vault</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-lg border border-gray-700 p-2 text-white transition-colors hover:bg-white/5"
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex h-full w-72 max-w-[85%] flex-col overflow-y-auto border-r border-gray-800 bg-[#01001F] px-3 py-4">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 z-10 rounded-lg p-2 text-gray-300 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Close navigation menu"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <div className="flex min-h-0 flex-1 flex-col pr-8">
              {sidebarContent(() => setMobileOpen(false))}
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

export default Vertnav;
