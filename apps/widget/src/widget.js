(function initWidget() {
  const script = document.currentScript;
  if (!script) return;

  const apiKey = script.dataset.apiKey;
  if (!apiKey) return;

  const scriptUrl = new URL(script.src, window.location.href);
  const apiBase = script.dataset.apiBase || `${scriptUrl.origin}/api/interview`;

  const mount = document.getElementById("churn-autopsy-widget") || createFloatingMount();
  const root = document.createElement("div");
  root.className = "ca-root";
  mount.appendChild(root);

  injectStyles();

  let sessionId = null;
  let done = false;

  root.innerHTML = template();

  const log = root.querySelector(".ca-log");
  const form = root.querySelector(".ca-form");
  const input = root.querySelector(".ca-input");
  const sendBtn = root.querySelector(".ca-send");

  function addMessage(role, text) {
    const bubble = document.createElement("div");
    bubble.className = role === "user" ? "ca-msg ca-user" : "ca-msg ca-bot";
    bubble.textContent = text;
    log.appendChild(bubble);
    log.scrollTop = log.scrollHeight;
  }

  function setTyping(show) {
    let typing = root.querySelector(".ca-typing");
    if (show && !typing) {
      typing = document.createElement("div");
      typing.className = "ca-msg ca-bot ca-typing";
      typing.textContent = "Typing...";
      log.appendChild(typing);
    }
    if (!show && typing) {
      typing.remove();
    }
    log.scrollTop = log.scrollHeight;
  }

  function closeState() {
    done = true;
    input.disabled = true;
    sendBtn.disabled = true;
    root.querySelector(".ca-footer").textContent = "Interview complete. Thank you for your feedback.";
  }

  async function start() {
    try {
      const response = await fetch(`${apiBase}/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Start failed");
      sessionId = data.sessionId;
      addMessage("assistant", data.message);
    } catch (_err) {
      addMessage("assistant", "Unable to start the interview right now.");
      input.disabled = true;
      sendBtn.disabled = true;
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (done || !sessionId) return;

    const message = input.value.trim().slice(0, 500);
    if (!message) return;

    addMessage("user", message);
    input.value = "";
    setTyping(true);

    try {
      const response = await fetch(`${apiBase}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message })
      });
      const data = await response.json();
      setTyping(false);
      if (!response.ok) throw new Error(data.error || "Reply failed");

      addMessage("assistant", data.message);
      if (data.done) closeState();
    } catch (_err) {
      setTyping(false);
      addMessage("assistant", "Sorry, something went wrong. Please try again.");
    }
  });

  start();
})();

function createFloatingMount() {
  const mount = document.createElement("div");
  mount.style.position = "fixed";
  mount.style.bottom = "16px";
  mount.style.right = "16px";
  mount.style.zIndex = "99999";
  document.body.appendChild(mount);
  return mount;
}

function template() {
  return `
    <div class="ca-card">
      <div class="ca-title">ExitIQ</div>
      <div class="ca-log"></div>
      <form class="ca-form">
        <input class="ca-input" type="text" maxlength="500" placeholder="Share your feedback..." />
        <button class="ca-send" type="submit">Send</button>
      </form>
      <div class="ca-footer">Private, no tracking.</div>
    </div>
  `;
}

function injectStyles() {
  if (document.getElementById("ca-widget-style")) return;
  const dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

  const style = document.createElement("style");
  style.id = "ca-widget-style";
  style.textContent = `
    .ca-root { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; width: 320px; }
    .ca-card { background: ${dark ? "#141414" : "#ffffff"}; color: ${dark ? "#f4f4f5" : "#111827"}; border: 1px solid ${dark ? "#303036" : "#e5e7eb"}; border-radius: 12px; box-shadow: 0 12px 26px rgba(0,0,0,.16); overflow: hidden; }
    .ca-title { font-size: 14px; font-weight: 600; padding: 10px 12px; border-bottom: 1px solid ${dark ? "#303036" : "#eceff3"}; }
    .ca-log { max-height: 260px; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
    .ca-msg { font-size: 13px; line-height: 1.35; padding: 8px 10px; border-radius: 10px; max-width: 90%; }
    .ca-bot { align-self: flex-start; background: ${dark ? "#1f2937" : "#f3f4f6"}; }
    .ca-user { align-self: flex-end; background: ${dark ? "#374151" : "#111827"}; color: #fff; }
    .ca-form { display: grid; grid-template-columns: 1fr auto; gap: 8px; border-top: 1px solid ${dark ? "#303036" : "#eceff3"}; padding: 10px; }
    .ca-input { border: 1px solid ${dark ? "#4b5563" : "#d1d5db"}; background: ${dark ? "#111827" : "#fff"}; color: inherit; border-radius: 8px; font-size: 13px; padding: 8px 10px; outline: none; }
    .ca-send { border: 0; border-radius: 8px; background: #0ea5e9; color: #fff; font-size: 12px; font-weight: 600; padding: 0 12px; cursor: pointer; }
    .ca-send:disabled { opacity: .5; cursor: not-allowed; }
    .ca-footer { font-size: 11px; color: ${dark ? "#9ca3af" : "#6b7280"}; padding: 0 12px 10px; }
  `;

  document.head.appendChild(style);
}
