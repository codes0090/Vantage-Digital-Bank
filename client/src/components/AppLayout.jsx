import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";

const titles = {
  "/dashboard": "Dashboard",
  "/pay-transfer": "Payments & Transfers",
  "/analytics": "Analytics & Goals",
  "/statement": "Statement & History",
  "/accounts": "Accounts",
  "/beneficiaries": "Beneficiaries",
  "/settings": "Settings",
  "/security-centre": "Security Centre",
};

const AppLayout = () => {
  const location = useLocation();
  const title = titles[location.pathname] || "Vantage Digital Bank";

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar title={title} />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
