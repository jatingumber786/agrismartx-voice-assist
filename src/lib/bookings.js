import { createNotification } from "./notifications";
import { hasSupabase, supabase } from "./supabase";
import { readCollection, uid, updateDb } from "./utils";

export function calculateBookingPricing(baseAmount) {
  const subtotal = Number(baseAmount || 0);
  const serviceCharge = Math.round(subtotal * 0.05);
  return {
    subtotal,
    serviceCharge,
    total: subtotal + serviceCharge,
  };
}

export async function getBookingsForUser(userId) {
  if (hasSupabase) {
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .or(`requester_id.eq.${userId},owner_id.eq.${userId}`)
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }
    return data;
  }

  return readCollection("bookings")
    .filter((booking) => booking.requester_id === userId || booking.owner_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function createBooking(payload) {
  const pricing = calculateBookingPricing(payload.base_amount);
  const next = {
    id: uid("booking"),
    status: "pending",
    created_at: new Date().toISOString(),
    service_charge: pricing.serviceCharge,
    total_amount: pricing.total,
    ...payload,
  };

  if (hasSupabase) {
    const { data, error } = await supabase.from("bookings").insert(next).select().single();
    if (error) {
      throw error;
    }
    return data;
  }

  updateDb((db) => {
    db.bookings.unshift(next);
    return db;
  });

  await createNotification({
    user_id: payload.owner_id,
    title: "New booking request",
    message: `${payload.requester_name} sent a booking request for ${payload.listing_title}.`,
  });

  return next;
}

export async function updateBookingStatus(bookingId, status) {
  if (hasSupabase) {
    const { data, error } = await supabase
      .from("bookings")
      .update({ status })
      .eq("id", bookingId)
      .select()
      .single();
    if (error) {
      throw error;
    }
    return data;
  }

  let updated = null;
  updateDb((db) => {
    db.bookings = db.bookings.map((entry) => {
      if (entry.id !== bookingId) {
        return entry;
      }

      updated = { ...entry, status };
      return updated;
    });
    return db;
  });

  return updated;
}
