import os
from groq import Groq

GROQ_API_KEY = os.getenv("GROQ_API_KEY")


def get_bot_response(message: str) -> str:
    """Generate a chatbot response using Groq if configured."""
    if not message or not message.strip():
        return "Please enter a message."

    if not GROQ_API_KEY:
        return "Chatbot service is not configured on this server."

    try:
        client = Groq(api_key=GROQ_API_KEY)
        chat_completion = client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "You are Unvision Assistant, a helpful AI assistant for dairy farmers and livestock management.",
                },
                {"role": "user", "content": message.strip()},
            ],
            model="llama-3.1-8b-instant",
        )
        return chat_completion.choices[0].message.content or "No response received."
    except Exception as e:
        print("Chatbot error:", e)
        return "Unable to reach the assistant right now. Please try again later."
