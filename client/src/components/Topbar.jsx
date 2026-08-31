import { Search, ChevronDown, LogOut, Moon, Sun } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { useNavigate } from "react-router-dom";
import NotificationsDropdown from "./NotificationsDropdown.jsx";

const Topbar = ({ title }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-white dark:bg-gray-900 dark:border-gray-800 border-b border-gray-100 flex items-center justify-between px-6">
      <h1 className="text-lg font-semibold text-navy-900 dark:text-white">{title}</h1>
      <div className="flex items-center gap-5">
        <div className="relative hidden md:block">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            placeholder="Search..."
            className="pl-9 pr-3 py-1.5 text-sm border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 rounded-lg w-56 focus:outline-none focus:ring-2 focus:ring-navy-800"
          />
        </div>

        <button onClick={toggleTheme} className="text-gray-500 dark:text-gray-300" title="Toggle dark mode">
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <NotificationsDropdown />

        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-navy-900 text-white flex items-center justify-center text-xs font-semibold">
            {user?.fullName?.charAt(0) || "U"}
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200 hidden sm:block">
            {user?.fullName || "User"}
          </span>
          <ChevronDown size={14} className="text-gray-400" />
        </div>
        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="text-gray-400 hover:text-red-500"
          title="Sign out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};

export default Topbar;
