(function () {
    const config = window.AskItConfig;
    if (!config) return;

    // Remove existing root (prevents duplicates)
    const existingRoot = document.getElementById("askit-widget-root");
    if (existingRoot) existingRoot.remove();

    // Create root
    const root = document.createElement("div");
    root.id = "askit-widget-root";
    document.body.appendChild(root);

    let isOpen = false;

    // Floating Button
    const button = document.createElement("div");
    button.innerHTML = "💬";
    Object.assign(button.style, {
        position: "fixed",
        bottom: "20px",
        right: "20px",
        width: config.buttonSize + "px",
        height: config.buttonSize + "px",
        borderRadius: "50%",
        background: config.primaryColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        fontSize: "20px",
        cursor: "pointer",
        boxShadow: `0 0 20px ${config.primaryColor}55`,
        zIndex: "9999",
    });

    // Chat Box
    const chatBox = document.createElement("div");
    Object.assign(chatBox.style, {
        position: "fixed",
        bottom: "90px",
        right: "20px",
        width: "320px",
        height: "420px",
        background: "rgba(15,15,20,0.85)",
        backdropFilter: "blur(15px)",
        borderRadius: "12px",
        border: "1px solid rgba(255,255,255,0.08)",
        display: "none",
        flexDirection: "column",
        overflow: "hidden",
        zIndex: "9999",
    });

    // Header
    const header = document.createElement("div");
    header.innerText = "Ask.it";
    Object.assign(header.style, {
        padding: "10px",
        background: config.primaryColor,
        color: "#fff",
    });

    // Messages
    const messages = document.createElement("div");
    Object.assign(messages.style, {
        flex: "1",
        padding: "10px",
        overflowY: "auto",
        fontSize: "13px",
    });

    const greet = document.createElement("div");
    greet.innerText = config.greeting;
    messages.appendChild(greet);

    // Input
    const inputRow = document.createElement("div");
    inputRow.style.display = "flex";

    const input = document.createElement("input");
    input.placeholder = "Type a message...";
    input.style.flex = "1";
    input.style.padding = "8px";
    input.style.background = "transparent";
    input.style.color = "#fff";
    input.style.border = "none";

    const send = document.createElement("button");
    send.innerText = "➤";
    send.style.background = config.primaryColor;
    send.style.color = "#fff";
    send.style.border = "none";
    send.style.padding = "0 10px";

    inputRow.appendChild(input);
    inputRow.appendChild(send);

    chatBox.appendChild(header);
    chatBox.appendChild(messages);
    chatBox.appendChild(inputRow);

    // Toggle
    button.onclick = () => {
        isOpen = !isOpen;
        chatBox.style.display = isOpen ? "flex" : "none";
    };

    root.appendChild(button);
    root.appendChild(chatBox);
})();