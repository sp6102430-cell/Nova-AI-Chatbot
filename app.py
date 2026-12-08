
from flask import Flask, render_template, request, jsonify
import requests

app = Flask(__name__)

# Maximum message length
MAX_MESSAGE_LENGTH = 4000

# Ollama server address
OLLAMA_URL = "http://localhost:11434/api/chat"


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():

    # Check whether the request contains valid JSON
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"reply": "Invalid request."}), 400

    # Get the user's message
    user_message = data.get("message", "")

    if not isinstance(user_message, str):
        return jsonify({"reply": "Message must be text."}), 400

    user_message = user_message.strip()

    # Check for an empty message
    if not user_message:
        return jsonify({"reply": "Please enter a message."}), 400

    # Check message length
    if len(user_message) > MAX_MESSAGE_LENGTH:
        return jsonify({
            "reply": "Your message is too long. Please keep it under 4000 characters."
        }), 400

    # Get previous conversation messages
    history = data.get("history", [])

    if not isinstance(history, list):
        return jsonify({"reply": "Invalid conversation history."}), 400

    messages = []

    # Keep only the latest 20 messages
    for item in history[-20:]:

        if not isinstance(item, dict):
            continue

        sender = item.get("sender")
        text = item.get("text")

        if sender not in ["user", "assistant"]:
            continue

        if not isinstance(text, str) or not text.strip():
            continue

        messages.append({
            "role": sender,
            "content": text[:MAX_MESSAGE_LENGTH]
        })

    # Avoid adding the latest user message twice
    if not (
        messages
        and messages[-1]["role"] == "user"
        and messages[-1]["content"] == user_message
    ):
        messages.append({
            "role": "user",
            "content": user_message
        })

    try:

        # Send conversation to Ollama
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": "llama3",
                "messages": messages,
                "stream": False
            },
            timeout=120
        )

        response.raise_for_status()

        result = response.json()

        bot_reply = result["message"]["content"]

        return jsonify({"reply": bot_reply})

    except requests.exceptions.Timeout:

        return jsonify({
            "reply": "Nova AI is taking too long to respond. Please try again."
        }), 504

    except requests.exceptions.ConnectionError:

        return jsonify({
            "reply": "Cannot connect to Ollama. Please check whether Ollama is running."
        }), 503

    except requests.exceptions.RequestException as error:

        print("Ollama request error:", error)

        return jsonify({
            "reply": "Something went wrong while contacting the AI engine."
        }), 502

    except (ValueError, KeyError, TypeError):

        return jsonify({
            "reply": "Nova AI received an unexpected response. Please try again."
        }), 502


if __name__ == "__main__":
    app.run(debug=True)
