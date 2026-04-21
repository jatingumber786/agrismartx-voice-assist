export const ACTIVE_ROLES = [
  "farmer",
  "labor",
  "asset_owner",
  "dealer",
  "buyer",
];

export const LEGACY_ROLE_ALIASES = {
  equipment_owner: "asset_owner",
  livestock_owner: "asset_owner",
};

export const ROLE_LABELS = {
  farmer: "Farmer",
  labor: "Labor",
  asset_owner: "Asset Owner",
  dealer: "Dealer",
  buyer: "Buyer",
  equipment_owner: "Equipment Owner",
  livestock_owner: "Livestock Owner",
};

export const DASHBOARD_TABS = {
  farmer: ["overview", "my listings", "crop sales", "bookings", "requests", "alerts"],
  labor: ["overview", "work profile", "find work", "job requests", "alerts"],
  asset_owner: ["overview", "my assets", "requests", "earnings", "alerts"],
  dealer: ["overview", "inventory", "sales", "purchases", "alerts"],
  buyer: ["overview", "crop feed", "shop", "alerts"],
};

export function normalizeRole(role) {
  return LEGACY_ROLE_ALIASES[role] || role;
}

export function hasRoleAccess(userRole, allowedRoles = []) {
  if (!allowedRoles.length) {
    return true;
  }

  return allowedRoles.includes(normalizeRole(userRole));
}
