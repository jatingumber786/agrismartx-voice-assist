import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  getCurrentSession,
  loginWithEmail,
  loginWithPhoneOtp,
  logout as performLogout,
  signUpWithEmail,
  updateProfile as persistProfile,
} from "../lib/auth";
import { getNotifications, markAllNotificationsAsRead } from "../lib/notifications";
import { normalizeRole } from "../lib/roles";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offlineSince, setOfflineSince] = useState(null);

  async function refreshSession() {
    setLoading(true);
    try {
      const session = await getCurrentSession();
      setUser(session.user);
      setProfile(session.profile ? { ...session.profile, role: normalizeRole(session.profile.role) } : null);
      if (session.user) {
        const nextNotifications = await getNotifications(session.user.id);
        setNotifications(nextNotifications);
      } else {
        setNotifications([]);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshSession();
  }, []);

  useEffect(() => {
    function handleOffline() {
      setOfflineSince(Date.now());
    }

    function handleOnline() {
      setOfflineSince(null);
    }

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  useEffect(() => {
    if (!offlineSince || !user) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      performLogout();
      setUser(null);
      setProfile(null);
      setNotifications([]);
      setOfflineSince(null);
    }, 30 * 60 * 1000);

    return () => window.clearTimeout(timer);
  }, [offlineSince, user]);

  const value = useMemo(
    () => ({
      user,
      profile,
      notifications,
      loading,
      isAuthenticated: Boolean(user),
      async login(values) {
        await loginWithEmail(values);
        await refreshSession();
      },
      async loginWithOtp(values) {
        await loginWithPhoneOtp(values);
        await refreshSession();
      },
      async signup(values) {
        await signUpWithEmail(values);
        await refreshSession();
      },
      async logout() {
        await performLogout();
        setUser(null);
        setProfile(null);
        setNotifications([]);
      },
      async updateProfile(updates) {
        if (!user) {
          return;
        }

        const next = await persistProfile(user.id, updates);
        setProfile(next);
      },
      async markAllAlertsRead() {
        if (!user) {
          return;
        }

        await markAllNotificationsAsRead(user.id);
        const nextNotifications = await getNotifications(user.id);
        setNotifications(nextNotifications);
      },
      async reloadNotifications() {
        if (!user) {
          return;
        }

        const nextNotifications = await getNotifications(user.id);
        setNotifications(nextNotifications);
      },
    }),
    [loading, notifications, profile, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}
