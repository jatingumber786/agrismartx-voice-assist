import { hasSupabase, supabase } from "./supabase";
import { readCollection, uid, updateDb } from "./utils";

export const MARKETPLACE_CATEGORIES = [
  "seed",
  "fertilizer",
  "pesticide",
  "vet_medicine",
  "tool",
  "feed",
  "other",
];

export async function getMarketplaceItems(filters = {}) {
  if (hasSupabase) {
    let query = supabase.from("marketplace").select("*");

    if (filters.category) {
      query = query.eq("category", filters.category);
    }

    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) {
      throw error;
    }
    return data;
  }

  return readCollection("marketplace")
    .filter((item) => (filters.category ? item.category === filters.category : true))
    .filter((item) => (filters.maxPrice ? Number(item.price) <= Number(filters.maxPrice) : true))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function createMarketplaceItem(payload) {
  const next = {
    id: uid("market"),
    views: 0,
    created_at: new Date().toISOString(),
    ...payload,
  };

  if (hasSupabase) {
    const { data, error } = await supabase.from("marketplace").insert(next).select().single();
    if (error) {
      throw error;
    }
    return data;
  }

  updateDb((db) => {
    db.marketplace.unshift(next);
    return db;
  });

  return next;
}

export async function incrementMarketplaceViews(id) {
  updateDb((db) => {
    db.marketplace = db.marketplace.map((entry) =>
      entry.id === id ? { ...entry, views: Number(entry.views || 0) + 1 } : entry,
    );
    return db;
  });
}
