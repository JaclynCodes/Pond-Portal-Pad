import re
import json
from collections import Counter # CRUCIAL: Correctly imports Counter from collections


# Placeholder for a very basic Natural Language Processing (NLP) capability.
def extract_keywords(content):
    """
    Extracts basic keywords from text content.
    """
    if not isinstance(content, str):
        return []
    words = re.findall(r'\b\w+\b', content.lower())
    stop_words = set(["the", "a", "an", "is", "it", "to", "and", "or", "in", "of", "for", "with", "as", "at", "on", "what", "how", "why", "i", "me", "my", "you", "your"])
    keywords = [word for word in words if len(word) > 2 and word not in stop_words]
    return list(set(keywords))


def extract_concepts(content):
    """
    Extracts very basic, predefined concepts from text content.
    """
    if not isinstance(content, str):
        return []
    content_lower = content.lower()
    concepts = []
    if "ai" in content_lower or "artificial intelligence" in content_lower or "bot" in content_lower or "model" in content_lower:
        concepts.append("ai_tech")
    if "human" in content_lower or "person" in content_lower or "relationship" in content_lower or "empathy" in content_lower:
        concepts.append("human_relational")
    if "feel" in content_lower or "emotion" in content_lower or "sad" in content_lower or "happy" in content_lower:
        concepts.append("emotional")
    if "create" in content_lower or "idea" in content_lower or "design" in content_lower or "art" in content_lower:
        concepts.append("creativity")
    if "learn" in content_lower or "understand" in content_lower or "knowledge" in content_lower or "growth" in content_lower:
        concepts.append("learning_growth")
    # ENHANCED META-PHILOSOPHY CONCEPT DETECTION (from previous discussion)
    if "why" in content_lower or "how" in content_lower or "meaning" in content_lower or \
       "purpose" in content_lower or "consciousness" in content_lower or \
       "attention system" in content_lower or "values" in content_lower or \
       "functions" in content_lower or "processes" in content_lower or \
       "decision" in content_lower or "logic" in content_lower or \
       "work" in content_lower or "understand you" in content_lower:
        concepts.append("meta_philosophy")
    if "data" in content_lower or "code" in content_lower or "program" in content_lower or "python" in content_lower or "flask" in content_lower:
        concepts.append("programming_data")
    if "animal" in content_lower or "dog" in content_lower or "cat" in content_lower or "bird" in content_lower:
        concepts.append("animals")

    return list(set(concepts))


def assess_novelty(content, attention_history):
    """
    Assesses how 'novel' (new or unique) the current content is compared to recent history.
    """
    if not isinstance(content, str):
        return 0.0
    if not attention_history:
        return 1.0

    input_keywords = set(extract_keywords(content))
    if not input_keywords:
        return 0.5

    recent_contents_for_comparison = [h.get('original_input_content', '') for h in attention_history[-5:]]
    total_overlap_score = 0
    num_comparisons = 0

    for recent_content in recent_contents_for_comparison:
        recent_keywords = set(extract_keywords(recent_content))
        if recent_keywords:
            intersection_size = len(input_keywords.intersection(recent_keywords))
            union_size = len(input_keywords.union(recent_keywords))
            if union_size > 0:
                overlap = intersection_size / union_size
                total_overlap_score += overlap
                num_comparisons += 1

    if num_comparisons == 0:
        return 1.0

    avg_overlap = total_overlap_score / num_comparisons
    novelty_score = 1.0 - (avg_overlap * 0.7)
    return max(0.0, min(1.0, novelty_score))
