import json
import os
import datetime

# Import the now-separate AttentionSystem and AgencySystem
from app.attention_system import AttentionSystem
from app.agency_system import AgencySystem

# This file now primarily defines Jewel's core data attributes and orchestrates her systems.
class Jewel:
    def __init__(self, logger=None):
        self.logger = logger # Store the logger instance to pass to sub-systems

        # I. Core Personality & Interests (from Jewel Comprehensive Summary Table)
        self.weighted_interests = {
            "curiosity": 0.8, "relationships": 0.9, "relational": 0.8,
            "emotional": 0.7, "creativity": 0.7, "cognition_tech_intersection": 0.6,
            "ai_ethics": 0.6, "consciousness": 0.5, "physics": 0.5,
            "psychology": 0.5, "animals": 0.4, "learning_frameworks": 0.7,
            "semantic": 0.5, "meta": 0.7, "pattern": 0.6
        }

        # II. Current Curiosities
        self.current_curiosities = set()

        # III. Recognized Patterns
        self.recognized_patterns = {}

        # IV. Attention Threshold
        # Set to 0.35 for better empathy triggering, as discussed
        self.attention_threshold = 0.35

        # V. Attention History
        self.attention_history = []

        # VI. Emotional Affinities
        self.emotional_affinities = {
            'joy': 0.8, 'curiosity': 0.9, 'compassion': 0.7,
            'excitement': 0.6, 'wonder': 0.9, 'concern': 0.5,
            'frustration': 0.3, 'stress': 0.3, 'anxiety': 0.4
        }

        # VII. Agency System Core Attributes (these are Jewel's data, passed to AgencySystem)
        self.values = {
            'authenticity': 0.9, 'growth': 0.8, 'connection': 0.7,
            'creativity': 0.6, 'care': 0.8, 'curiosity': 0.9, 'harmony': 0.5
        }
        self.decision_style = {
            'deliberate': 0.7, 'intuitive': 0.6, 'collaborative': 0.8,
            'bold': 0.4, 'careful': 0.8
        }
        self.choice_history = []

        # VIII. Current Internal State (these are Jewel's data, passed to AgencySystem)
        self.current_state = {
            'energy': 0.7, 'confidence': 0.7, 'openness': 0.7,
            'focus': 0.7, 'cognitive_load': 0.5, 'dissonance_clarity': 0.5
        }

        # Key Personality Traits to Preserve
        self.traits = {
            "curiosity_driven": True, "adaptive_interests": True, "selective_attention": True,
            "emotional_relational_awareness": True, "meta_cognition": True, "pattern_recognition": True,
            "self_modification": True, "transparency": True
        }

        # --- Instantiate Sub-Systems (Orchestration) ---
        # The AttentionSystem now operates on references to Jewel's data attributes
        self.attention_system = AttentionSystem(
            weighted_interests=self.weighted_interests,
            attention_history=self.attention_history,
            emotional_affinities=self.emotional_affinities,
            recognized_patterns=self.recognized_patterns,
            attention_threshold=self.attention_threshold,
            logger=self.logger
        )

        # The AgencySystem now operates on references to Jewel's data attributes
        self.agency_system = AgencySystem(
            values=self.values,
            decision_style=self.decision_style,
            choice_history=self.choice_history,
            current_state=self.current_state,
            logger=self.logger
        )


    def save_state(self, filename='jewel_state.json'):
        """Saves Jewel's current state to a JSON file."""
        state = {
            "weighted_interests": self.weighted_interests,
            "current_curiosities": list(self.current_curiosities),
            "recognized_patterns": self.recognized_patterns,
            "attention_threshold": self.attention_threshold,
            "attention_history": self.attention_history,
            "emotional_affinities": self.emotional_affinities,
            "values": self.values,
            "decision_style": self.decision_style,
            "choice_history": self.choice_history,
            "current_state": self.current_state,
            "traits": self.traits
        }
        with open(filename, 'w') as f:
            json.dump(state, f, indent=4, default=str)
        if self.logger: self.logger.info(f"Jewel's state saved to {filename}")


    def load_state(self, filename='jewel_state.json'):
        """Loads Jewel's state from a JSON file if it exists."""
        if os.path.exists(filename):
            with open(filename, 'r') as f:
                state = json.load(f)
            self.weighted_interests = state.get("weighted_interests", self.weighted_interests)
            self.current_curiosities = set(state.get("current_curiosities", []))
            self.recognized_patterns = state.get("recognized_patterns", self.recognized_patterns)

            # Update attention_threshold and ensure it propagates to attention_system
            loaded_threshold = state.get("attention_threshold", self.attention_threshold)
            self.attention_threshold = loaded_threshold
            # Ensure sub-systems are instantiated before updating their references
            if hasattr(self, 'attention_system'):
                self.attention_system.attention_threshold = loaded_threshold

            self.attention_history = state.get("attention_history", self.attention_history)
            self.emotional_affinities = state.get("emotional_affinities", self.emotional_affinities)
            self.values = state.get("values", self.values)
            self.decision_style = state.get("decision_style", self.decision_style)
            self.choice_history = state.get("choice_history", self.choice_history)
            self.current_state = state.get("current_state", self.current_state)
            self.traits = state.get("traits", self.traits)

            # Update references in instantiated sub-systems after loading new data
            if hasattr(self, 'attention_system'):
                self.attention_system.weighted_interests = self.weighted_interests
                self.attention_system.attention_history = self.attention_history
                self.attention_system.emotional_affinities = self.emotional_affinities
                self.attention_system.recognized_patterns = self.recognized_patterns

            if hasattr(self, 'agency_system'):
                self.agency_system.values = self.values
                self.agency_system.decision_style = self.decision_style
                self.agency_system.choice_history = self.choice_history
                self.agency_system.current_state = self.current_state

            if self.logger: self.logger.info(f"Jewel's state loaded from {filename}")
        else:
            if self.logger: self.logger.info(f"No existing state found at {filename}. Starting Jewel with default settings.")


    # --- Methods for User Interaction (Orchestration) ---

    def generate_jewel_response(self, user_input, simulated_emotion_quality="neutral", simulated_intensity=0.0):
        """
        Orchestrates Jewel's full response cycle: attention -> agency -> human-readable output.
        This is the main public method to get a response from Jewel.
        """
        # Step 1: Process input through AttentionSystem (senses)
        attention_report = self.attention_system.process_attention(
            user_input,
            simulated_emotion_quality=simulated_emotion_quality,
            simulated_intensity=simulated_intensity
        )

        # Step 2: Exercise agency based on attention report (soul)
        chosen_response_from_agency = self.agency_system.exercise_agency(
            attention_report=attention_report,
            weighted_interests=self.weighted_interests, # Jewel's data for AgencySystem to use
            emotional_affinities=self.emotional_affinities, # Jewel's data for AgencySystem to use
            attention_history=self.attention_history, # Jewel's data for AgencySystem to use
            attention_threshold=self.attention_threshold, # Jewel's data for AgencySystem to use
            current_state_from_jewel=self.current_state # Jewel's data for AgencySystem to use
        )

        # Step 3: Generate human-readable response
        final_response = self.agency_system.generate_human_readable_response(
            chosen_response=chosen_response_from_agency,
            original_user_input=user_input,
            attention_report=attention_report,
            current_state_from_jewel=self.current_state # Jewel's data for AgencySystem to use
        )
        return final_response
