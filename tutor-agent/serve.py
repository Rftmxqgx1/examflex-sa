"""
ExamFlex SA — AITutorAgent Bridge Server

Wraps the vendored AITutorAgent (Ebimsv/AITutorAgent) behind a small HTTP API so the
NestJS ExamFlex backend can use it as the student tutor engine.

Run (from this directory, inside a venv with requirements installed):
    python serve.py

Env:
    AITUTOR_AGENT_PORT   (default 5050)
    OPENROUTER_API_KEY   required for the LLM calls (do NOT hardcode)
"""

import os
from flask import Flask, request, jsonify
from tutorial_agent import TutorialAgent

app = Flask(__name__)
agent = TutorialAgent()


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/tutorial", methods=["POST"])
def tutorial():
    data = request.get_json(force=True, silent=True) or {}
    session_id = str(data.get("session_id") or data.get("sessionId") or "examflex")
    subject = data.get("subject")
    if not subject:
        return jsonify({"error": "subject is required"}), 400
    result = agent.start_tutorial(session_id, subject)
    return jsonify(result)


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json(force=True, silent=True) or {}
    conversation_id = data.get("conversation_id")
    message = data.get("message")
    input_type = data.get("input_type", "question")
    if not conversation_id or not message:
        return jsonify({"error": "conversation_id and message are required"}), 400
    try:
        result = agent.continue_conversation(int(conversation_id), message, input_type)
    except Exception as e:  # surface agent errors cleanly
        return jsonify({"error": str(e)}), 500
    return jsonify(result)


if __name__ == "__main__":
    port = int(os.environ.get("AITUTOR_AGENT_PORT", "5050"))
    app.run(host="0.0.0.0", port=port)
