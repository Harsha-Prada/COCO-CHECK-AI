import os
import json

# Get directory where rag.py lives to build absolute path
CUR_DIR = os.path.dirname(os.path.abspath(__file__))
# data is in dlllmint/data, which is one level up from app/
DEFAULT_KB_PATH = os.path.join(CUR_DIR, "..", "data", "diseases.json")

def load_knowledge(path=DEFAULT_KB_PATH):
    """Loads the disease knowledge base from JSON."""
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

def format_section(title, content):
    """Formats a section as a string, handling both single strings and lists."""
    if isinstance(content, list):
        return f"{title}:\n" + "\n".join(f"- {item}" for item in content)
    return f"{title}: {content}"

def get_context(knowledge, disease_name, language):
    """
    Retrieves and formats the context for a specific disease and language.
    Matches the structure: disease -> category -> language
    """
    if disease_name not in knowledge:
        return None

    disease = knowledge[disease_name]
    sections = []

    # These keys match your JSON structure exactly
    categories = ["symptoms", "causes", "cures", "procedures", "preventive"]

    for key in categories:
        if key in disease and language in disease[key]:
            # Extracts the specific language content (e.g., disease['symptoms']['en'])
            content = disease[key][language]
            section_text = format_section(key.replace("_", " ").capitalize(), content)
            sections.append(section_text)

    # Join sections with double newlines for clear prompt separation
    return "\n\n".join(sections)