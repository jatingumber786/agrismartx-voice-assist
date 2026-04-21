import { hasSupabase, supabase } from "./supabase";
import { readCollection, uid, updateDb } from "./utils";

export async function getListings(filters = {}) {
  if (hasSupabase) {
    let query = supabase.from("listings").select("*").neq("status", "deleted");

    if (filters.type) {
      query = query.eq("type", filters.type);
    }

    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) {
      throw error;
    }
    return data;
  }

  return readCollection("listings")
    .filter((listing) => listing.status !== "deleted")
    .filter((listing) => (filters.type ? listing.type === filters.type : true))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function getListingById(id) {
  if (hasSupabase) {
    const { data, error } = await supabase.from("listings").select("*").eq("id", id).single();
    if (error) {
      throw error;
    }
    return data;
  }

  return readCollection("listings").find((listing) => listing.id === id) || null;
}

export async function createListing(payload) {
  const next = {
    id: uid("listing"),
    views: 0,
    status: "active",
    created_at: new Date().toISOString(),
    ...payload,
  };

  if (hasSupabase) {
    const { data, error } = await supabase.from("listings").insert(next).select().single();
    if (error) {
      throw error;
    }
    return data;
  }

  updateDb((db) => {
    db.listings.unshift(next);
    const profile = db.users.find((entry) => entry.user_id === payload.owner_id);
    if (profile) {
      profile.total_listings = Number(profile.total_listings || 0) + 1;
    }
    return db;
  });

  return next;
}

export async function incrementListingViews(id) {
  if (hasSupabase) {
    const record = await getListingById(id);
    const { error } = await supabase.from("listings").update({ views: Number(record.views || 0) + 1 }).eq("id", id);
    if (error) {
      throw error;
    }
    return;
  }

  updateDb((db) => {
    db.listings = db.listings.map((entry) =>
      entry.id === id ? { ...entry, views: Number(entry.views || 0) + 1 } : entry,
    );
    return db;
  });
}

export async function softDeleteListing(id) {
  if (hasSupabase) {
    const { error } = await supabase.from("listings").update({ status: "deleted" }).eq("id", id);
    if (error) {
      throw error;
    }
    return;
  }

  updateDb((db) => {
    db.listings = db.listings.map((entry) =>
      entry.id === id ? { ...entry, status: "deleted" } : entry,
    );
    return db;
  });
}
