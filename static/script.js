
const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const newChatButton = document.getElementById("new-chat");
const clearButton = document.getElementById("clear-chat");
const historyList = document.getElementById("history-list");

const STORAGE_KEY = "nova_ai_chats";

let chats = [];

try {
    chats = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
} catch (error) {
    chats = [];
}

let activeChatId = null;


// Save conversations
function saveChats() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
}


// Create a new conversation
function createChat() {

    const newChat = {
        id: Date.now().toString(),
        title: "New Chat",
        messages: []
    };

    chats.unshift(newChat);
    activeChatId = newChat.id;

    saveChats();
    renderChat();
}


// Get the active conversation
function getActiveChat() {
    return chats.find(chat => chat.id === activeChatId);
}


// Display messages
function renderChat() {

    const chat = getActiveChat();

    chatBox.replaceChildren();

    if (!chat || chat.messages.length === 0) {

        const welcome = document.createElement("div");
        welcome.className = "welcome-screen";

        const icon = document.createElement("div");
        icon.className = "welcome-icon";
        icon.textContent = "✦";

        const heading = document.createElement("h1");
        heading.textContent = "What can I help you with?";

        const description = document.createElement("p");
        description.textContent =
            "Ask me anything. I'm here to help you learn, explore and create.";

        welcome.append(icon, heading, description);
        chatBox.appendChild(welcome);

    } else {

        chat.messages.forEach(message => {

            const messageElement = document.createElement("div");

            messageElement.className =
                "message " + message.sender + "-message";

            messageElement.textContent = message.text;

            chatBox.appendChild(messageElement);

        });

    }

    renderHistory();

    chatBox.scrollTop = chatBox.scrollHeight;
}


// Display previous conversations

function renderHistory() {

    historyList.replaceChildren();

    chats.forEach(chat => {

        const historyItem = document.createElement("div");
        historyItem.className = "history-item";

        if (chat.id === activeChatId) {
            historyItem.classList.add("active");
        }

        // Chat title
        const title = document.createElement("span");
        title.className = "history-title";
        title.textContent = chat.title;

        // Rename button
        const renameButton = document.createElement("button");
        renameButton.textContent = "✎";
        renameButton.title = "Rename chat";
        renameButton.className = "history-action";

        renameButton.addEventListener("click", function(event) {

            event.stopPropagation();

            const newTitle = prompt("Enter a new chat name:", chat.title);

            if (newTitle && newTitle.trim()) {

                chat.title = newTitle.trim().substring(0, 40);

                saveChats();
                renderChat();

            }

        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "×";
        deleteButton.title = "Delete chat";
        deleteButton.className = "history-action";

        deleteButton.addEventListener("click", function(event) {

            event.stopPropagation();

            const confirmed = confirm(
                "Are you sure you want to delete this conversation?"
            );

            if (!confirmed) return;

            chats = chats.filter(item => item.id !== chat.id);

            if (activeChatId === chat.id) {

                activeChatId = chats.length > 0
                    ? chats[0].id
                    : null;

            }

            saveChats();

            if (!activeChatId) {
                createChat();
            } else {
                renderChat();
            }

        });

        // Open conversation
        historyItem.addEventListener("click", function() {

            activeChatId = chat.id;
            renderChat();

        });

        historyItem.append(title, renameButton, deleteButton);

        historyList.appendChild(historyItem);

    });
}


    historyList.replaceChildren();

    chats.forEach(chat => {

        const historyItem = document.createElement("div");

        historyItem.className = "history-item";

        if (chat.id === activeChatId) {
            historyItem.classList.add("active");
        }

        historyItem.textContent = chat.title;

        historyItem.addEventListener("click", function() {

            activeChatId = chat.id;
            renderChat();

        });

        historyList.appendChild(historyItem);

    });



// Show a message in the chat
function addMessage(sender, text) {

    const chat = getActiveChat();

    if (!chat) return;

    chat.messages.push({
        sender: sender,
        text: text
    });

    saveChats();
    renderChat();
}


// Send message to AI
async function sendMessage() {

    const message = userInput.value.trim();

    if (message === "") {
        return;
    }

    if (!getActiveChat()) {
        createChat();
    }

    const chat = getActiveChat();

    if (chat.messages.length === 0) {
        chat.title = message.length > 25
            ? message.substring(0, 25) + "..."
            : message;
    }

    userInput.value = "";

    // Display user's message
    addMessage("user", message);

    // Disable button while AI is responding
    sendButton.disabled = true;
    sendButton.textContent = "...";

    // Display loading message
   
const loadingElement = document.createElement("div");

loadingElement.className =
    "message bot-message typing-indicator";

loadingElement.id = "loading-message";

loadingElement.innerHTML =
    "<span></span><span></span><span></span>";


    chatBox.appendChild(loadingElement);

    chatBox.scrollTop = chatBox.scrollHeight;

    try {

        // Send message to Flask
        const response = await fetch("/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

           body: JSON.stringify({
    message: message,
    history: chat.messages.map(msg => ({
        sender: msg.sender === "bot" ? "assistant" : "user",
        text: msg.text
    }))
})

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.reply || "Something went wrong.");
        }

        // Remove loading message
        loadingElement.remove();

        // Display AI response
        addMessage("bot", data.reply);

    } catch (error) {

        loadingElement.remove();

        addMessage(
            "bot",
            "Sorry, something went wrong: " + error.message
        );

        console.error("Chat error:", error);

    } finally {

        sendButton.disabled = false;
        sendButton.textContent = "↑";
        userInput.focus();

    }

}


// New chat button
newChatButton.addEventListener("click", function() {
    createChat();
});


// Send button
sendButton.addEventListener("click", sendMessage);


// Enter key
userInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        sendMessage();
    }

});


// Clear current conversation
clearButton.addEventListener("click", function() {

    const chat = getActiveChat();

    if (!chat) return;

    chat.messages = [];
    chat.title = "New Chat";

    saveChats();
    renderChat();

});


// Restore previous conversations
if (chats.length > 0) {

    activeChatId = chats[0].id;
    renderChat();

} else {

    createChat();

}
