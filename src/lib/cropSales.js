import { createNotification } from "./notifications";
import { hasSupabase, supabase } from "./supabase";
import { readCollection, uid, updateDb } from "./utils";

export async function getCropPosts() {
  if (hasSupabase) {
    const { data, error } = await supabase.from("crop_posts").select("*").order("created_at", { ascending: false });
    if (error) {
      throw error;
    }
    return data;
  }

  return readCollection("crop_posts").sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function createCropPost(payload) {
  const next = {
    id: uid("crop"),
    status: "open",
    created_at: new Date().toISOString(),
    ...payload,
  };

  if (hasSupabase) {
    const { data, error } = await supabase.from("crop_posts").insert(next).select().single();
    if (error) {
      throw error;
    }
    return data;
  }

  updateDb((db) => {
    db.crop_posts.unshift(next);
    return db;
  });

  return next;
}

export async function expressCropInterest(payload) {
  const next = {
    id: uid("interest"),
    status: "pending",
    created_at: new Date().toISOString(),
    ...payload,
  };

  if (hasSupabase) {
    const { data, error } = await supabase.from("crop_interests").insert(next).select().single();
    if (error) {
      throw error;
    }
    return data;
  }

  updateDb((db) => {
    db.crop_interests.unshift(next);
    return db;
  });

  await createNotification({
    user_id: payload.farmer_id,
    title: "New crop buyer interest",
    message: `${payload.buyer_name} is interested in ${payload.crop_name}.`,
  });

  return next;
}

export async function getCropInterestsForFarmer(farmerId) {
  if (hasSupabase) {
    const { data, error } = await supabase.from("crop_interests").select("*").eq("farmer_id", farmerId);
    if (error) {
      throw error;
    }
    return data;
  }

  return readCollection("crop_interests").filter((interest) => interest.farmer_id === farmerId);
}

export async function acceptCropBuyer(interestId, postId) {
  updateDb((db) => {
    db.crop_interests = db.crop_interests.map((interest) => {
      if (interest.crop_post_id !== postId) {
        return interest;
      }

      return {
        ...interest,
        status: interest.id === interestId ? "accepted" : "rejected",
      };
    });

    db.crop_posts = db.crop_posts.map((post) =>
      post.id === postId ? { ...post, status: "sold" } : post,
    );

    return db;
  });
}
