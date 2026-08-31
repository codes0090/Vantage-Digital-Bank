import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";

import Login from "./pages/Login.jsx";
import TwoFactor from "./pages/TwoFactor.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import PayTransfer from "./pages/PayTransfer.jsx";
import Analytics from "./pages/Analytics.jsx";
import Statement from "./pages/Statement.jsx";
import Accounts from "./pages/Accounts.jsx";
import Beneficiaries from "./pages/Beneficiaries.jsx";
import Settings from "./pages/Settings.jsx";
import SecurityCentre from "./pages/SecurityCentre.jsx";
import AppLayout from "./components/AppLayout.jsx";

const Protected = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/verify" element={<TwoFactor />} />

      <Route
        path="/"
        element={
          <Protected>
            <AppLayout />
          </Protected>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="pay-transfer" element={<PayTransfer />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="statement" element={<Statement />} />
        <Route path="accounts" element={<Accounts />} />
        <Route path="beneficiaries" element={<Beneficiaries />} />
        <Route path="settings" element={<Settings />} />
        <Route path="security-centre" element={<SecurityCentre />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
