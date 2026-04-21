const services = {
  authentication: {
    label: "Authentication",
    keywords: [
      "login",
      "log in",
      "sign up",
      "signup",
      "otp",
      "password",
      "email confirmation",
      "logged out",
      "auth",
      "verify email",
      "did not receive otp",
      "cannot sign up",
    ],
    causes: [
      "Supabase Auth configuration or email/OTP delivery",
      "auth metadata not matching the profile row",
      "network or session persistence issues",
    ],
    guidance: [
      "Check whether the issue is with email/password, phone OTP, or email confirmation.",
      "If signup succeeds but the app still blocks the user, compare Supabase Auth metadata with the `users` table row.",
      "If the user was auto logged out, check connectivity because the frontend design includes offline timeout behavior.",
    ],
  },
  profile: {
    label: "Profile",
    keywords: ["profile", "avatar", "photo", "picture", "phone", "location", "skills", "availability", "profile image"],
    causes: [
      "missing `users` table row",
      "storage bucket permission issues for `profiles`",
      "frontend form fields not matching stored schema",
    ],
    guidance: [
      "Confirm whether the user is changing profile details, avatar, labor skills, or work availability.",
      "For image issues, verify the `profiles` bucket and public URL generation.",
      "If edits do not persist, inspect RLS on the `users` table and ensure the row belongs to the authenticated user.",
    ],
  },
  listings: {
    label: "Listings",
    keywords: ["listing", "rent", "equipment", "land", "labor", "livestock", "create listing", "not visible", "delete listing"],
    causes: [
      "role mismatch in frontend route handling",
      "schema mismatch in the `listings` table",
      "storage upload failures for listing images",
    ],
    guidance: [
      "Ask what listing type the user chose because equipment, land, labor, livestock, and product flows differ.",
      "If a listing is not visible, check whether its status became `deleted` or whether the frontend filter excludes its type.",
      "If image upload fails, inspect the `listings` bucket, file size, and storage permissions.",
    ],
  },
  bookings: {
    label: "Bookings",
    keywords: ["booking", "request", "approve", "reject", "cancel", "complete", "service charge", "pending", "cost calculated"],
    causes: [
      "status transition logic mismatch",
      "notification creation failure",
      "price calculation misunderstanding around the 5% service charge",
    ],
    guidance: [
      "Clarify whether the user is acting as requester or owner.",
      "Explain that `pending`, `approved`, `completed`, `cancelled`, and `rejected` are the booking states used in the app.",
      "If totals look wrong, recompute base amount plus the 5% service charge separately.",
    ],
  },
  notifications: {
    label: "Notifications",
    keywords: ["notification", "alert", "read", "mark all", "booking notification"],
    causes: [
      "notification row creation failure",
      "wrong recipient user id",
      "frontend unread state not refreshing",
    ],
    guidance: [
      "Check whether the notification should have been created by a booking or crop-interest event.",
      "If alerts are missing, verify the target `user_id` in `notifications`.",
      "If alerts remain unread after action, the frontend may not be refreshing state after the update call.",
    ],
  },
  marketplace: {
    label: "Marketplace",
    keywords: ["marketplace", "product", "seed", "fertilizer", "pesticide", "vet medicine", "tool", "feed", "out of stock"],
    causes: [
      "wrong category filter",
      "product data stored in `listings` instead of `marketplace`",
      "stock values missing or stale",
    ],
    guidance: [
      "Confirm whether the user is browsing `marketplace` items or product-style `listings` because the split is not perfectly clean.",
      "If an item does not appear, check category and price filters first.",
      "If stock is wrong, inspect the `marketplace` row instead of assuming a UI-only issue.",
    ],
  },
  crop_sales: {
    label: "Crop Sales",
    keywords: ["crop", "crop sale", "crop post", "buyer interest", "sold", "harvest", "post crop"],
    causes: [
      "interest acceptance logic marked the post as `sold`",
      "buyer interests were auto rejected after one acceptance",
      "role mismatch between farmer and buyer workflows",
    ],
    guidance: [
      "Clarify whether the user is a farmer posting a crop or a buyer expressing interest.",
      "Explain that once one buyer is accepted, the crop post becomes `sold` and others are rejected.",
      "If a buyer cannot express interest, check whether the post is already sold or route access is mismatched.",
    ],
  },
  reviews: {
    label: "Reviews",
    keywords: ["review", "rating", "comment", "feedback"],
    causes: [
      "review row missing linkage to listing or booking",
      "frontend not reloading after insert",
    ],
    guidance: [
      "Ask whether the review was meant for a listing or a booking.",
      "If the review was submitted but not visible, inspect the `reviews` table filtering logic.",
    ],
  },
  storage: {
    label: "File Storage",
    keywords: ["upload", "image", "storage", "bucket", "public url", "file"],
    causes: [
      "missing storage bucket",
      "bucket permissions or public URL issues",
      "frontend file handling mismatch",
    ],
    guidance: [
      "Identify whether the upload target should be `listings` or `profiles`.",
      "Check file size, mime type, and bucket policy when uploads fail.",
      "If the file uploads but does not render, inspect the generated public URL.",
    ],
  },
};

const roles = {
  farmer: ["farmer", "crop seller", "harvest"],
  labor: ["labor", "worker", "job seeker"],
  asset_owner: ["asset owner", "equipment owner", "livestock owner", "owner"],
  dealer: ["dealer", "inventory seller"],
  buyer: ["buyer", "customer", "shopper"],
};

const issuePlaybooks = [
  {
    key: "email_signup_failure",
    examples: ["I cannot sign up with my email", "Signup with email is failing", "User cannot register by email"],
    service: "authentication",
    role: null,
    reply:
      "This sounds like an authentication signup issue. First check whether Supabase Auth signup is failing outright, whether email confirmation is required, or whether signup succeeded but the `users` profile row was not created or linked correctly.",
    followUp: "Does the user see an explicit signup error, or do they sign up successfully but never get usable access after that?",
    causes: [
      "Supabase Auth signup settings or email confirmation requirement",
      "duplicate email or invalid password rules",
      "auth user created but profile row missing or mismatched",
    ],
    steps: [
      "Check the exact signup error message.",
      "Verify whether email confirmation is enabled.",
      "Confirm a matching `users` row exists for the new auth user.",
    ],
  },
  {
    key: "listing_not_visible",
    examples: ["My listing is not visible", "Customer says their listing disappeared", "Listing is not showing after posting"],
    service: "listings",
    role: null,
    reply:
      "This looks like a listing visibility issue. The most likely causes are that the listing status became `deleted`, the frontend filters exclude its type, or the row shape does not match what the listing pages expect.",
    followUp: "What listing type was posted, and is the listing missing from browse results, the owner's dashboard, or the detail page?",
    causes: [
      "listing status is `deleted` or otherwise excluded",
      "type mismatch between listing data and frontend filters",
      "role mismatch blocking the expected route or dashboard view",
    ],
    steps: [
      "Check the listing row status first.",
      "Confirm the listing type is one the browse page is actively showing.",
      "Verify the user is looking in the correct module if the item is product-related.",
    ],
  },
  {
    key: "booking_cost_help",
    examples: ["How is booking cost calculated?", "Why is the booking total higher?", "Explain service charge in booking"],
    service: "bookings",
    role: null,
    reply:
      "This is a booking pricing question. The frontend booking flow calculates a base amount first, then adds a 5% service charge. The final total is `base amount + service charge`.",
    followUp: "What listing price, quantity, dates, or unit count was used so we can recompute the booking total clearly?",
    causes: [
      "user expects subtotal instead of final total",
      "quantity or duration multiplied the base price before the fee was added",
      "5% service charge was not explained clearly in the UI",
    ],
    steps: [
      "Recalculate the subtotal from price and quantity or duration.",
      "Calculate 5% of that subtotal as the service charge.",
      "Add both numbers and compare with the displayed total.",
    ],
  },
  {
    key: "crop_marked_sold",
    examples: ["Why is my crop post marked sold?", "Crop listing became sold automatically", "Buyer cannot contact because crop is sold"],
    service: "crop_sales",
    role: "farmer",
    reply:
      "This is usually expected crop-sale behavior. Once a farmer accepts one buyer interest, the crop post becomes `sold` and the other buyer interests are rejected automatically.",
    followUp: "Did the farmer already accept one buyer request, or did the crop become sold without any acceptance action?",
    causes: [
      "one buyer interest was accepted",
      "crop-sale acceptance logic updated the post status to `sold`",
      "the user expected multiple buyers to remain open after acceptance",
    ],
    steps: [
      "Check whether any crop interest has status `accepted`.",
      "If yes, explain that the post is designed to become `sold` immediately after acceptance.",
      "If no, inspect crop-post status updates and interest handling logic.",
    ],
  },
  {
    key: "profile_image_upload",
    examples: ["My profile image is not uploading", "Avatar upload failed", "Profile photo not saving"],
    service: "profile",
    role: null,
    reply:
      "This looks like a profile image upload problem. The common causes are `profiles` bucket permissions, file validation issues, or a public URL/storage path problem after upload.",
    followUp: "Does the upload fail immediately, or does it succeed but the image still does not display afterward?",
    causes: [
      "permission or policy issue in the `profiles` bucket",
      "file type or size problem",
      "public URL generation or saved profile path mismatch",
    ],
    steps: [
      "Verify the `profiles` bucket exists and is writable.",
      "Check the selected image type and size.",
      "Confirm the saved profile field points to the correct uploaded file URL or path.",
    ],
  },
  {
    key: "otp_not_received",
    examples: ["A customer says they did not receive OTP", "OTP not received on phone", "Phone login code never arrived"],
    service: "authentication",
    role: null,
    reply:
      "This sounds like a phone OTP delivery issue. Start by checking whether the phone number format is valid, whether Supabase OTP delivery is configured correctly, and whether the request was rate-limited or blocked upstream.",
    followUp: "Is the customer using phone OTP login, and does the app show that the OTP request was sent successfully?",
    causes: [
      "phone auth provider or OTP delivery setup issue",
      "invalid phone number format",
      "rate limits, retries, or regional SMS delivery problems",
    ],
    steps: [
      "Confirm the phone number format being submitted.",
      "Check whether the OTP request itself returned an error.",
      "Review Supabase phone auth and provider delivery logs if available.",
    ],
  },
];

const quickReplyGroups = [
  {
    title: "Auth Help",
    prompts: [
      "I cannot sign up with my email",
      "A customer says they did not receive OTP",
      "The user did not get email confirmation",
      "The app logged the user out automatically",
    ],
  },
  {
    title: "Listings And Bookings",
    prompts: [
      "My listing is not visible",
      "How is booking cost calculated?",
      "The owner cannot approve a booking request",
      "Why is the booking still pending?",
    ],
  },
  {
    title: "Crop And Profile",
    prompts: [
      "Why is my crop post marked sold?",
      "My profile image is not uploading",
      "The labor user cannot update skills",
      "The buyer cannot express interest in a crop post",
    ],
  },
  {
    title: "Marketplace And Alerts",
    prompts: [
      "Why does the product show out of stock?",
      "The marketplace item does not appear in search",
      "The user did not receive a booking notification",
      "Notifications are not marking as read",
    ],
  },
];

function detectRole(message) {
  const text = message.toLowerCase();
  for (const [role, keywords] of Object.entries(roles)) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      return role;
    }
  }
  return null;
}

function detectPlaybook(message) {
  const text = message.toLowerCase();
  return (
    issuePlaybooks.find((playbook) =>
      playbook.examples.some((example) => text.includes(example.toLowerCase()) || example.toLowerCase().includes(text)),
    ) || null
  );
}

function detectService(message) {
  const text = message.toLowerCase();
  const matches = Object.entries(services)
    .map(([key, value]) => ({
      key,
      score: value.keywords.reduce((total, keyword) => total + (text.includes(keyword) ? 1 : 0), 0),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return matches[0]?.key || null;
}

function detectSentiment(message) {
  const text = message.toLowerCase();
  if (["urgent", "asap", "angry", "frustrated", "not working", "cannot", "can't", "failed"].some((word) => text.includes(word))) {
    return "high";
  }
  return "normal";
}

function getFollowUp(serviceKey, role) {
  if (!serviceKey) {
    return "Tell me the user's role and what exact action they were trying to complete.";
  }

  const prompts = {
    authentication: "Did the failure happen during signup, email login, phone OTP, or email confirmation?",
    profile: "Was the user updating text fields, work availability, or uploading an avatar image?",
    listings: `What listing type was involved${role ? ` for the ${role.replace("_", " ")}` : ""}: equipment, land, labor, livestock, or product?`,
    bookings: "Is the user the requester or the owner, and what booking status are they seeing now?",
    notifications: "Which action was supposed to create the alert, and who should have received it?",
    marketplace: "Is the issue in the separate marketplace catalog or a product-style listing flow?",
    crop_sales: "Is the user a farmer posting a crop or a buyer trying to express interest?",
    reviews: "Was the review tied to a listing or a completed booking?",
    storage: "Which bucket should be involved here: `listings` or `profiles`?",
  };

  return prompts[serviceKey];
}

function buildRootCauseHints(serviceKey) {
  if (!serviceKey) {
    return [
      "frontend route or state mismatch",
      "missing or inconsistent Supabase rows",
      "RLS or permission policies",
    ];
  }

  return services[serviceKey].causes;
}

export function getQuickReplyGroups() {
  return quickReplyGroups;
}

export function getQuickReplies() {
  return quickReplyGroups.flatMap((group) => group.prompts);
}

export function generateSupportReply(message) {
  const sentiment = detectSentiment(message);
  const playbook = detectPlaybook(message);

  if (playbook) {
    return {
      summary: `Matched support playbook: ${playbook.key}`,
      role: playbook.role,
      service: services[playbook.service].label,
      urgency: sentiment,
      response: playbook.reply,
      followUp: playbook.followUp,
      causes: playbook.causes,
      steps: playbook.steps,
    };
  }

  const role = detectRole(message);
  const serviceKey = detectService(message);

  if (!serviceKey) {
    return {
      summary: "I can help, but I need a little more context to classify the issue correctly.",
      role,
      service: null,
      urgency: sentiment,
      response:
        "Please describe what the customer was trying to do, which role they are using, and what went wrong. I can then map it to auth, listings, bookings, marketplace, crop sales, profile, notifications, reviews, or storage support.",
      followUp: "What exact page or action is failing for the customer?",
      causes: buildRootCauseHints(null),
      steps: [
        "Capture the user role if known.",
        "Capture the page or workflow involved.",
        "Check whether the problem is UI behavior, missing data, or permission related.",
      ],
    };
  }

  const service = services[serviceKey];
  const intro = role
    ? `This looks like a ${service.label.toLowerCase()} issue for a ${role.replace("_", " ")} user.`
    : `This looks like a ${service.label.toLowerCase()} issue.`;

  const response = [
    intro,
    `Most likely causes here are ${service.causes.slice(0, 2).join(" and ")}.`,
    ...service.guidance,
  ].join(" ");

  return {
    summary: `Detected service: ${service.label}${role ? ` | role: ${role.replace("_", " ")}` : ""}`,
    role,
    service: service.label,
    urgency: sentiment,
    response,
    followUp: getFollowUp(serviceKey, role),
    causes: buildRootCauseHints(serviceKey),
    steps: service.guidance,
  };
}
