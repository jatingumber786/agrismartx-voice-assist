const STORAGE_KEY = "agrismartx_mock_db";

const seed = {
  users: [
    {
      id: "profile-demo-farmer",
      user_id: "demo-farmer",
      email: "farmer@agrismartx.demo",
      name: "Anita Reddy",
      phone: "9876543210",
      role: "farmer",
      location: "Warangal",
      state: "Telangana",
      pincode: "506001",
      rating: 4.7,
      total_listings: 2,
      total_bookings: 3,
      is_verified: true,
      profile_image: "",
      skills: "",
      availability: true
    },
    {
      id: "profile-demo-buyer",
      user_id: "demo-buyer",
      email: "buyer@agrismartx.demo",
      name: "Rahul Sharma",
      phone: "9988776655",
      role: "buyer",
      location: "Nashik",
      state: "Maharashtra",
      pincode: "422001",
      rating: 4.3,
      total_listings: 0,
      total_bookings: 4,
      is_verified: true,
      profile_image: "",
      skills: "",
      availability: true
    }
  ],
  authUsers: [
    { id: "demo-farmer", email: "farmer@agrismartx.demo", password: "password123", phone: "9876543210" },
    { id: "demo-buyer", email: "buyer@agrismartx.demo", password: "password123", phone: "9988776655" }
  ],
  sessionUserId: "",
  listings: [
    {
      id: "listing-1",
      owner_id: "demo-farmer",
      title: "John Deere Tractor Rental",
      description: "Well-maintained tractor available for seasonal farm work.",
      type: "equipment",
      price: 2800,
      price_unit: "day",
      status: "active",
      location: "Warangal",
      category: "equipment",
      views: 18,
      image_urls: [],
      created_at: new Date().toISOString()
    },
    {
      id: "listing-2",
      owner_id: "demo-farmer",
      title: "Harvest Labor Team",
      description: "Experienced labor team available for cotton harvest.",
      type: "labor",
      price: 900,
      price_unit: "day",
      status: "active",
      location: "Hanamkonda",
      category: "labor",
      views: 7,
      image_urls: [],
      created_at: new Date().toISOString()
    }
  ],
  bookings: [],
  notifications: [],
  marketplace: [
    {
      id: "market-1",
      seller_id: "demo-farmer",
      title: "Premium Paddy Seeds",
      description: "High germination seed packets for paddy season.",
      category: "seed",
      price: 1450,
      stock: 40,
      views: 11,
      image_urls: [],
      created_at: new Date().toISOString()
    }
  ],
  crop_posts: [
    {
      id: "crop-1",
      farmer_id: "demo-farmer",
      crop_name: "Turmeric",
      quantity: 120,
      unit: "quintals",
      price_per_unit: 6400,
      location: "Warangal",
      description: "Fresh harvest, moisture controlled.",
      status: "open",
      created_at: new Date().toISOString()
    }
  ],
  crop_interests: [],
  reviews: []
};

export function uid(prefix = "id") {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function loadDb() {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return structuredClone(seed);
  }

  try {
    return JSON.parse(existing);
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return structuredClone(seed);
  }
}

export function saveDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  return db;
}

export function readCollection(name) {
  return loadDb()[name] || [];
}

export function writeCollection(name, items) {
  const db = loadDb();
  db[name] = items;
  saveDb(db);
  return items;
}

export function updateDb(mutator) {
  const db = loadDb();
  const nextDb = mutator(db) || db;
  saveDb(nextDb);
  return nextDb;
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export function formatDate(value) {
  if (!value) {
    return "N/A";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
