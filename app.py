
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from groq import Groq
import os

load_dotenv(override=True)

app = Flask(__name__)

api_key = os.getenv("GROQ_API_KEY")

if api_key:
    client = Groq(api_key=api_key)
else:
    client = None


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    try:
        if not client:
            return jsonify({
                "reply": "API key missing. Please check your .env file."
            }), 500

        data = request.get_json() or {}

        user_message = data.get("message", "").strip()
        history = data.get("history", [])
        instructions = data.get("instructions", "").strip()

        if not user_message:
            return jsonify({"reply": "Please enter a message."}), 400

        messages = [{
            "role": "system",
            "content": instructions or
            "You are a helpful AI assistant. Give clear and friendly answers."
        }]

        for item in history[-10:]:
            if item.get("role") in ["user", "assistant"]:
                messages.append({
                    "role": item["role"],
                    "content": item.get("content", "")
                })

        messages.append({
            "role": "user",
            "content": user_message
        })

        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=messages,
            temperature=0.7,
            max_tokens=1024
        )

        reply = response.choices[0].message.content

        return jsonify({"reply": reply})

    except Exception as e:
        print("\nGROQ API ERROR:", repr(e))

        return jsonify({
            "reply": "API Error: " + str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
