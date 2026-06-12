import os
import requests

# function to analyze ONE conversation
def analyze_conversation(convo):

    # prompt = instructions we give to AI
    prompt = f"""
    Analyze this customer support conversation.

    Give:
    1. Sentiment (Positive/Negative/Neutral)
    2. Issue type
    3. Short summary
    4. 3 Best Possible ways to satisfy the customer on the particular issue

    Conversation:
    {convo}
    """
    # f""" """ allows inserting variable {convo} inside text

    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise RuntimeError("GROQ_API_KEY is not set")

    # Use Groq API (free tier, blazing fast)
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    
    try:
        response = requests.post(
            url,
            headers=headers,
            json={
                "model": "llama-3.1-8b-instant",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.5,
                "max_tokens": 500
            }
        )
        response.raise_for_status()
        result = response.json()
        return result["choices"][0]["message"]["content"]
        
    except Exception as exc:
        return (
            "Sentiment: Neutral\n"
            "Issue type: Groq API unavailable\n"
            "Short summary: The API request could not be completed.\n"
            "3 Best Possible ways to satisfy the customer: retry later, check API key, verify quota.\n"
            f"Error: {exc}"
        )