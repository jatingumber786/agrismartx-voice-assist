import { hasSupabase, supabase } from "./supabase";
import { normalizeRole } from "./roles";
import { loadDb, uid, updateDb } from "./utils";

function getMockSession() {
  const db = loadDb();
  const sessionUser = db.authUsers.find((entry) => entry.id === db.sessionUserId);
  const profile = db.users.find((entry) => entry.user_id === db.sessionUserId);

  if (!sessionUser || !profile) {
    return { user: null, profile: null };
  }

  return {
    user: {
      id: sessionUser.id,
      email: sessionUser.email,
      phone: sessionUser.phone,
      user_metadata: {
        name: profile.name,
        phone: profile.phone,
        role: profile.role,
      },
    },
    profile,
  };
}

export async function getCurrentSession() {
  if (hasSupabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      return { user: null, profile: null };
    }

    const { data: profile } = await supabase
      .from("users")
      .select("*")
      .eq("user_id", session.user.id)
      .single();

    return { user: session.user, profile };
  }

  return getMockSession();
}

export async function signUpWithEmail(payload) {
  const role = normalizeRole(payload.role);

  if (hasSupabase) {
    const { data, error } = await supabase.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        data: {
          role,
          name: payload.name,
          phone: payload.phone,
        },
      },
    });

    if (error) {
      throw error;
    }

    return data;
  }

  updateDb((db) => {
    const existing = db.authUsers.find((entry) => entry.email === payload.email);
    if (existing) {
      throw new Error("An account with this email already exists.");
    }

    const authId = uid("auth");
    db.authUsers.push({
      id: authId,
      email: payload.email,
      password: payload.password,
      phone: payload.phone,
    });
    db.users.push({
      id: uid("profile"),
      user_id: authId,
      email: payload.email,
      name: payload.name,
      phone: payload.phone,
      role,
      location: "",
      state: "",
      pincode: "",
      profile_image: "",
      rating: 0,
      total_listings: 0,
      total_bookings: 0,
      is_verified: false,
      skills: "",
      availability: true,
    });
    db.sessionUserId = authId;
    return db;
  });

  return getMockSession();
}

export async function loginWithEmail({ email, password }) {
  if (hasSupabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      throw error;
    }
    return data;
  }

  const db = loadDb();
  const match = db.authUsers.find((entry) => entry.email === email && entry.password === password);
  if (!match) {
    throw new Error("Invalid email or password.");
  }

  updateDb((draft) => {
    draft.sessionUserId = match.id;
    return draft;
  });

  return getMockSession();
}

export async function loginWithPhoneOtp({ phone }) {
  if (hasSupabase) {
    const { data, error } = await supabase.auth.signInWithOtp({ phone });
    if (error) {
      throw error;
    }
    return data;
  }

  const db = loadDb();
  const match = db.authUsers.find((entry) => entry.phone === phone);
  if (!match) {
    throw new Error("No user found with that phone number in mock mode.");
  }

  updateDb((draft) => {
    draft.sessionUserId = match.id;
    return draft;
  });

  return getMockSession();
}

export async function logout() {
  if (hasSupabase) {
    await supabase.auth.signOut();
    return;
  }

  updateDb((db) => {
    db.sessionUserId = "";
    return db;
  });
}

export async function updateProfile(userId, updates) {
  if (hasSupabase) {
    const { data, error } = await supabase
      .from("users")
      .update(updates)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  let updated = null;
  updateDb((db) => {
    db.users = db.users.map((entry) => {
      if (entry.user_id !== userId) {
        return entry;
      }

      updated = { ...entry, ...updates };
      return updated;
    });
    return db;
  });

  return updated;
}
