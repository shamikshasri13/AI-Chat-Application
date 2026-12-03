
const messages = document.getElementById("messages");
const input = document.getElementById("userInput");
const welcome = document.getElementById("welcome");
const sendBtn = document.getElementById("sendBtn");
const instructions = document.getElementById("instructions");

let chatHistory = [];

function addMessage(text, sender) {
    welcome.style.display = "none";

    const message = document.createElement("div");
    message.className = `message ${sender}`;
    message.textContent = text;

    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;

    return message;
}

async function sendMessage() {
    const userText = input.value.trim();

    if (!userText) return;

    const previousHistory = [...chatHistory];

    addMessage(userText, "user");

    chatHistory.push({
        role: "user",
        content: userText
    });

    input.value = "";
    sendBtn.disabled = true;

    const loading = addMessage("Thinking...", "ai");

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: userText,
                history: previousHistory,
                instructions: instructions.value.trim()
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.reply || "Request failed");
        }

        loading.textContent = data.reply;

        chatHistory.push({
            role: "assistant",
            content: data.reply
        });

    } catch (error) {
        loading.textContent =
            "Sorry! Something went wrong. " + error.message;

        console.error("Chat Error:", error);

        chatHistory.pop();

    } finally {
        sendBtn.disabled = false;
        input.focus();
    }
}

function newChat() {
    messages.innerHTML = "";
    chatHistory = [];

    welcome.style.display = "block";
    input.value = "";
    instructions.value = "";
}

sendBtn.addEventListener("click", sendMessage);

input.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});
