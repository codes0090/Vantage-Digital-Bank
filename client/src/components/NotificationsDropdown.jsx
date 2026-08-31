import { useEffect, useState, useRef } from "react";
import { Bell, CircleDot, CheckCheck } from "lucide-react";
import api from "../api/axios.js";

const iconColors = {
  login: "text-blue-500",
  transfer: "text-green-600",
  low_balance: "text-red-500",
  bill_due: "text-gold-500",
  security: "text-navy-800",
  general: "text-gray-400",
};

const NotificationsDropdown = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const ref = useRef(null);

  const fetchNotifications = () => {
    api
      .get("/notifications")
      .then((res) => {
        setNotifications(res.data.notifications);
        setUnreadCount(res.data.unreadCount);
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAllRead = async () => {
    await api.patch("/notifications/read-all");
    fetchNotifications();
  };

  const markOneRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    fetchNotifications();
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((v) => !v)} className="relative text-gray-500 dark:text-gray-300">
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-900 dark:border-gray-800 border border-gray-100 rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto">
          <div className="flex justify-between items-center px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <h4 className="font-semibold text-sm text-navy-900 dark:text-white">Notifications</h4>
            <button onClick={markAllRead} className="text-xs text-navy-800 dark:text-gold-400 flex items-center gap-1">
              <CheckCheck size={12} /> Mark all read
            </button>
          </div>
          {notifications.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-6">No notifications yet.</p>
          )}
          {notifications.map((n) => (
            <button
              key={n._id}
              onClick={() => markOneRead(n._id)}
              className={`w-full text-left px-4 py-3 border-b border-gray-50 dark:border-gray-800 flex gap-2 ${
                !n.read ? "bg-blue-50/40 dark:bg-gray-800/60" : ""
              }`}
            >
              <CircleDot size={14} className={`mt-0.5 flex-shrink-0 ${iconColors[n.type] || "text-gray-400"}`} />
              <div>
                <p className="text-xs font-medium text-navy-900 dark:text-gray-100">{n.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{n.message}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsDropdown;
