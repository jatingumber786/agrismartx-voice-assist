const knowledgeSections = [
  {
    title: "Roles Covered",
    items: [
      "farmer",
      "labor",
      "asset_owner",
      "dealer",
      "buyer",
      "legacy aliases: equipment_owner, livestock_owner",
    ],
  },
  {
    title: "Services Covered",
    items: [
      "Authentication",
      "User profile",
      "Agri listings",
      "Booking",
      "Notification",
      "Product marketplace",
      "Crop sales",
      "Reviews",
      "File and image storage",
    ],
  },
  {
    title: "High-Risk Causes To Check",
    items: [
      "role mismatch between current and legacy role models",
      "Supabase `users` row missing or inconsistent with auth metadata",
      "RLS or permission failures",
      "storage bucket problems in `profiles` or `listings`",
      "schema mismatch against frontend expectations",
      "product confusion between `listings` and `marketplace`",
    ],
  },
  {
    title: "Key Support Questions",
    items: [
      "What role is the user?",
      "Which workflow is involved: auth, listing, booking, crop sale, marketplace, profile, or storage?",
      "Is the user acting as buyer/requester or owner/seller?",
      "Is this intended business behavior or actual current frontend behavior?",
      "Could this be caused by UI logic, missing data, or permissions?",
    ],
  },
  {
    title: "Common Customer Intents",
    items: [
      "I cannot sign up with my email",
      "My listing is not visible",
      "How is booking cost calculated?",
      "Why is my crop post marked sold?",
      "My profile image is not uploading",
      "A customer says they did not receive OTP",
      "The user did not get email confirmation",
      "The marketplace item does not appear in search",
      "The labor user cannot update skills",
      "Notifications are not marking as read",
    ],
  },
];

function KnowledgeBase() {
  return (
    <div className="stack">
      <section className="card stack">
        <span className="pill">Support Reference</span>
        <h1 className="page-title">AgriSmartX Support Knowledge Base</h1>
        <p className="page-subtitle">
          This page packages the core project understanding behind the support AI so your team can review the logic it uses when
          triaging customer issues.
        </p>
      </section>

      <section className="grid grid-2">
        {knowledgeSections.map((section) => (
          <article key={section.title} className="card stack">
            <h2>{section.title}</h2>
            <div className="list">
              {section.items.map((item) => (
                <div key={item} className="info-panel">{item}</div>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

export default KnowledgeBase;
