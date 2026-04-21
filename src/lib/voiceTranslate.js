// ── Language detection ────────────────────────────────────────────────────

export function detectLanguage(text) {
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0A00-\u0A7F]/.test(text)) return "pa";

  const lower = text.toLowerCase();

  // Punjabi latin — expanded
  const pa = [
    "kida", "kiddan", "ki haal", "sat sri akal", "menu", "menu nahi", "tera", "mera",
    "hunda", "nahi hunda", "oye", "yaar", "pareshani", "samasya", "listing nahi",
    "booking nahi", "profile nahi", "otp nahi", "login nahi", "signup nahi",
    "fasal", "fasal vech", "khareeddar", "sold ho", "notification nahi",
    "marketplace", "upload nahi", "photo nahi", "review nahi", "kyon nahi",
    "ki problem", "ki dikkat", "nahi aa raha", "nahi chal raha", "paise",
  ];
  if (pa.some((w) => lower.includes(w))) return "pa";

  // Hindi latin — expanded
  const hi = [
    "mujhe", "meri", "mera", "kya", "kyun", "kyunki", "nahi", "nahin", "karo",
    "kaise", "samajh", "dikkat", "ho raha", "nahi ho", "nahi aa", "nahi chal",
    "login nahi", "signup nahi", "otp nahi mila", "email nahi", "profile nahi",
    "listing nahi dikh", "booking nahi", "fasal", "kisan", "khareedaar",
    "bik gayi", "sold ho gayi", "notification nahi", "alert nahi",
    "marketplace mein", "upload nahi", "photo nahi", "review nahi dikh",
    "paisa", "charge", "service charge", "pending hai", "approved nahi",
    "cancel", "reject", "image nahi", "avatar nahi", "skills nahi",
    "mujhe madad", "help chahiye", "problem hai", "kaam nahi kar",
  ];
  if (hi.some((w) => lower.includes(w))) return "hi";

  return "en";
}

// ── Keyword bridge: translate Hindi/Punjabi speech to English keywords ────
// so generateSupportReply (which only understands English) can match services

const hiBridge = {
  "login nahi":        "cannot login",
  "login nahi ho":     "cannot login",
  "signup nahi":       "cannot sign up",
  "otp nahi mila":     "did not receive otp",
  "otp nahi":          "did not receive otp",
  "email nahi mila":   "email confirmation not received",
  "profile nahi":      "profile not updating",
  "photo nahi":        "profile image not uploading",
  "avatar nahi":       "avatar upload failed",
  "listing nahi dikh": "my listing is not visible",
  "listing nahi":      "listing not visible",
  "booking nahi":      "booking not working",
  "booking ka paisa":  "booking cost calculated",
  "service charge":    "service charge in booking",
  "pending hai":       "booking still pending",
  "fasal bik gayi":    "crop post marked sold",
  "fasal sold":        "crop marked sold",
  "khareedaar":        "buyer interest crop",
  "notification nahi": "did not receive notification",
  "alert nahi":        "notifications not marking as read",
  "marketplace":       "marketplace item not appearing",
  "upload nahi":       "image not uploading",
  "image nahi":        "profile image not uploading",
  "review nahi":       "review not visible",
  "skills nahi":       "labor user cannot update skills",
  "madad chahiye":     "need help",
  "problem hai":       "there is a problem",
  "kaam nahi":         "not working",
};

const paBridge = {
  "login nahi":        "cannot login",
  "signup nahi":       "cannot sign up",
  "otp nahi":          "did not receive otp",
  "listing nahi":      "my listing is not visible",
  "booking nahi":      "booking not working",
  "fasal sold":        "crop post marked sold",
  "fasal vech":        "crop sale problem",
  "khareeddar":        "buyer interest crop",
  "notification nahi": "did not receive notification",
  "upload nahi":       "image not uploading",
  "photo nahi":        "profile image not uploading",
  "profile nahi":      "profile not updating",
  "review nahi":       "review not visible",
  "marketplace":       "marketplace item not appearing",
  "pareshani":         "there is a problem",
  "samasya":           "there is a problem",
  "nahi chal raha":    "not working",
  "nahi aa raha":      "not working",
};

export function bridgeToEnglish(text, lang) {
  if (lang === "en") return text;
  const lower = text.toLowerCase();
  const bridge = lang === "hi" ? hiBridge : paBridge;
  for (const [key, val] of Object.entries(bridge)) {
    if (lower.includes(key)) return val;
  }
  // Return original — generateSupportReply will handle unknown gracefully
  return text;
}

// ── Full translated replies keyed by service ─────────────────────────────

const replies = {
  hi: {
    greeting:
      "नमस्ते! मैं AgriSmartX सहायक हूँ। अपनी समस्या बताइए — लॉगिन, लिस्टिंग, बुकिंग, फसल बिक्री, प्रोफाइल, नोटिफिकेशन, या किसी भी सेवा के बारे में।",
    unknown:
      "मुझे थोड़ी और जानकारी चाहिए। कृपया बताएं — आप कौन सा काम कर रहे थे, आपकी भूमिका क्या है (किसान, मजदूर, खरीदार, डीलर), और क्या गलत हुआ।",
    authentication:
      "यह लॉगिन या साइनअप की समस्या लगती है। पहले जाँचें कि ईमेल सही है या नहीं। अगर OTP नहीं मिला तो Supabase का फोन ऑथ कॉन्फिग देखें। अगर साइनअप हो गया लेकिन ऐप काम नहीं कर रहा, तो users टेबल में रिकॉर्ड बना है या नहीं यह देखें।",
    profile:
      "यह प्रोफाइल की समस्या है। अगर फोटो अपलोड नहीं हो रही तो profiles bucket की permissions जाँचें। अगर जानकारी सेव नहीं हो रही तो users टेबल पर RLS पॉलिसी देखें और पक्का करें कि रो उसी यूज़र की है।",
    listings:
      "यह लिस्टिंग की समस्या है। पहले लिस्टिंग का स्टेटस देखें — कहीं deleted तो नहीं हो गया। फिर जाँचें कि लिस्टिंग का टाइप (equipment, land, labor, livestock) सही फ़िल्टर में आ रहा है या नहीं। इमेज अपलोड फेल हो तो listings bucket और फाइल साइज़ देखें।",
    bookings:
      "यह बुकिंग की समस्या है। बुकिंग की स्थिति pending, approved, completed, cancelled या rejected हो सकती है। कुल राशि = बेस अमाउंट + 5% सर्विस चार्ज। जाँचें कि यूज़र requester है या owner, और अभी कौन सा स्टेटस दिख रहा है।",
    notifications:
      "यह नोटिफिकेशन की समस्या है। जाँचें कि notifications टेबल में सही user_id को रो बनी है या नहीं। अगर नोटिफिकेशन आई लेकिन read नहीं हो रही, तो फ्रंटएंड स्टेट रिफ्रेश नहीं हो रहा होगा।",
    marketplace:
      "यह मार्केटप्लेस की समस्या है। पहले कैटेगरी और प्राइस फ़िल्टर जाँचें। अगर आइटम दिख नहीं रहा तो देखें कि वो listings में है या marketplace टेबल में। स्टॉक गलत हो तो marketplace रो सीधे देखें।",
    crop_sales:
      "यह फसल बिक्री की समस्या है। एक बार किसी खरीदार की रिक्वेस्ट accept होने के बाद फसल पोस्ट sold हो जाती है और बाकी सभी रिक्वेस्ट reject हो जाती हैं। अगर खरीदार interest नहीं दे पा रहा तो जाँचें कि पोस्ट पहले से sold तो नहीं है।",
    reviews:
      "यह रिव्यू की समस्या है। जाँचें कि रिव्यू किस listing या booking से जुड़ा है। अगर रिव्यू submit हुआ लेकिन दिख नहीं रहा तो reviews टेबल की filtering logic देखें।",
    storage:
      "यह फाइल अपलोड की समस्या है। पहले जाँचें कि सही bucket (listings या profiles) है। फाइल का साइज़ और mime type देखें। अगर फाइल अपलोड हो गई लेकिन दिख नहीं रही तो public URL जनरेशन जाँचें।",
  },
  pa: {
    greeting:
      "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ AgriSmartX ਸਹਾਇਕ ਹਾਂ। ਆਪਣੀ ਸਮੱਸਿਆ ਦੱਸੋ — ਲੌਗਿਨ, ਲਿਸਟਿੰਗ, ਬੁਕਿੰਗ, ਫ਼ਸਲ ਵੇਚਣਾ, ਪ੍ਰੋਫਾਈਲ, ਨੋਟੀਫਿਕੇਸ਼ਨ, ਜਾਂ ਕਿਸੇ ਵੀ ਸੇਵਾ ਬਾਰੇ।",
    unknown:
      "ਮੈਨੂੰ ਥੋੜੀ ਹੋਰ ਜਾਣਕਾਰੀ ਚਾਹੀਦੀ ਹੈ। ਕਿਰਪਾ ਦੱਸੋ — ਤੁਸੀਂ ਕੀ ਕਰਨ ਦੀ ਕੋਸ਼ਿਸ਼ ਕਰ ਰਹੇ ਸੀ, ਤੁਹਾਡੀ ਭੂਮਿਕਾ ਕੀ ਹੈ (ਕਿਸਾਨ, ਮਜ਼ਦੂਰ, ਖਰੀਦਦਾਰ, ਡੀਲਰ), ਅਤੇ ਕੀ ਗਲਤ ਹੋਇਆ।",
    authentication:
      "ਇਹ ਲੌਗਿਨ ਜਾਂ ਸਾਈਨਅੱਪ ਦੀ ਸਮੱਸਿਆ ਲੱਗਦੀ ਹੈ। ਪਹਿਲਾਂ ਜਾਂਚ ਕਰੋ ਕਿ ਈਮੇਲ ਸਹੀ ਹੈ। ਜੇ OTP ਨਹੀਂ ਮਿਲਿਆ ਤਾਂ Supabase ਦਾ ਫੋਨ ਆਥ ਕੌਨਫਿਗ ਦੇਖੋ। ਜੇ ਸਾਈਨਅੱਪ ਹੋ ਗਿਆ ਪਰ ਐਪ ਕੰਮ ਨਹੀਂ ਕਰ ਰਿਹਾ ਤਾਂ users ਟੇਬਲ ਵਿੱਚ ਰਿਕਾਰਡ ਦੇਖੋ।",
    profile:
      "ਇਹ ਪ੍ਰੋਫਾਈਲ ਦੀ ਸਮੱਸਿਆ ਹੈ। ਜੇ ਫੋਟੋ ਅਪਲੋਡ ਨਹੀਂ ਹੋ ਰਹੀ ਤਾਂ profiles bucket ਦੀਆਂ permissions ਜਾਂਚੋ। ਜੇ ਜਾਣਕਾਰੀ ਸੇਵ ਨਹੀਂ ਹੋ ਰਹੀ ਤਾਂ users ਟੇਬਲ ਦੀ RLS ਪਾਲਿਸੀ ਦੇਖੋ।",
    listings:
      "ਇਹ ਲਿਸਟਿੰਗ ਦੀ ਸਮੱਸਿਆ ਹੈ। ਪਹਿਲਾਂ ਲਿਸਟਿੰਗ ਦਾ ਸਟੇਟਸ ਦੇਖੋ — ਕਿਤੇ deleted ਤਾਂ ਨਹੀਂ ਹੋ ਗਿਆ। ਫਿਰ ਜਾਂਚ ਕਰੋ ਕਿ ਲਿਸਟਿੰਗ ਦਾ ਟਾਈਪ ਸਹੀ ਫਿਲਟਰ ਵਿੱਚ ਆ ਰਿਹਾ ਹੈ ਜਾਂ ਨਹੀਂ।",
    bookings:
      "ਇਹ ਬੁਕਿੰਗ ਦੀ ਸਮੱਸਿਆ ਹੈ। ਬੁਕਿੰਗ ਦੀ ਸਥਿਤੀ pending, approved, completed, cancelled ਜਾਂ rejected ਹੋ ਸਕਦੀ ਹੈ। ਕੁੱਲ ਰਕਮ = ਬੇਸ ਅਮਾਊਂਟ + 5% ਸਰਵਿਸ ਚਾਰਜ। ਜਾਂਚ ਕਰੋ ਕਿ ਯੂਜ਼ਰ requester ਹੈ ਜਾਂ owner।",
    notifications:
      "ਇਹ ਨੋਟੀਫਿਕੇਸ਼ਨ ਦੀ ਸਮੱਸਿਆ ਹੈ। ਜਾਂਚ ਕਰੋ ਕਿ notifications ਟੇਬਲ ਵਿੱਚ ਸਹੀ user_id ਨੂੰ ਰੋ ਬਣੀ ਹੈ ਜਾਂ ਨਹੀਂ। ਜੇ ਨੋਟੀਫਿਕੇਸ਼ਨ ਆਈ ਪਰ read ਨਹੀਂ ਹੋ ਰਹੀ ਤਾਂ ਫਰੰਟਐਂਡ ਸਟੇਟ ਰਿਫ੍ਰੈਸ਼ ਨਹੀਂ ਹੋ ਰਿਹਾ।",
    marketplace:
      "ਇਹ ਮਾਰਕੀਟਪਲੇਸ ਦੀ ਸਮੱਸਿਆ ਹੈ। ਪਹਿਲਾਂ ਕੈਟੇਗਰੀ ਅਤੇ ਪ੍ਰਾਈਸ ਫਿਲਟਰ ਜਾਂਚੋ। ਜੇ ਆਈਟਮ ਨਹੀਂ ਦਿੱਖ ਰਿਹਾ ਤਾਂ ਦੇਖੋ ਕਿ ਉਹ listings ਵਿੱਚ ਹੈ ਜਾਂ marketplace ਟੇਬਲ ਵਿੱਚ।",
    crop_sales:
      "ਇਹ ਫ਼ਸਲ ਵੇਚਣ ਦੀ ਸਮੱਸਿਆ ਹੈ। ਇੱਕ ਵਾਰ ਕਿਸੇ ਖਰੀਦਦਾਰ ਦੀ ਬੇਨਤੀ accept ਹੋਣ ਤੋਂ ਬਾਅਦ ਫ਼ਸਲ ਪੋਸਟ sold ਹੋ ਜਾਂਦੀ ਹੈ ਅਤੇ ਬਾਕੀ ਸਾਰੀਆਂ ਬੇਨਤੀਆਂ reject ਹੋ ਜਾਂਦੀਆਂ ਹਨ।",
    reviews:
      "ਇਹ ਰਿਵਿਊ ਦੀ ਸਮੱਸਿਆ ਹੈ। ਜਾਂਚ ਕਰੋ ਕਿ ਰਿਵਿਊ ਕਿਸ listing ਜਾਂ booking ਨਾਲ ਜੁੜਿਆ ਹੈ। ਜੇ ਰਿਵਿਊ submit ਹੋਇਆ ਪਰ ਦਿੱਖ ਨਹੀਂ ਰਿਹਾ ਤਾਂ reviews ਟੇਬਲ ਦੀ filtering logic ਦੇਖੋ।",
    storage:
      "ਇਹ ਫਾਈਲ ਅਪਲੋਡ ਦੀ ਸਮੱਸਿਆ ਹੈ। ਪਹਿਲਾਂ ਜਾਂਚ ਕਰੋ ਕਿ ਸਹੀ bucket (listings ਜਾਂ profiles) ਹੈ। ਫਾਈਲ ਦਾ ਸਾਈਜ਼ ਅਤੇ mime type ਦੇਖੋ। ਜੇ ਫਾਈਲ ਅਪਲੋਡ ਹੋ ਗਈ ਪਰ ਦਿੱਖ ਨਹੀਂ ਰਹੀ ਤਾਂ public URL ਜਨਰੇਸ਼ਨ ਜਾਂਚੋ।",
  },
};

const serviceLabelToKey = {
  Authentication: "authentication",
  Profile: "profile",
  Listings: "listings",
  Bookings: "bookings",
  Notifications: "notifications",
  Marketplace: "marketplace",
  "Crop Sales": "crop_sales",
  Reviews: "reviews",
  "File Storage": "storage",
};

export function translateResponse(analysis, lang) {
  if (lang === "en") return analysis.response;
  const map = replies[lang];
  if (!map) return analysis.response;
  const key = serviceLabelToKey[analysis.service];
  return key && map[key] ? map[key] : map.unknown;
}

export function getGreeting(lang) {
  if (lang === "hi") return replies.hi.greeting;
  if (lang === "pa") return replies.pa.greeting;
  return "Hello! I am the AgriSmartX support assistant. Please describe your problem — login, listing, booking, crop sales, profile, notifications, or any service.";
}

export const langLabels = { en: "English", hi: "हिंदी", pa: "ਪੰਜਾਬੀ" };
export function getSpeechLang(lang) {
  return { hi: "hi-IN", pa: "pa-IN", en: "en-US" }[lang] || "en-US";
}
export function getTTSLang(lang) {
  return { hi: "hi-IN", pa: "pa-IN", en: "en-US" }[lang] || "en-US";
}
