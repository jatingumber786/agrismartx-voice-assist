import { useState } from "react";
import { generateSupportReply, getQuickReplyGroups } from "../lib/supportAssistant";

const welcomeReply = {
  sender: "assistant",
  text:
    "Describe the customer issue in plain language and I'll classify the role, service area, likely causes, and the next support steps. I'm tuned for AgriSmartX flows like auth, listings, bookings, marketplace, crop sales, profile, notifications, reviews, and storage.",
  analysis: {
    summary: "Ready to triage AgriSmartX support requests",
    role: null,
    service: null,
    urgency: "normal",
    followUp: "What is the customer trying to do, and what exactly is failing?",
    causes: [
      "role mismatch in frontend logic",
      "missing or inconsistent Supabase rows",
      "RLS, storage, or schema issues",
    ],
    steps: [
      "Start with the customer's exact complaint.",
      "Mention the user role if you know it.",
      "Mention the page, action, or workflow involved.",
    ],
  },
};

function SupportDesk() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([welcomeReply]);
  const quickReplyGroups = getQuickReplyGroups();
  const latestAnalysis = [...messages].reverse().find((entry) => entry.analysis)?.analysis || welcomeReply.analysis;

  function submitMessage(text) {
    const trimmed = text.trim();
    if (!trimmed) {
      return;
    }

    const analysis = generateSupportReply(trimmed);
    setMessages((current) => [
      ...current,
      { sender: "user", text: trimmed },
      { sender: "assistant", text: analysis.response, analysis },
    ]);
    setInput("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    submitMessage(input);
  }

  function clearChat() {
    setMessages([welcomeReply]);
    setInput("");
  }

  return (
    <div className="support-page stack">
      <section className="support-hero-single">
        <div className="hero-card support-intro stack">
          <span className="pill">Standalone Support Assistant</span>
          <h1>AgriSmartX AI That Understands Customer Problems Fast.</h1>
          <p className="page-subtitle">
            This project is now a public support desk for the larger AgriSmartX platform. It does not require login and focuses
            only on understanding customer issues across all services you provide.
          </p>
          <div className="inline support-hero-actions">
            {quickReplyGroups[0].prompts.slice(0, 3).map((prompt) => (
              <button key={prompt} className="secondary" type="button" onClick={() => submitMessage(prompt)}>
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="support-layout">
        <div className="card chat-shell support-main-card">
          <div className="section-header support-chat-header">
            <div className="stack">
              <span className="pill">Support Chat</span>
              <p className="muted">Type the customer complaint or choose a support prompt to get a clearer triage response.</p>
            </div>
            <button type="button" className="danger" onClick={clearChat}>Clear Chat</button>
          </div>

          <div className="chat-thread">
            {messages.map((message, index) => (
              <div key={`${message.sender}-${index}`} className={`chat-bubble ${message.sender}`}>
                <div className="chat-label">{message.sender === "assistant" ? "AgriSmartX AI" : "You"}</div>
                <div>{message.text}</div>
              </div>
            ))}
          </div>

          <div className="support-summary">
            <div className="info-panel support-summary-card">
              <span className="muted">Detected Service</span>
              <strong>{latestAnalysis.service || "Needs more context"}</strong>
            </div>
            <div className="info-panel support-summary-card">
              <span className="muted">Detected Role</span>
              <strong>{latestAnalysis.role ? latestAnalysis.role.replace("_", " ") : "Unknown"}</strong>
            </div>
            <div className="info-panel support-summary-card">
              <span className="muted">Urgency</span>
              <strong>{latestAnalysis.urgency}</strong>
            </div>
          </div>

          <div className="support-guidance stack">
            <div className="banner">{latestAnalysis.followUp}</div>
            <div className="support-cause-list">
              {latestAnalysis.causes.map((cause) => (
                <div key={cause} className="info-panel support-chip-card">
                  {cause}
                </div>
              ))}
            </div>
          </div>

          <form className="chat-form" onSubmit={handleSubmit}>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Example: A buyer says the crop page shows sold and they can no longer express interest."
            />
            <div className="support-prompts">
              <div className="stack">
                {quickReplyGroups.map((group) => (
                  <div key={group.title} className="support-prompt-group">
                    <strong>{group.title}</strong>
                    <div className="inline support-prompt-row">
                      {group.prompts.map((prompt) => (
                        <button key={prompt} className="ghost" type="button" onClick={() => submitMessage(prompt)}>
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="support-submit">
                <button type="submit">Analyze Issue</button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

export default SupportDesk;
