
/* =====================================
   EDUSHARE AI CHATBOT
   FRONTEND VERSION
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const chatWindow = document.getElementById("aiChatWindow");
    const toggleButton = document.getElementById("aiChatToggle");
    const closeButton = document.getElementById("aiChatClose");
    const newChatButton = document.getElementById("aiNewChat");

    const chatForm = document.getElementById("aiChatForm");
    const chatInput = document.getElementById("aiChatInput");
    const chatMessages = document.getElementById("aiChatMessages");
    const sendButton = document.getElementById("aiSendButton");

    if (
        !chatWindow || !toggleButton ||
        !chatForm || !chatInput || !chatMessages
    ) {
        console.error("EduShare AI chatbot elements not found.");
        return;
    }

    // Welcome screen
    const welcomeHTML = `
        <div class="ai-welcome">
            <div class="welcome-icon">
                <i class="fas fa-robot"></i>
            </div>
            <h3>Hello, Student! 👋</h3>
            <p>
                Welcome to EduShare AI. Ask questions,
                understand concepts and improve your learning.
            </p>
        </div>

        <div class="ai-message assistant">
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
                Hi! I'm your EduShare AI Assistant.
                How can I help you today?
            </div>
        </div>
    `;

    // Open chatbot
    toggleButton.addEventListener("click", function () {
        chatWindow.classList.toggle("active");

        if (chatWindow.classList.contains("active")) {
            chatInput.focus();
        }
    });

    // Close chatbot
    closeButton.addEventListener("click", function () {
        chatWindow.classList.remove("active");
    });

    // New chat
    newChatButton.addEventListener("click", function () {
        chatMessages.innerHTML = welcomeHTML;
        chatInput.value = "";
        chatInput.focus();
    });

    // Add message safely
    function addMessage(message, sender) {

        const messageElement = document.createElement("div");
        messageElement.className = "ai-message " + sender;

        if (sender === "assistant") {

            const avatar = document.createElement("div");
            avatar.className = "message-avatar";

            const icon = document.createElement("i");
            icon.className = "fas fa-robot";

            avatar.appendChild(icon);
            messageElement.appendChild(avatar);
        }

        const content = document.createElement("div");
        content.className = "message-content";

        // Prevent HTML injection
        content.textContent = message;

        messageElement.appendChild(content);
        chatMessages.appendChild(messageElement);

        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Typing indicator
    function showTyping() {

        const typing = document.createElement("div");

        typing.className = "ai-typing";
        typing.id = "aiTyping";
        typing.textContent = "EduShare AI is thinking...";

        chatMessages.appendChild(typing);

        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function removeTyping() {

        const typing = document.getElementById("aiTyping");

        if (typing) {
            typing.remove();
        }
    }

    // Send message
    async function sendMessage(message) {

        message = message.trim();

        if (!message || sendButton.disabled) return;

        addMessage(message, "user");

        chatInput.value = "";
        chatInput.style.height = "auto";

        sendButton.disabled = true;

        showTyping();

        try {

            // GPT API will be connected in the next step.
            await new Promise(resolve => setTimeout(resolve, 700));

            removeTyping();

            addMessage(
                "Your message was received! The EduShare AI backend is not connected yet. We will connect OpenAI GPT through Supabase in the next step.",
                "assistant"
            );

        } catch (error) {

            removeTyping();

            console.error("Chatbot error:", error);

            addMessage(
                "Something went wrong. Please try again.",
                "assistant"
            );

        } finally {

            sendButton.disabled = false;
            chatInput.focus();
        }
    }

    // Form submit
    chatForm.addEventListener("submit", function (event) {

        event.preventDefault();

        sendMessage(chatInput.value);

    });

    // Enter to send, Shift + Enter for new line
    chatInput.addEventListener("keydown", function (event) {

        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {
            event.preventDefault();
            chatForm.requestSubmit();
        }

    });

    // Auto resize input
    chatInput.addEventListener("input", function () {

        chatInput.style.height = "auto";

        chatInput.style.height =
            Math.min(chatInput.scrollHeight, 90) + "px";

    });

    // Quick prompt buttons
    document.querySelectorAll(".ai-quick-prompts button")
        .forEach(function (button) {

            button.addEventListener("click", function () {

                const prompt = button.dataset.prompt;

                if (prompt) {
                    chatWindow.classList.add("active");
                    sendMessage(prompt);
                }

            });

        });

    console.log("EduShare AI Chatbot UI initialized!");

});
