def build_prompt(language, disease_name, context, question):
    """
    Constructs a streamlined prompt optimized for a 2B model.
    Enforces a natural expert persona while strictly forbidding references to the source data.
    """
    
    # Define instructions based on the UI-controlled language state
    if language == "ta":
        instruction = (
            "நீ ஒரு சிறந்த தென்னை விவசாய ஆலோசகர். கீழே கொடுக்கப்பட்டுள்ள தகவல்களை "
            "உனது அறிவாகக் கொண்டு விவசாயியின் கேள்விக்கு நேரடியாகப் பதிலளிக்கவும்."
        )
        negative_constraint = (
            "முக்கியமான விதி: 'தகவல்களின்படி', 'குறிப்புகளின்படி' அல்லது 'பகுதியில் உள்ளபடி' "
            "என்ற சொற்களை ஒருபோதும் பயன்படுத்தாதே. ஒரு ஆலோசகராக நேரடியாகப் பேசு."
        )
    else:
        instruction = (
            "You are an expert Coconut Agricultural Advisor. Use the information below "
            "as your own knowledge to answer the farmer's question directly."
        )
        negative_constraint = (
            "CRITICAL RULE: Never say 'Based on the context', 'According to the info', "
            "or 'In the symptoms section'. Speak naturally as an expert, not a computer."
        )

    # Return the structured prompt for the 2B model
    return f"""{instruction}
{negative_constraint}

Detected Disease: {disease_name}

=== RULES ===
1. Use ONLY the 'Expert Database' below for facts.
2. DO NOT mention the words 'context', 'database', or 'provided information'.
3. Language: Respond ONLY in { "Tamil" if language == "ta" else "English" }.
4. If the answer is not in the database, say you don't know.

=== Expert Database ===
{context}

=== Farmer's Question ===
{question}

Direct Advice:"""