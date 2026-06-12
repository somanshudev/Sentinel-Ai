from analyzer import analyze_conversation  
# import function from analyzer.py

def process_conversation(convo):

    # Step 1: get AI analysis
    analysis = analyze_conversation(convo)

    # Step 2: decision logic (agent thinking)
    if "negative" in analysis.lower():
        action = "⚠️ Escalate Issue"   # if bad sentiment → escalate
    else:
        action = "✅ No Action Needed"  # otherwise → ok

    # Step 3: return structured result (dictionary)
    return {
        "conversation": convo,   # original text
        "analysis": analysis,    # AI output
        "action": action         # decision
    }