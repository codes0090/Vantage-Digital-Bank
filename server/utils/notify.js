import Notification from "../models/Notification.js";

export const createNotification = async (userId, { type, title, message }) => {
  try {
    await Notification.create({ user: userId, type, title, message });
  } catch (err) {
    console.error("Failed to create notification:", err.message);
  }
};
