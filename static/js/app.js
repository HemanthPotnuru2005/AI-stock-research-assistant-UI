const WATCHLIST_TICKERS = ["NVDA", "AAPL", "MSFT", "GOOGL", "AMZN"];

const sessionId = (() => {
  const key = "stock_agent_session_id";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = "sess_" + Math.random().toString(36).slice(2, 10);
    sessionStorage.setItem(key, id);
  }
  return id;
})();

const chatFeed = document.getElementById("chat-feed");
const welcomeState = document.getElementById("welcome-state");
const quickPills = document.getElementById("quick-pills");
const featureCards = document.getElementById("feature-cards");
const tickerTapeTrack = document.getElementById("ticker-tape-track");

const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const sendBtn = document.getElementById("send-btn");

const newChatBtn = document.getElementById("new-chat-btn");
const clearChatBtn = document.getElementById("clear-chat-sidebar");

const toggleQuoteBoxBtn = document.getElementById("toggle-quote-box-btn");
const quickQuotePanel = document.getElementById("quick-quote-panel");
const quoteForm = document.getElementById("quote-form");
const quoteInput = document.getElementById("quote-input");
const quickQuoteResult = document.getElementById("quick-quote-result");

const watchlistContainer = document.getElementById("watchlist-items");
const refreshWatchlistBtn = document.getElementById("refresh-watchlist-btn");
const cardRefreshBtn = document.getElementById("card-refresh-btn");
const focusWatchlistBtn = document.getElementById("focus-watchlist-btn");

const sidebar = document.getElementById("sidebar");
const sidebarBackdrop = document.getElementById("sidebar-backdrop");
const openSidebarBtn = document.getElementById("open-sidebar-btn");
const closeSidebarBtn = document.getElementById("close-sidebar-btn");

let isSending = false;
const chatTranscript = [];

/* Subtle cosmic particle field */
(function initParticles() {
  const canvas = document.getElementById("particle-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let particles = [];
  const count = 42;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.4 + 0.4,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      alpha: Math.random() * 0.5 + 0.15,
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(196, 181, 253, ${p.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  resize();
  createParticles();
  tick();
  window.addEventListener("resize", () => {
    resize();
    createParticles();
  });
})();

/* Spotlight hover effect on feature cards */
document.querySelectorAll(".spotlight-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  });
});

/* Keyboard shortcut '/' to focus composer */
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
    e.preventDefault();
    chatInput.focus();
  }
});

function toggleSidebar(open) {
  sidebar.classList.toggle("open", open);
  sidebarBackdrop.classList.toggle("open", open);
}

openSidebarBtn?.addEventListener("click", () => toggleSidebar(true));
closeSidebarBtn?.addEventListener("click", () => toggleSidebar(false));
sidebarBackdrop?.addEventListener("click", () => toggleSidebar(false));

function toggleQuickQuotePanel() {
  quickQuotePanel.classList.toggle("hidden");
  if (!quickQuotePanel.classList.contains("hidden")) {
    toggleSidebar(true);
    quoteInput.focus();
  }
}

toggleQuoteBoxBtn?.addEventListener("click", toggleQuickQuotePanel);
focusWatchlistBtn?.addEventListener("click", () => toggleSidebar(true));

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderMarkdown(text) {
  if (window.marked && typeof window.marked.parse === "function") {
    return window.marked.parse(text, { breaks: true });
  }
  return `<p>${escapeHtml(text).replace(/\n/g, "<br>")}</p>`;
}

function formatNumber(val) {
  if (val === null || val === undefined || val === "N/A") return "N/A";
  const num = Number(val);
  if (Number.isNaN(num)) return String(val);
  if (num >= 1e12) return (num / 1e12).toFixed(2) + "T";
  if (num >= 1e9) return (num / 1e9).toFixed(2) + "B";
  if (num >= 1e7) return (num / 1e7).toFixed(2) + "Cr";
  return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function buildSparklineSvg(prices, isUp) {
  if (!Array.isArray(prices) || prices.length < 2) return "";
  const w = 220;
  const h = 44;
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const span = max - min || 1;
  const pts = prices.map((p, i) => {
    const x = (i / (prices.length - 1)) * w;
    const y = h - 4 - ((p - min) / span) * (h - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const stroke = isUp ? "#34d399" : "#fb7185";
  const fill = isUp ? "rgba(52, 211, 153, 0.16)" : "rgba(251, 113, 133, 0.16)";
  const areaPts = `0,${h} ${pts.join(" ")} ${w},${h}`;

  return `
    <svg class="qq-sparkline" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <polygon points="${areaPts}" fill="${fill}"></polygon>
      <polyline points="${pts.join(" ")}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></polyline>
    </svg>
  `;
}

function enterChatMode() {
  if (welcomeState) welcomeState.style.display = "none";
  quickPills?.classList.add("hidden-dock-extras");
  featureCards?.classList.add("hidden-dock-extras");
}

function resetHeroMode() {
  if (welcomeState) welcomeState.style.display = "flex";
  quickPills?.classList.remove("hidden-dock-extras");
  featureCards?.classList.remove("hidden-dock-extras");
}

function appendMessage(role, content, toolsUsed = [], isError = false) {
  enterChatMode();

  const row = document.createElement("div");
  row.className = `msg-row ${role}`;

  const bubble = document.createElement("div");
  bubble.className = "msg-bubble";

  if (role === "user") {
    bubble.textContent = content;
  } else {
    if (!isError) {
      const headerBar = document.createElement("div");
      headerBar.className = "msg-header-bar";

      const strip = document.createElement("div");
      strip.className = "tools-strip";
      if (Array.isArray(toolsUsed) && toolsUsed.length > 0) {
        toolsUsed.forEach((tool) => {
          const pill = document.createElement("span");
          pill.className = "tool-pill";
          const argVal = tool.args && Object.values(tool.args).length
            ? `(${Object.values(tool.args).slice(0, 2).join(", ")})`
            : "";
          pill.textContent = `${tool.name}${argVal}`;
          strip.appendChild(pill);
        });
      }

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "copy-msg-btn";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", () => {
        navigator.clipboard?.writeText(content);
        copyBtn.textContent = "Copied!";
        setTimeout(() => { copyBtn.textContent = "Copy"; }, 1400);
      });

      headerBar.appendChild(strip);
      headerBar.appendChild(copyBtn);
      bubble.appendChild(headerBar);
    }

    const body = document.createElement("div");
    if (isError) {
      body.className = "msg-error";
      body.textContent = content;
    } else {
      body.innerHTML = renderMarkdown(content);
    }
    bubble.appendChild(body);
  }

  row.appendChild(bubble);
  chatFeed.appendChild(row);
  chatFeed.scrollTop = chatFeed.scrollHeight;

  if (!isError) {
    chatTranscript.push({ role, content });
  }
  return row;
}

function appendLoadingIndicator() {
  enterChatMode();
  const row = document.createElement("div");
  row.className = "msg-row assistant";
  row.innerHTML = `
    <div class="msg-bubble">
      <div class="typing-indicator">
        <div class="typing-dots"><span></span><span></span><span></span></div>
        <span>Researching markets &amp; news...</span>
      </div>
    </div>
  `;
  chatFeed.appendChild(row);
  chatFeed.scrollTop = chatFeed.scrollHeight;
  return row;
}

async function sendMessage(text) {
  const prompt = text.trim();
  if (!prompt || isSending) return;

  isSending = true;
  sendBtn.disabled = true;
  chatInput.value = "";
  chatInput.style.height = "auto";
  toggleSidebar(false);

  appendMessage("user", prompt);
  const loadingRow = appendLoadingIndicator();

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: prompt, session_id: sessionId }),
    });
    const data = await res.json();
    loadingRow.remove();

    if (!res.ok) {
      appendMessage("assistant", data.error || "Something went wrong.", [], true);
    } else {
      appendMessage("assistant", data.reply, data.tools_used || []);
    }
  } catch (err) {
    loadingRow.remove();
    appendMessage("assistant", `Network error: ${err.message}`, [], true);
  } finally {
    isSending = false;
    sendBtn.disabled = false;
    chatInput.focus();
  }
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage(chatInput.value);
});

chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage(chatInput.value);
  }
});

chatInput.addEventListener("input", () => {
  chatInput.style.height = "auto";
  chatInput.style.height = Math.min(chatInput.scrollHeight, 140) + "px";
});

document.querySelectorAll("[data-prompt]").forEach((el) => {
  el.addEventListener("click", () => {
    const prompt = el.getAttribute("data-prompt");
    if (prompt) sendMessage(prompt);
  });
});

document.querySelectorAll("[data-prefill]").forEach((el) => {
  el.addEventListener("click", () => {
    const prefill = el.getAttribute("data-prefill") || "";
    chatInput.value = prefill;
    chatInput.focus();
  });
});

async function clearConversation() {
  try {
    await fetch("/api/clear", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId }),
    });
  } catch (_) {}
  chatTranscript.length = 0;
  chatFeed.querySelectorAll(".msg-row").forEach((el) => el.remove());
  resetHeroMode();
  toggleSidebar(false);
}

newChatBtn?.addEventListener("click", clearConversation);
clearChatBtn?.addEventListener("click", clearConversation);

/* Quick Quote + 1-Month Sparkline */
quoteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const ticker = quoteInput.value.trim().toUpperCase();
  if (!ticker) return;

  quickQuoteResult.classList.remove("hidden");
  quickQuoteResult.innerHTML = `<span style="color: var(--text-muted)">Loading ${escapeHtml(ticker)}...</span>`;

  try {
    const [qRes, hRes] = await Promise.all([
      fetch(`/api/quote?ticker=${encodeURIComponent(ticker)}`),
      fetch(`/api/history?ticker=${encodeURIComponent(ticker)}&period=1mo`),
    ]);
    const qData = await qRes.json();
    const hData = await hRes.json();
    const quote = qData.quotes?.[0];

    if (!qRes.ok || !quote || quote.error) {
      quickQuoteResult.innerHTML = `<span class="msg-error">${escapeHtml(quote?.error || qData.error || "Quote unavailable")}</span>`;
      return;
    }

    const currency = quote.currency && quote.currency !== "N/A" ? quote.currency + " " : "";
    const chg = typeof hData.change_percent === "number" ? hData.change_percent : null;
    const isUp = chg === null || chg >= 0;
    const badgeHtml = chg !== null
      ? `<span class="qq-badge ${isUp ? "up" : "down"}">${isUp ? "+" : ""}${chg}% (1M)</span>`
      : "";
    const sparkSvg = buildSparklineSvg(hData.prices, isUp);

    quickQuoteResult.innerHTML = `
      <div class="qq-top">
        <span>${escapeHtml(quote.ticker)}</span>
        ${badgeHtml}
      </div>
      <div class="qq-top" style="margin-top:2px;">
        <span class="qq-name" style="margin-bottom:0;" title="${escapeHtml(quote.company_name)}">${escapeHtml(quote.company_name)}</span>
        <span style="color: var(--emerald)">${escapeHtml(currency)}${formatNumber(quote.latest_price)}</span>
      </div>
      ${sparkSvg}
      <button type="button" class="qq-ask">Ask AI about ${escapeHtml(quote.ticker)}</button>
    `;

    quickQuoteResult.querySelector(".qq-ask")?.addEventListener("click", () => {
      sendMessage(`Give me a detailed research summary for ${quote.ticker} including latest price, 1y performance, and recent news.`);
    });
  } catch (_) {
    quickQuoteResult.innerHTML = `<span class="msg-error">Failed to fetch quote.</span>`;
  }
});

/* Watchlist + Live Scrolling Ticker Tape */
function renderTickerTape(quotes) {
  if (!tickerTapeTrack || !quotes.length) return;
  const itemsHtml = quotes
    .filter((q) => !q.error)
    .map((q) => {
      const currency = q.currency && q.currency !== "N/A" ? q.currency + " " : "";
      return `
        <button type="button" class="tape-item" data-tape-ticker="${escapeHtml(q.ticker)}">
          <span class="tape-sym">${escapeHtml(q.ticker)}</span>
          <span class="tape-val">${escapeHtml(currency)}${formatNumber(q.latest_price)}</span>
        </button>
      `;
    })
    .join("");

  // Duplicate items for seamless infinite marquee
  tickerTapeTrack.innerHTML = itemsHtml + itemsHtml;
  tickerTapeTrack.querySelectorAll("[data-tape-ticker]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.getAttribute("data-tape-ticker");
      if (t) sendMessage(`Analyze ${t} with latest price, 1y return, and recent news.`);
    });
  });
}

async function loadWatchlist() {
  refreshWatchlistBtn?.classList.add("spinning");
  try {
    const res = await fetch(`/api/quote?tickers=${encodeURIComponent(WATCHLIST_TICKERS.join(","))}`);
    const data = await res.json();
    const quotes = data.quotes || [];

    if (!quotes.length) {
      watchlistContainer.innerHTML = `<div class="watchlist-loading">No quotes available.</div>`;
      return;
    }

    renderTickerTape(quotes);
    watchlistContainer.innerHTML = "";
    quotes.forEach((q) => {
      if (q.error) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wl-row";
      const currency = q.currency && q.currency !== "N/A" ? q.currency + " " : "";
      btn.innerHTML = `
        <span class="wl-left">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
          </svg>
          <span class="wl-ticker">${escapeHtml(q.ticker)}</span>
        </span>
        <span class="wl-price">${escapeHtml(currency)}${formatNumber(q.latest_price)}</span>
      `;
      btn.addEventListener("click", () => {
        sendMessage(`Analyze ${q.ticker} with latest price, 6mo & 1y return, and recent news.`);
      });
      watchlistContainer.appendChild(btn);
    });
  } catch (_) {
    watchlistContainer.innerHTML = `<div class="watchlist-loading">Could not load watchlist.</div>`;
  } finally {
    refreshWatchlistBtn?.classList.remove("spinning");
  }
}

refreshWatchlistBtn?.addEventListener("click", loadWatchlist);
cardRefreshBtn?.addEventListener("click", loadWatchlist);
loadWatchlist();
