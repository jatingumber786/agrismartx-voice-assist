import { hasSupabase, supabase } from "./supabase";
import { readCollection, uid, updateDb } from "./utils";

export async function getReviewsForListing(listingId) {
  if (hasSupabase) {
    const { data, error } = await supabase.from("reviews").select("*").eq("listing_id", listingId);
    if (error) {
      throw error;
    }
    return data;
  }

  return readCollection("reviews").filter((review) => review.listing_id === listingId);
}

export async function addReview(payload) {
  const next = {
    id: uid("review"),
    created_at: new Date().toISOString(),
    ...payload,
  };

  if (hasSupabase) {
    const { data, error } = await supabase.from("reviews").insert(next).select().single();
    if (error) {
      throw error;
    }
    return data;
  }

  updateDb((db) => {
    db.reviews.unshift(next);
    return db;
  });

  return next;
}
