(function () {
    "use strict";

    const config = window.AskItConfig;
    if (!config || !config.apiBaseUrl || !config.chatbotId) return;

    // ── Config defaults ────────────────────────────────────────────────────────
    const API_BASE     = config.apiBaseUrl.replace(/\/$/, "");
    const CHATBOT_ID   = config.chatbotId;
    const COLOR        = config.primaryColor || "#6366f1";
    const GREETING     = config.greeting     || "Hi! How can I help you today?";
    const BUTTON_SIZE  = config.buttonSize   || 56;
    const POSITION     = config.position     || "bottom-right";

    // ── Position helper ────────────────────────────────────────────────────────
    const POS_MAP = {
        "bottom-right": { bottom: "20px", right: "20px", left: "",  top: "" },
        "bottom-left":  { bottom: "20px", left:  "20px", right: "", top: "" },
        "top-right":    { top:    "20px", right: "20px", left: "",  bottom: "" },
        "top-left":     { top:    "20px", left:  "20px", right: "", bottom: "" },
    };
    const pos = POS_MAP[POSITION] || POS_MAP["bottom-right"];

    // Chat box sits above/below the button depending on position
    const chatIsTop = POSITION.startsWith("top");

    // ── Session ID (persisted per browser) ────────────────────────────────────
    let sessionId = sessionStorage.getItem("askit_session_id");
    if (!sessionId) {
        sessionId = "s_" + Math.random().toString(36).slice(2) + Date.now();
        sessionStorage.setItem("askit_session_id", sessionId);
    }

    // ── Remove duplicates ──────────────────────────────────────────────────────
    const existing = document.getElementById("askit-widget-root");
    if (existing) existing.remove();

    // ── Root container ─────────────────────────────────────────────────────────
    const root = document.createElement("div");
    root.id = "askit-widget-root";
    document.body.appendChild(root);

    // ── Inject styles ─────────────────────────────────────────────────────────
    const style = document.createElement("style");
    style.textContent = `
        #askit-widget-root * { box-sizing: border-box; font-family: system-ui, sans-serif; }

        #askit-fab {
            position: fixed;
            ${pos.bottom ? "bottom:" + pos.bottom + ";" : ""}
            ${pos.top    ? "top:"    + pos.top    + ";" : ""}
            ${pos.right  ? "right:"  + pos.right  + ";" : ""}
            ${pos.left   ? "left:"   + pos.left   + ";" : ""}
            width: ${BUTTON_SIZE}px;
            height: ${BUTTON_SIZE}px;
            border-radius: 50%;
            background: ${COLOR};
            display: flex; align-items: center; justify-content: center;
            font-size: 22px; cursor: pointer; border: none;
            box-shadow: 0 4px 24px ${COLOR}66;
            z-index: 99999;
            transition: transform 0.2s ease, box-shadow 0.2s ease;
            color: #fff;
        }
        #askit-fab:hover { transform: scale(1.1); box-shadow: 0 6px 30px ${COLOR}99; }

        #askit-box {
            position: fixed;
            ${chatIsTop ? "top:" + (parseInt(pos.top) + BUTTON_SIZE + 12) + "px;" : "bottom:" + (parseInt(pos.bottom || "20") + BUTTON_SIZE + 12) + "px;"}
            ${pos.right ? "right:" + pos.right + ";" : ""}
            ${pos.left  ? "left:"  + pos.left  + ";" : ""}
            width: 320px; height: 440px;
            background: rgba(13,13,20,0.92);
            backdrop-filter: blur(20px);
            border-radius: 16px;
            border: 1px solid rgba(255,255,255,0.1);
            box-shadow: 0 20px 60px rgba(0,0,0,0.5);
            display: none; flex-direction: column; overflow: hidden;
            z-index: 99998;
            animation: askit-slide-up 0.25s ease;
        }
        @keyframes askit-slide-up {
            from { opacity: 0; transform: translateY(12px); }
            to   { opacity: 1; transform: translateY(0); }
        }

        #askit-header {
            padding: 14px 16px;
            background: ${COLOR};
            color: #fff;
            font-size: 14px; font-weight: 600;
            display: flex; align-items: center; justify-content: space-between;
            flex-shrink: 0;
        }
        #askit-header-close {
            background: none; border: none; color: #fff;
            font-size: 18px; cursor: pointer; padding: 0 4px; line-height: 1;
        }
        #askit-header-close:hover { opacity: 0.75; }

        #askit-messages {
            flex: 1; padding: 12px; overflow-y: auto;
            display: flex; flex-direction: column; gap: 8px;
        }
        #askit-messages::-webkit-scrollbar { width: 4px; }
        #askit-messages::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 2px; }

        .askit-msg { display: flex; }
        .askit-msg.user { justify-content: flex-end; }
        .askit-bubble {
            padding: 9px 13px; border-radius: 14px;
            font-size: 13px; line-height: 1.5;
            max-width: 82%; word-wrap: break-word;
        }
        .askit-msg.assistant .askit-bubble {
            background: rgba(255,255,255,0.07);
            border: 1px solid rgba(255,255,255,0.1);
            color: #e2e8f0;
            border-bottom-left-radius: 4px;
        }
        .askit-msg.user .askit-bubble {
            background: ${COLOR};
            color: #fff;
            border-bottom-right-radius: 4px;
        }
        .askit-typing { display: flex; gap: 4px; align-items: center; padding: 4px 0; }
        .askit-dot {
            width: 7px; height: 7px; border-radius: 50%;
            background: rgba(255,255,255,0.4);
            animation: askit-bounce 1.2s infinite;
        }
        .askit-dot:nth-child(2) { animation-delay: 0.2s; }
        .askit-dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes askit-bounce {
            0%, 80%, 100% { transform: translateY(0); }
            40%            { transform: translateY(-6px); }
        }

        #askit-input-row {
            display: flex; gap: 6px; padding: 10px;
            border-top: 1px solid rgba(255,255,255,0.08);
            background: rgba(0,0,0,0.2);
            flex-shrink: 0;
        }
        #askit-input {
            flex: 1; padding: 8px 12px;
            background: rgba(255,255,255,0.07);
            border: 1px solid rgba(255,255,255,0.12);
            border-radius: 20px; color: #fff;
            font-size: 13px; outline: none;
        }
        #askit-input::placeholder { color: rgba(255,255,255,0.35); }
        #askit-input:focus { border-color: ${COLOR}; }
        #askit-send {
            width: 34px; height: 34px; border-radius: 50%;
            background: ${COLOR}; border: none; color: #fff;
            font-size: 14px; cursor: pointer; flex-shrink: 0;
            display: flex; align-items: center; justify-content: center;
            transition: transform 0.15s ease;
        }
        #askit-send:hover { transform: scale(1.1); }
        #askit-send:disabled { opacity: 0.5; cursor: default; transform: none; }

        #askit-branding {
            text-align: center; font-size: 10px;
            color: rgba(255,255,255,0.2); padding: 4px 0 6px;
            flex-shrink: 0;
        }
    `;
    document.head.appendChild(style);

    // ── FAB (floating action button) ──────────────────────────────────────────
    const fab = document.createElement("button");
    fab.id = "askit-fab";
    fab.setAttribute("aria-label", "Open chat");
    fab.innerHTML = "💬";
    root.appendChild(fab);

    // ── Chat box ──────────────────────────────────────────────────────────────
    const box = document.createElement("div");
    box.id = "askit-box";

    // Header
    const header = document.createElement("div");
    header.id = "askit-header";
    header.innerHTML = `<span>Ask.it</span>`;
    const closeBtn = document.createElement("button");
    closeBtn.id = "askit-header-close";
    closeBtn.innerHTML = "✕";
    closeBtn.setAttribute("aria-label", "Close chat");
    header.appendChild(closeBtn);

    // Messages
    const msgArea = document.createElement("div");
    msgArea.id = "askit-messages";

    // Input row
    const inputRow = document.createElement("div");
    inputRow.id = "askit-input-row";
    const input = document.createElement("input");
    input.id = "askit-input";
    input.type = "text";
    input.placeholder = "Type a message…";
    input.autocomplete = "off";
    const sendBtn = document.createElement("button");
    sendBtn.id = "askit-send";
    sendBtn.setAttribute("aria-label", "Send");
    sendBtn.innerHTML = "➤";
    inputRow.appendChild(input);
    inputRow.appendChild(sendBtn);

    // Branding
    const branding = document.createElement("div");
    branding.id = "askit-branding";
    branding.textContent = "Powered by Ask.it";

    box.appendChild(header);
    box.appendChild(msgArea);
    box.appendChild(inputRow);
    box.appendChild(branding);
    root.appendChild(box);

    // ── Helper: append a message bubble ────────────────────────────────────────
    function addMessage(role, text) {
        const row = document.createElement("div");
        row.className = "askit-msg " + role;
        const bubble = document.createElement("div");
        bubble.className = "askit-bubble";
        bubble.textContent = text;
        row.appendChild(bubble);
        msgArea.appendChild(row);
        msgArea.scrollTop = msgArea.scrollHeight;
        return row;
    }

    // ── Helper: typing indicator ───────────────────────────────────────────────
    function showTyping() {
        const row = document.createElement("div");
        row.className = "askit-msg assistant";
        row.id = "askit-typing";
        row.innerHTML = `<div class="askit-bubble"><div class="askit-typing"><span class="askit-dot"></span><span class="askit-dot"></span><span class="askit-dot"></span></div></div>`;
        msgArea.appendChild(row);
        msgArea.scrollTop = msgArea.scrollHeight;
    }
    function hideTyping() {
        const t = document.getElementById("askit-typing");
        if (t) t.remove();
    }

    // ── Greet on first open ────────────────────────────────────────────────────
    let greeted = false;
    function ensureGreeting() {
        if (!greeted) {
            addMessage("assistant", GREETING);
            greeted = true;
        }
    }

    // ── Toggle open/close ──────────────────────────────────────────────────────
    let isOpen = false;
    function openWidget() {
        isOpen = true;
        box.style.display = "flex";
        fab.innerHTML = "✕";
        ensureGreeting();
        input.focus();
    }
    function closeWidget() {
        isOpen = false;
        box.style.display = "none";
        fab.innerHTML = "💬";
    }

    fab.addEventListener("click", () => { isOpen ? closeWidget() : openWidget(); });
    closeBtn.addEventListener("click", closeWidget);

    // ── Send message ───────────────────────────────────────────────────────────
    async function sendMessage() {
        const question = input.value.trim();
        if (!question) return;

        input.value = "";
        sendBtn.disabled = true;
        addMessage("user", question);
        showTyping();

        try {
            const res = await fetch(`${API_BASE}/public/chat/${CHATBOT_ID}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ question, session_id: sessionId }),
            });

            hideTyping();

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                addMessage("assistant", "⚠️ " + (data.detail || "Something went wrong."));
                sendBtn.disabled = false;
                input.focus();
                return;
            }

            // Create placeholder assistant bubble
            const row = document.createElement("div");
            row.className = "askit-msg assistant";
            const bubble = document.createElement("div");
            bubble.className = "askit-bubble";
            bubble.textContent = "";
            row.appendChild(bubble);
            msgArea.appendChild(row);
            msgArea.scrollTop = msgArea.scrollHeight;

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let done = false;
            let textBuffer = "";

            while (!done) {
                const { value, done: doneReading } = await reader.read();
                done = doneReading;
                textBuffer += decoder.decode(value, { stream: !done });

                let boundary = textBuffer.indexOf("\n\n");
                while (boundary !== -1) {
                    const block = textBuffer.substring(0, boundary);
                    textBuffer = textBuffer.substring(boundary + 2);

                    const lines = block.split("\n");
                    for (const line of lines) {
                        if (line.startsWith("data: ")) {
                            try {
                                const data = JSON.parse(line.substring(6));
                                if (data.t) {
                                    bubble.textContent += data.t;
                                    msgArea.scrollTop = msgArea.scrollHeight;
                                } else if (data.status === "done") {
                                    bubble.textContent = data.answer; // finalize text
                                    msgArea.scrollTop = msgArea.scrollHeight;
                                }
                            } catch (e) {
                                console.error("Failed to parse SSE chunk:", e);
                            }
                        }
                    }
                    boundary = textBuffer.indexOf("\n\n");
                }
            }
        } catch (err) {
            hideTyping();
            addMessage("assistant", "⚠️ Could not connect to the server. Please try again.");
        } finally {
            sendBtn.disabled = false;
            input.focus();
        }
    }

    sendBtn.addEventListener("click", sendMessage);
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

})();