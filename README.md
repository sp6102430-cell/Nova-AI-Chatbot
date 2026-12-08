# Nova AI – Local AI Chatbot

Nova AI is a locally running AI chatbot built using Flask, Python, JavaScript, HTML, CSS, and Ollama. It uses the Llama 3 language model to generate AI-powered responses.

## Features

- AI-powered conversations using Llama 3
- Chat history saved in the browser
- Create new conversations
- Rename existing conversations
- Delete individual conversations
- Conversation context within the same chat
- Animated typing indicator
- Responsive chatbot interface
- Local AI processing through Ollama

## Technologies Used

- **Python** – Backend programming
- **Flask** – Web framework
- **Ollama** – Local AI model integration
- **Llama 3** – Large language model
- **HTML** – Frontend structure
- **CSS** – Styling and interface design
- **JavaScript** – Frontend functionality
- **LocalStorage** – Browser-based chat history storage

## Project Structure

```text
AI-Chatbot/
│
├── app.py
├── README.md
├── .gitignore
│
├── templates/
│   └── index.html
│
├── static/
│   ├── style.css
│   └── script.js
│
└── venv/
```

## Installation and Setup

### 1. Install Python

Install Python 3 from the official website:

https://www.python.org/downloads/

### 2. Install Ollama

Download Ollama:

https://ollama.com/

### 3. Download the Llama 3 model

Open PowerShell and run:

```bash
ollama pull llama3
```

### 4. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project folder:

```bash
cd AI-Chatbot
```

### 5. Create a virtual environment

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

### 6. Install dependencies

```bash
pip install flask requests
```

### 7. Run the application

Make sure Ollama is running, then execute:

```bash
python app.py
```

Open your browser and visit:

http://127.0.0.1:5000

## How It Works

Nova AI uses Flask to receive messages from the frontend. The backend sends the conversation to Ollama, which runs the Llama 3 model locally. The generated response is then returned to the browser and displayed in the chat interface.

Conversation history is stored in browser LocalStorage, allowing users to revisit saved conversations on the same browser.

## Future Improvements

- Improve chatbot response speed
- Add support for additional AI models
- Improve mobile responsiveness
- Add more conversation management features

---

**Developed as a personal AI chatbot project.**