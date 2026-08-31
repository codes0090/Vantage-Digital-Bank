import { NavLink } from "react-router-dom";
import { LayoutDashboard, ArrowLeftRight, Wallet, LineChart, ShieldCheck, Settings, Users, FileText } from "lucide-react";
import Logo from "./Logo.jsx";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/pay-transfer", label: "Pay & Transfer", icon: ArrowLeftRight },
  { to: "/accounts", label: "Accounts", icon: Wallet },
  { to: "/statement", label: "Statement", icon: FileText },
  { to: "/analytics", label: "Wealth", icon: LineChart },
  { to: "/beneficiaries", label: "Beneficiaries", icon: Users },
];

const Sidebar = () => {
  return (
    <aside className="w-60 bg-white dark:bg-gray-900 dark:border-gray-800 border-r border-gray-100 flex flex-col min-h-screen">
      <div className="p-5 border-b border-gray-100 dark:border-gray-800">
        <Logo />
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-navy-900 text-white"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-gray-100 dark:border-gray-800 space-y-1">
        <NavLink
          to="/security-centre"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
              isActive ? "bg-navy-900 text-white" : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`
          }
        >
          <ShieldCheck size={18} />
          Security Centre
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
              isActive ? "bg-navy-900 text-white" : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`
          }
        >
          <Settings size={18} />
          Settings
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
