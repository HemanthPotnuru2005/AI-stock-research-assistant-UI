import os
import threading
import time
import urllib.request
from flask import Flask, jsonify, render_template, request
from langchain_core.messages import AIMessage, HumanMessage
import yfinance as yf

from agent import graph
from tools import get_stock_info

app = Flask(__name__)

# Thread-safe in-memory conversation store keyed by session_id
_conversations: dict[str, list] = {}
_lock = threading.Lock()


def _get_history(session_id: str) -> list:
    with _lock:
        return list(_conversations.get(session_id, []))


def _append_turn(session_id: str, user_msg: HumanMessage, ai_msg: AIMessage) -> None:
    with _lock:
        history = _conversations.setdefault(session_id, [])
        history.append(user_msg)
        history.append(ai_msg)


def _extract_tools_used(messages: list) -> list[dict]:
    """Extract unique tool calls made during the current agent turn."""
    tools = []
    seen = set()
    for msg in messages:
        tool_calls = getattr(msg, "tool_calls", None)
        if tool_calls:
            for call in tool_calls:
                name = call.get("name", "unknown")
                args = call.get("args", {})
                key = (name, str(args))
                if key not in seen:
                    seen.add(key)
                    tools.append({"name": name, "args": args})
    return tools


@app.route("/")
def index():
    """Render the main Stock Research Agent web interface."""
    return render_template("index.html")


@app.route("/api/health", methods=["GET"])
def health():
    """Simple health-check endpoint."""
    return jsonify({"status": "ok"})


@app.route("/api/chat", methods=["POST"])
def chat():
    """Send a user prompt to the LangGraph stock research agent and return the reply."""
    data = request.get_json(silent=True) or {}
    prompt = (data.get("message") or "").strip()
    session_id = (data.get("session_id") or "default").strip() or "default"

    if not prompt:
        return jsonify({"error": "Message cannot be empty."}), 400

    history = _get_history(session_id)
    user_msg = HumanMessage(content=prompt)
    turn_input = history + [user_msg]

    try:
        result = graph.invoke({"messages": turn_input})
        result_messages = result.get("messages", [])
        if not result_messages:
            return jsonify({"error": "Agent returned an empty response."}), 500

        reply_msg = result_messages[-1]
        reply_text = getattr(reply_msg, "content", "") or ""
        new_messages = result_messages[len(turn_input):]
        tools_used = _extract_tools_used(new_messages)

        _append_turn(session_id, user_msg, AIMessage(content=reply_text))

        return jsonify({
            "reply": reply_text,
            "tools_used": tools_used,
        })
    except Exception as exc:
        return jsonify({"error": f"Agent error: {str(exc)}"}), 500


@app.route("/api/clear", methods=["POST"])
def clear_chat():
    """Clear conversation history for the given session."""
    data = request.get_json(silent=True) or {}
    session_id = (data.get("session_id") or "default").strip() or "default"
    with _lock:
        _conversations.pop(session_id, None)
    return jsonify({"status": "cleared", "session_id": session_id})


@app.route("/api/quote", methods=["GET"])
def quote():
    """Fetch live quote info for one or more comma-separated tickers."""
    raw = (request.args.get("tickers") or request.args.get("ticker") or "").strip()
    if not raw:
        return jsonify({"error": "Provide 'ticker' or 'tickers' query parameter."}), 400

    tickers = [t.strip() for t in raw.split(",") if t.strip()][:10]
    quotes = []
    for ticker in tickers:
        data = get_stock_info.invoke({"ticker": ticker})
        quotes.append(data)

    return jsonify({"quotes": quotes})


@app.route("/api/history", methods=["GET"])
def history():
    """Return 1-month closing prices for sparkline rendering."""
    ticker = (request.args.get("ticker") or "").strip()
    period = (request.args.get("period") or "1mo").strip()
    if not ticker:
        return jsonify({"error": "Provide 'ticker' query parameter."}), 400

    try:
        hist = yf.Ticker(ticker).history(period=period)
        if hist.empty:
            return jsonify({"error": f"No history found for '{ticker}'."}), 404

        closes = [round(float(x), 2) for x in hist["Close"].dropna().tolist()]
        if len(closes) >= 2 and closes[0] != 0:
            change_pct = round(((closes[-1] - closes[0]) / closes[0]) * 100, 2)
        else:
            change_pct = 0.0

        return jsonify({
            "ticker": ticker.upper(),
            "period": period,
            "prices": closes[-30:],
            "change_percent": change_pct,
        })
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


_keep_alive_started = False


def _keep_alive_loop(url: str, interval_seconds: int) -> None:
    """Periodically ping the health endpoint to keep a persistent server awake."""
    while True:
        time.sleep(interval_seconds)
        try:
            with urllib.request.urlopen(url, timeout=10):
                pass
        except Exception:
            pass


def start_keep_alive() -> None:
    """Start the background keep-alive timer once on persistent (non-serverless) hosts."""
    global _keep_alive_started
    if _keep_alive_started or os.environ.get("VERCEL"):
        return

    with _lock:
        if _keep_alive_started:
            return
        _keep_alive_started = True

    port = int(os.environ.get("PORT", 5000))
    base_url = (
        os.environ.get("KEEP_ALIVE_URL")
        or os.environ.get("RENDER_EXTERNAL_URL")
        or f"http://127.0.0.1:{port}"
    ).rstrip("/")
    interval = int(os.environ.get("KEEP_ALIVE_INTERVAL", 600))

    thread = threading.Thread(
        target=_keep_alive_loop,
        args=(f"{base_url}/api/health", interval),
        daemon=True,
    )
    thread.start()


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    if os.environ.get("WERKZEUG_RUN_MAIN") == "true":
        start_keep_alive()
    app.run(host="127.0.0.1", port=port, debug=True)
else:
    start_keep_alive()
