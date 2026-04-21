import { readCollection, uid, updateDb } from "./utils";

export async function getNotifications(userId) {
  return readCollection("notifications")
    .filter((notification) => notification.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function createNotification(notification) {
  const next = {
    id: uid("notification"),
    is_read: false,
    created_at: new Date().toISOString(),
    ...notification,
  };

  updateDb((db) => {
    db.notifications.unshift(next);
    return db;
  });

  return next;
}

export async function markNotificationAsRead(notificationId) {
  updateDb((db) => {
    db.notifications = db.notifications.map((notification) =>
      notification.id === notificationId ? { ...notification, is_read: true } : notification,
    );
    return db;
  });
}

export async function markAllNotificationsAsRead(userId) {
  updateDb((db) => {
    db.notifications = db.notifications.map((notification) =>
      notification.user_id === userId ? { ...notification, is_read: true } : notification,
    );
    return db;
  });
}
