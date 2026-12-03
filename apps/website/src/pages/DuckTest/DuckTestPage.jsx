import { useEffect, useRef, useState } from "react";
import "./DuckTestPage.css";

const DUCK_IMAGE = "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/svg/1f986.svg";
const DISCLOSURE_KEY = "duck-test-disclosure-v1";
const MAX_MESSAGE_LENGTH = 1000;
const DUCK_STATUSES = [
  "contemplating the water",
  "questioning breadcrumbs",
  "watching ripples",
  "avoiding responsibilities",
  "evaluating pond politics",
  "mildly concerned about geese",
  "observing humanity",
  "awaiting migration season",
];
const DUCK_COUNCIL_CHANCE = 0.05;

export default function DuckTestPage() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Ah, a visitor. Sit down, if you must. The pond has been expecting absolutely no one." },
  ]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [tired, setTired] = useState(false);
  const [error, setError] = useState("");
  const [duckStatus] = useState(() => DUCK_STATUSES[Math.floor(Math.random() * DUCK_STATUSES.length)]);
  const [showDisclosure, setShowDisclosure] = useState(() => {
    try {
      return window.localStorage.getItem(DISCLOSURE_KEY) !== "accepted";
    } catch {
      return true;
    }
  });
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  const dismissDisclosure = () => {
    try {
      window.localStorage.setItem(DISCLOSURE_KEY, "accepted");
    } catch {
      // The disclosure remains dismissed for this visit if storage is unavailable.
    }
    setShowDisclosure(false);
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message || busy || tired) return;

    const history = messages.slice(-8);
    setMessages((current) => [...current, { role: "user", content: message }]);
    setDraft("");
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/duck", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      const result = await response.json();
      if (response.status === 429 || result.code === "tired") {
        setTired(true);
        return;
      }
      if (!response.ok || typeof result.reply !== "string") {
        setError("The duck lost the thread. Give it another try in a moment.");
        return;
      }
      if (Math.random() < DUCK_COUNCIL_CHANCE) {
        setMessages((current) => [...current, {
          role: "council",
          content: "Three ducks approve. One duck is asleep. Proceed.",
        }]);
      } else {
        setMessages((current) => [...current, { role: "assistant", content: result.reply }]);
      }
    } catch {
      setError("The duck lost the thread. Give it another try in a moment.");
    } finally {
      setBusy(false);
    }
  };

  const handlePromptKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  const tryAgain = () => {
    setTired(false);
    setError("");
  };

  return (
    <main className="duck-page">
      <header className="duck-header">
        <a className="duck-wordmark" href="/">CAPTAIN<span>.</span></a>
        <a className="duck-back" href="/">Back to the pond</a>
      </header>

      <section className="duck-shell" aria-labelledby="duck-title">
        <div className="duck-intro">
          <p className="duck-kicker">A pond-side thought experiment</p>
          <h1 id="duck-title">The Duck <span>Test</span></h1>
          <p className="duck-subtitle">Vaguely philosophical. Mildly sarcastic. Extremely duck-shaped.</p>
        </div>

        <div className="duck-chat-card">
          <div className="duck-chat-heading">
            <div className="duck-avatar-wrap"><img src={DUCK_IMAGE} alt="Cartoon duck" /></div>
            <div><h2>Quilliam Pond</h2><p><span className="duck-status-dot" /> {duckStatus}</p></div>
            <span className="duck-ai-tag">CERTIFIED DUCK</span>
          </div>

          {tired ? (
            <div className="duck-tired" role="status">
              <img src={DUCK_IMAGE} alt="A tired cartoon duck" />
              <p className="duck-kicker">Pond closed for a nap</p>
              <h2>The duck is tired.</h2>
              <p>Too many questions all at once. Check back in a little while; even philosophers need to float quietly sometimes.</p>
              <button className="duck-button duck-button-secondary" type="button" onClick={tryAgain}>Try again</button>
            </div>
          ) : (
            <>
              <div className="duck-messages" aria-live="polite" aria-label="Conversation">
                {messages.map((item, index) => (
                  item.role === "council" ? (
                    <div className="duck-council" role="status" key={`council-${index}`}>
                      <strong>DUCK COUNCIL SUMMONED</strong>
                      <p>{item.content}</p>
                    </div>
                  ) : (
                    <div className={`duck-message duck-message-${item.role}`} key={`${item.role}-${index}`}>
                      {item.role === "assistant" && <img src={DUCK_IMAGE} alt="" />}
                      <p>{item.content}</p>
                    </div>
                  )
                ))}
                {busy && <div className="duck-thinking" role="status"><span /><span /><span /> The duck is considering your question</div>}
                {error && <p className="duck-error" role="alert">{error}</p>}
                <div ref={bottomRef} />
              </div>
              <form className="duck-compose" onSubmit={sendMessage}>
                <label className="sr-only" htmlFor="duck-prompt">Ask the duck a question</label>
                <textarea id="duck-prompt" value={draft} maxLength={MAX_MESSAGE_LENGTH} rows="2" placeholder="Ask the duck something..." onChange={(event) => setDraft(event.target.value)} onKeyDown={handlePromptKeyDown} disabled={busy} />
                <div className="duck-compose-footer"><span>{draft.length}/{MAX_MESSAGE_LENGTH}</span><button className="duck-button" type="submit" disabled={busy || !draft.trim()}>{busy ? "Thinking..." : "Ask the duck ↗"}</button></div>
              </form>
            </>
          )}
        </div>
        <p className="duck-footnote">Quilliam Pond is a fictional duck created by CaptainEXE.<br />The pond accepts no responsibility for life decisions.</p>
      </section>

      {showDisclosure && (
        <div className="duck-modal-backdrop">
          <section className="duck-disclosure" role="dialog" aria-modal="true" aria-labelledby="duck-disclosure-title">
            <img src={DUCK_IMAGE} alt="Cartoon duck" />
            <p className="duck-kicker">Before you wade in</p>
            <h2 id="duck-disclosure-title">A quick pond-side disclaimer</h2>
            <p>This is a fictional duck character powered by an AI language model. It is not ChatGPT, not a person, and it can get things wrong. Your messages are sent to an external AI service to generate replies, so please don&apos;t share private information.</p>
            <p className="duck-disclosure-credit">Made by CaptainEXE. The duck accepts compliments in breadcrumbs.</p>
            <button className="duck-button" type="button" onClick={dismissDisclosure}>Got it — let the duck talk</button>
          </section>
        </div>
      )}
    </main>
  );
}
