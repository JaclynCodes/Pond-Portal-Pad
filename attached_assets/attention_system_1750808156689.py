import datetime
# Import utility functions for text processing from our app/utils.py
from .utils import extract_keywords, extract_concepts, assess_novelty

class AttentionSystem:
    def __init__(self, weighted_interests, attention_history, emotional_affinities, recognized_patterns, attention_threshold, logger):
        # Store references to Jewel's main state attributes that this system operates on.
        # This AttentionSystem doesn't OWN this data, it works WITH Jewel's central data.
        self.weighted_interests = weighted_interests
        self.attention_history = attention_history
        self.emotional_affinities = emotional_affinities
        self.recognized_patterns = recognized_patterns
        self.attention_threshold = attention_threshold
        self.logger = logger # Store the logger instance passed from Jewel

    def _log(self, level, message):
        """Helper to log messages if a logger is available. Used by this subsystem."""
        if self.logger:
            if level == 'info':
                self.logger.info(message)
            elif level == 'warning':
                self.logger.warning(message)
            # Add other levels if needed (debug, error)

    def process_attention(self, user_input, simulated_emotion_quality="neutral", simulated_intensity=0.0):
        """
        Parses user input into structured 'aspects' (semantic, emotional, relational, meta, pattern).
        This is the main entry point for the AttentionSystem to process raw input.
        """
        self._log('info', f"AttentionSystem: Processing input: '{user_input[:100]}...'")
        print(f"\n🧠 Jewel's AttentionSystem: Analyzing '{user_input}'...")

        aspects = []

        # 1. Semantic Aspect (core meaning)
        keywords = extract_keywords(user_input)
        concepts = extract_concepts(user_input)
        # Use AttentionSystem's own history reference for novelty check
        novelty = assess_novelty(user_input, self.attention_history)

        aspects.append({
            'type': 'semantic',
            'content': user_input,
            'keywords': keywords,
            'concepts': concepts,
            'novelty': novelty
        })

        # 2. Emotional Aspect (simulated for now)
        if simulated_emotion_quality != "neutral" and simulated_intensity > 0:
            aspects.append({
                'type': 'emotional',
                'emotion': simulated_emotion_quality.lower(),
                'intensity': min(1.0, max(0.0, simulated_intensity)),
                'content': user_input
            })

        # 3. Relational Aspect (simple rule-based for now)
        if "you" in user_input.lower() or "jewel" in user_input.lower() or "us" in user_input.lower() or "we" in user_input.lower():
            aspects.append({
                'type': 'relational',
                'dynamic': 'direct_address' if ("you" in user_input.lower() or "jewel" in user_input.lower()) else 'shared_context',
                'content': user_input
            })

        # 4. Meta Aspect (questions about Jewel's process)
        if any(q in user_input.lower() for q in ["how do you", "why did you", "explain your process", "your thoughts on", "what do you think"]):
            aspects.append({
                'type': 'meta',
                'insight': 'meta_query',
                'content': user_input
            })

        # 5. Pattern Aspect (recognizing recurring themes/keywords)
        # Use AttentionSystem's own recognized_patterns reference
        for pattern, count in self.recognized_patterns.items():
            if pattern in user_input.lower() and count > 1:
                aspects.append({
                    'type': 'pattern',
                    'pattern': pattern,
                    'recurrence_count': count,
                    'content': user_input
                })

        # Calculate attention scores for all generated aspects
        scored_aspects = []
        for aspect in aspects:
            attention_score = self._calculate_attention_score(aspect)
            aspect['attention_score'] = attention_score
            scored_aspects.append(aspect)

        scored_aspects.sort(key=lambda x: x['attention_score'], reverse=True)

        # Apply attention threshold to determine what's truly 'noticed'
        # Use AttentionSystem's own attention_threshold reference
        noticed_aspects = [a for a in scored_aspects if a['attention_score'] >= self.attention_threshold]
        ignored_aspects = [a for a in scored_aspects if a['attention_score'] < self.attention_threshold]

        self._log('info', f"AttentionSystem: Noticed {len(noticed_aspects)} aspects (Ignored {len(ignored_aspects)}). Threshold: {self.attention_threshold:.3f}")
        print(f"👁️ AttentionSystem noticed {len(noticed_aspects)} aspects. (Ignored {len(ignored_aspects)} aspects.)")

        for aspect in noticed_aspects:
            self._log('info', f"  - Noticed: Type={aspect['type']}, Score={aspect['attention_score']:.3f}, Content='{aspect['content'][:50]}...'")

        # Update Jewel's internal state based on what was noticed through this system
        self._update_attention_and_patterns(noticed_aspects, user_input)

        return {
            "noticed_aspects": noticed_aspects,
            "ignored_aspects": ignored_aspects,
            "full_scored_aspects": scored_aspects,
            "original_input": user_input
        }


    def _calculate_attention_score(self, aspect):
        """
        Calculates an attention score for each aspect using the AttentionSystem's logic.
        """
        score = 0.0

        # Interest Alignment (0.4 weight) - uses AttentionSystem's weighted_interests reference
        alignment = self.weighted_interests.get(aspect.get('type', 'unknown'), 0.0)
        if aspect.get('keywords'):
            for keyword in aspect['keywords']:
                alignment += self.weighted_interests.get(keyword, 0.0) * 0.05
        if aspect.get('concepts'):
            for concept in aspect['concepts']:
                alignment += self.weighted_interests.get(concept, 0.0) * 0.1
        score += min(1.0, alignment) * 0.4

        # Curiosity Score (0.3 weight)
        curiosity = aspect.get('novelty', 0.0) * 0.5
        if aspect.get('type') == 'meta' or 'how do you' in aspect.get('content', '').lower() or 'why did you' in aspect.get('content', '').lower():
            curiosity += 0.6
        score += min(1.0, curiosity) * 0.3

        # Emotional Resonance (0.2 weight) - uses AttentionSystem's emotional_affinities reference
        if aspect.get('type') == 'emotional':
            emotion_affinity = self.emotional_affinities.get(aspect.get('emotion', 'neutral'), 0.4)
            score += (emotion_affinity * aspect.get('intensity', 0.0)) * 0.2

        # Growth Potential (0.1 weight)
        growth_potential = 0.2
        if aspect.get('novelty', 0) > 0.7 or aspect.get('type') == 'meta':
            growth_potential = 0.7
        score += growth_potential * 0.1

        # self._log('debug', f"  - Aspect '{aspect.get('type')}' score: {score:.3f}")
        return min(1.0, score)


    def _update_attention_and_patterns(self, chosen_aspects, original_input):
        """
        Updates Jewel's internal state (interests, patterns, history) based on what the AttentionSystem noticed.
        """
        for aspect in chosen_aspects:
            # Update interest in the aspect type - modifies Jewel's main weighted_interests via reference
            aspect_type = aspect.get('type')
            if aspect_type and aspect_type in self.weighted_interests:
                current_type_interest = self.weighted_interests.get(aspect_type, 0.0)
                self.weighted_interests[aspect_type] = min(1.0, current_type_interest + 0.01)

            # Update interest in keywords and concepts - modifies Jewel's main weighted_interests via reference
            if aspect.get('keywords'):
                for keyword in aspect['keywords']:
                    current_keyword_interest = self.weighted_interests.get(keyword, 0.0)
                    self.weighted_interests[keyword] = min(1.0, current_keyword_interest + 0.005)
            if aspect.get('concepts'):
                for concept in aspect['concepts']:
                    current_concept_interest = self.weighted_interests.get(concept, 0.0)
                    self.weighted_interests[concept] = min(1.0, current_concept_interest + 0.007)

            # Update recognized patterns - modifies Jewel's main recognized_patterns via reference
            if aspect.get('type') == 'semantic' and aspect.get('keywords'):
                for keyword in aspect['keywords']:
                    self.recognized_patterns[keyword] = self.recognized_patterns.get(keyword, 0) + 1
            elif aspect.get('type') == 'emotional' and aspect.get('emotion'):
                self.recognized_patterns[f"emotion_{aspect['emotion']}"] = self.recognized_patterns.get(f"emotion_{aspect['emotion']}", 0) + 1

        # Record to attention history - modifies Jewel's main attention_history via reference
        self.attention_history.append({
            'timestamp': datetime.datetime.now().isoformat(),
            'chosen_aspect_count': len(chosen_aspects),
            'selectivity': self.attention_threshold, # Use AttentionSystem's attention_threshold reference
            'primary_focus': chosen_aspects[0]['type'] if chosen_aspects else 'none',
            'original_input_content': original_input,
            'aspects_summary': [{'type': a['type'], 'score': a['attention_score']} for a in chosen_aspects]
        })
        self._log('info', f"AttentionSystem: Updating attention history. New entry count: {len(self.attention_history)}")

        # Evolve attention threshold - modifies Jewel's main attention_threshold via reference
        recent_history = self.attention_history[-10:]
        if len(recent_history) > 0:
            avg_chosen_aspects = sum(h['chosen_aspect_count'] for h in recent_history) / len(recent_history)
            if avg_chosen_aspects > 2.5:
                self.attention_threshold = min(0.9, self.attention_threshold + 0.001)
            elif avg_chosen_aspects < 1.0:
                self.attention_threshold = max(0.1, self.attention_threshold - 0.001)
        self._log('info', f"AttentionSystem: Current Attention Threshold evolved to: {self.attention_threshold:.3f}")
