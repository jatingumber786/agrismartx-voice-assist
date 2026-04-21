import { useState, useRef, useEffect } from "react";
import { generateSupportReply } from "../lib/supportAssistant";
import { detectLanguage, bridgeToEnglish, translateResponse, getGreeting, langLabels } from "../lib/voiceTranslate";

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

function speak(text, lang) {
  // Chrome bug: cancel + immediate speak sometimes silently fails
  // Fix: cancel, then delay speak by one tick
  window.speechSynthesis.cancel();

  setTimeout(() => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US"; // force English voice — always available
    utterance.rate = 0.88;
    utterance.volume = 1;
    utterance.pitch = 1;

    // Chrome on Windows: getVoices() may be empty on first call
    const trySpeak = () => {
      const voices = window.speechSynthesis.getVoices();
      const voice =
        voices.find((v) => v.lang === "en-US" && v.localService) ||
        voices.find((v) => v.lang === "en-US") ||
        voices.find((v) => v.lang.startsWith("en")) ||
        voices[0];
      if (voice) utterance.voice = voice;
      window.speechSynthesis.speak(utterance);
    };

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      trySpeak();
    } else {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.onvoiceschanged = null;
        trySpeak();
      };
    }
  }, 150);
}

const langMeta = {
  en: { label: "English",    flag: "🇬🇧", hint: "Speak in English" },
  hi: { label: "हिंदी",      flag: "🇮🇳", hint: "हिंदी में बोलें" },
  pa: { label: "ਪੰਜਾਬੀ",    flag: "🟠",  hint: "ਪੰਜਾਬੀ ਵਿੱਚ ਬੋਲੋ" },
};

function VoiceAssistant() {
  const [selectedLang, setSelectedLang] = useState(null); // null = not chosen yet
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState("idle");
  const recognitionRef = useRef(null);
  const threadRef = useRef(null);

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [messages]);

  function chooseLang(code) {
    setSelectedLang(code);
    const greeting = getGreeting(code);
    setMessages([{ sender: "assistant", text: greeting, lang: code }]);
    speak(greeting, code);
  }

  function startListening() {
    if (!SpeechRecognition) {
      alert("Your browser does not support voice input. Please use Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    // Use en-US for mic — most reliable for capturing any language including Hindi/Punjabi latin
    recognition.lang = "en-US";
    recognitionRef.current = recognition;

    recognition.onstart = () => { setListening(true); setStatus("listening"); };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;

      // Detect actual language from what was spoken — always trust this
      const detectedLang = detectLanguage(transcript);
      // Only fall back to selectedLang if transcript is pure latin AND selected is hi/pa
      // (Devanagari/Gurmukhi script will always be detected correctly)
      const replyLang = detectedLang;

      const switchedLang = replyLang !== selectedLang;

      setStatus("thinking");
      setMessages((prev) => [
        ...prev,
        { sender: "user", text: transcript, lang: replyLang },
        ...(switchedLang
          ? [{ sender: "system", text: `Language detected: ${langMeta[replyLang]?.label} — replying in ${langMeta[replyLang]?.label}`, lang: replyLang }]
          : []),
      ]);

      const analysis = generateSupportReply(bridgeToEnglish(transcript, replyLang));
      const reply = translateResponse(analysis, replyLang);

      setTimeout(() => {
        setMessages((prev) => [...prev, { sender: "assistant", text: reply, lang: replyLang }]);
        setStatus("speaking");
        speak(reply, replyLang);
        setListening(false);
        setTimeout(() => setStatus("idle"), 1200);
      }, 400);
    };

    recognition.onerror = (e) => {
      // If mic lang failed (e.g. pa-IN not supported), retry with en-IN
      if (e.error === "language-not-supported" || e.error === "no-speech") {
        recognition.lang = "en-IN";
        recognition.start();
        return;
      }
      setListening(false);
      setStatus("idle");
    };

    recognition.onend = () => {
      setListening(false);
      if (status === "listening") setStatus("idle");
    };

    recognition.start();
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
    setStatus("idle");
  }

  function clearChat() {
    window.speechSynthesis.cancel();
    const greeting = getGreeting(selectedLang);
    setMessages([{ sender: "assistant", text: greeting, lang: selectedLang }]);
    setStatus("idle");
  }

  function resetLang() {
    window.speechSynthesis.cancel();
    setSelectedLang(null);
    setMessages([]);
    setStatus("idle");
  }

  const statusLabel = {
    idle: "Tap the mic to speak",
    listening: "Listening…",
    thinking: "Processing…",
    speaking: "Speaking…",
  }[status];

  // ── Language picker screen ──────────────────────────────────────────────
  if (!selectedLang) {
    return (
      <div className="voice-page stack">
        <section className="support-hero-single">
          <div className="hero-card support-intro stack">
            <span className="pill">🎙 Voice Assistant</span>
            <h1>Choose Your Language</h1>
            <p className="page-subtitle">
              Select the language you want to speak in. Even if you speak a different language mid-conversation, the assistant will detect it and reply in that language automatically.
            </p>
          </div>
        </section>
        <section className="voice-lang-pick-section">
          {Object.entries(langMeta).map(([code, meta]) => (
            <button key={code} type="button" className="voice-lang-card" onClick={() => chooseLang(code)}>
              <span className="voice-lang-flag">{meta.flag}</span>
              <span className="voice-lang-name">{meta.label}</span>
              <span className="voice-lang-hint muted">{meta.hint}</span>
            </button>
          ))}
        </section>
      </div>
    );
  }

  // ── Main voice chat screen ──────────────────────────────────────────────
  return (
    <div className="voice-page stack">
      <section className="support-layout">
        <div className="card chat-shell voice-main-card">

          <div className="section-header support-chat-header">
            <div className="stack">
              <span className="pill">{langMeta[selectedLang].flag} Voice Chat — {langMeta[selectedLang].label}</span>
              <p className="muted">Speak your issue. If you switch language mid-chat, the assistant will detect and reply in that language.</p>
            </div>
            <div className="inline">
              <button type="button" className="secondary" onClick={resetLang}>🌐 Change Language</button>
              <button type="button" className="danger" onClick={clearChat}>Clear Chat</button>
            </div>
          </div>

          <div className="chat-thread" ref={threadRef}>
            {messages.map((msg, i) => {
              if (msg.sender === "system") {
                return (
                  <div key={i} className="voice-system-notice">
                    🔄 {msg.text}
                  </div>
                );
              }
              return (
                <div key={i} className={`chat-bubble ${msg.sender}`}>
                  <div className="chat-label">
                    {msg.sender === "assistant"
                      ? `AgriSmartX AI · ${langMeta[msg.lang]?.flag} ${langMeta[msg.lang]?.label}`
                      : `You · ${langMeta[msg.lang]?.flag} ${langMeta[msg.lang]?.label}`}
                  </div>
                  <div>{msg.text}</div>
                  {msg.sender === "assistant" && (
                    <button type="button" className="ghost voice-replay-btn" onClick={() => speak(msg.text, msg.lang)}>
                      🔊 Listen Again
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="voice-controls">
            <div className="voice-status-label muted">{statusLabel}</div>
            <button
              type="button"
              className={listening ? "voice-mic-btn active" : "voice-mic-btn"}
              onClick={listening ? stopListening : startListening}
              aria-label={listening ? "Stop" : "Speak"}
            >
              {listening ? "⏹ Stop" : "🎙 Speak"}
            </button>
          </div>

        </div>
      </section>
    </div>
  );
}

export default VoiceAssistant;
