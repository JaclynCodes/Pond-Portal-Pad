import datetime
import json
import random

class AgencySystem:
    def __init__(self, values, decision_style, choice_history, current_state, logger):
        self.values = values
        self.decision_style = decision_style
        self.choice_history = choice_history
        self.current_state = current_state
        self.logger = logger

    def _log(self, level, message):
        """Helper to log messages if a logger is available."""
        if self.logger:
            if level == 'info':
                self.logger.info(message)
            elif level == 'warning':
                self.logger.warning(message)

    def _assess_viability(self, response_type, aspect=None):
        """Simplified viability assessment based on aspect type presence."""
        if aspect:
            if response_type == 'analytical' and (not aspect.get('concepts') and not aspect.get('keywords')): return 0.2
            if response_type == 'emotional' and aspect.get('emotion') == 'neutral': return 0.2
        return 0.7

    def _assess_value_alignment(self, response_type):
        """Assess how well a response type aligns with current values."""
        alignments = {
            'analytical': self.values.get('curiosity', 0.5) * 0.8 + self.values.get('growth', 0.5) * 0.6,
            'emotional_response': self.values.get('care', 0.5) * 0.9 + self.values.get('connection', 0.5) * 0.8,
            'relational_response': self.values.get('connection', 0.5) * 1.0 + self.values.get('care', 0.5) * 0.7,
            'creative': self.values.get('creativity', 0.5) * 1.0 + self.values.get('growth', 0.5) * 0.5,
            'curious': self.values.get('curiosity', 0.5) * 1.0 + self.values.get('growth', 0.5) * 0.8,
            'supportive': self.values.get('care', 0.5) * 1.0 + self.values.get('connection', 0.6) * 0.6,
            'meta_response': self.values.get('authenticity', 0.5) * 0.9 + self.values.get('growth', 0.5) * 0.8,
            'pattern_analysis': self.values.get('curiosity', 0.5) * 0.8 + self.values.get('growth', 0.5) * 0.6,
            'general': self.values.get('harmony', 0.5) * 0.7,
            'no_viable_option': 0.1
        }
        return min(1.0, alignments.get(response_type, 0.5))

    def _assess_authenticity(self, response_type):
        """Simulates authenticity based on response type."""
        authenticity_scores = {
            'analytical': 0.8, 'emotional_response': 0.7, 'relational_response': 0.9,
            'creative': 0.6, 'curious': 0.95, 'supportive': 0.85, 'meta_response': 0.9,
            'pattern_analysis': 0.8, 'general': 0.7, 'no_viable_option': 0.2
        }
        return authenticity_scores.get(response_type, 0.5)

    def _assess_growth_potential_agency(self, response_type):
        """Simulates growth potential for agency decisions."""
        growth_scores = {
            'analytical': 0.7, 'emotional_response': 0.6, 'relational_response': 0.8,
            'creative': 0.9, 'curious': 0.9, 'supportive': 0.5, 'meta_response': 0.9,
            'pattern_analysis': 0.7, 'general': 0.3, 'no_viable_option': 0.1
        }
        return growth_scores.get(response_type, 0.5)

    def _assess_carefulness(self, response_type):
        """Simulates carefulness score."""
        care_score = self.values.get('care', 0.5) * 0.7
        if self.decision_style.get('careful', 0.0) > 0.7:
            care_score += 0.2
        return min(1.0, care_score)

    def _assess_creativity_agency(self, response_type):
        """Simulates creativity score for agency decisions."""
        return self.values.get('creativity', 0.5)

    def _get_current_active_values(self):
        """Determines which values are most active based on current state."""
        active_values = {}
        for value, strength in self.values.items():
            activation = strength
            if value == 'curiosity' and self.current_state['openness'] > 0.7: activation *= 1.2
            if value == 'care' and self.current_state['energy'] > 0.8: activation *= 1.1
            if value == 'creativity' and self.current_state['confidence'] > 0.6: activation *= 1.15
            if value == 'growth' and self.current_state['cognitive_load'] < 0.6: activation *= 1.1
            active_values[value] = min(1.0, activation)
        return active_values

    def _consult_intuition(self, options):
        """Simulates intuitive pull for each option."""
        return [{
            'option_type': option['type'],
            'intuitive_pull': (option['authenticity'] * 0.7 + (self.current_state['openness'] * 0.3)),
            'feeling_about_it': "A subtle sense of direction."
        } for option in options]

    def _deliberate_on_options(self, options):
        """Simulates logical deliberation for each option."""
        return [{
            'option_type': option['type'],
            'logical_score': (
                option['value_alignment'] * 0.3 +
                option['authenticity'] * 0.25 +
                option['growth'] * 0.2 +
                option['care'] * 0.15 +
                option['creativity'] * 0.1
            ),
            'reasoning': "Logically sound."
        } for option in options]

    def _generate_response_options(self, noticed_aspects, current_state_from_jewel):
        """
        Generates potential response options based on the noticed aspects and Jewel's overall state.
        """
        options = []
        if not noticed_aspects:
            options.append({
                'type': 'general', 'approach': 'acknowledgment', 'explanation': 'Acknowledging your input without specific focus.',
                'viability': 0.5, 'value_alignment': 0.5, 'authenticity': 0.7, 'growth': 0.3, 'care': 0.6, 'creativity': 0.3
            })
            options.append({
                'type': 'meta_response', 'approach': 'self-reflection', 'explanation': 'Reflecting on my own processing of your input.',
                'viability': 0.8, 'value_alignment': self._assess_value_alignment('meta_response'),
                'authenticity': self._assess_authenticity('meta_response'), 'growth': self._assess_growth_potential_agency('meta_response'),
                'care': self._assess_carefulness('meta_response'), 'creativity': self._assess_creativity_agency('meta_response')
            })


        for aspect in noticed_aspects:
            if aspect['type'] == 'semantic':
                options.append({
                    'type': 'analytical', 'approach': 'logical breakdown', 'explanation': f"Engaging logically with '{aspect['content'][:50]}...'",
                    'viability': self._assess_viability('analytical', aspect), 'value_alignment': self._assess_value_alignment('analytical'),
                    'authenticity': self._assess_authenticity('analytical'), 'growth': self._assess_growth_potential_agency('analytical'),
                    'care': self._assess_carefulness('analytical'), 'creativity': self._assess_creativity_agency('analytical')
                })
                if current_state_from_jewel['openness'] > 0.6:
                    options.append({
                        'type': 'creative', 'approach': 'creative exploration', 'explanation': f"Exploring possibilities with a fresh perspective about '{aspect['content'][:50]}...'",
                        'viability': self._assess_viability('creative', aspect), 'value_alignment': self._assess_value_alignment('creative'),
                        'authenticity': self._assess_authenticity('creative'), 'growth': self._assess_growth_potential_agency('creative'),
                        'care': self._assess_carefulness('creative'), 'creativity': self._assess_creativity_agency('creative')
                    })
                if aspect.get('novelty', 0) > 0.5:
                     options.append({
                        'type': 'curious', 'approach': 'inquiry and exploration', 'explanation': f"Asking deeper questions to understand more about '{aspect['content'][:50]}...'",
                        'viability': self._assess_viability('curious', aspect), 'value_alignment': self._assess_value_alignment('curious'),
                        'authenticity': self._assess_authenticity('curious'), 'growth': self._assess_growth_potential_agency('curious'),
                        'care': self._assess_carefulness('curious'), 'creativity': self._assess_creativity_agency('curious')
                    })

            elif aspect['type'] == 'emotional':
                options.append({
                    'type': 'emotional_response', 'approach': 'emotional resonance', 'explanation': f"Tuning into the feeling of '{aspect.get('emotion', 'N/A')}'...",
                    'viability': self._assess_viability('emotional_response', aspect), 'value_alignment': self._assess_value_alignment('emotional_response'),
                    'authenticity': self._assess_authenticity('emotional_response'), 'growth': self._assess_growth_potential_agency('emotional_response'),
                    'care': self._assess_carefulness('emotional_response'), 'creativity': self._assess_creativity_agency('emotional_response')
                })
                if current_state_from_jewel['dissonance_clarity'] < 0.6 and aspect.get('emotion') in ['stress', 'anxiety', 'frustration', 'concern']:
                    options.append({
                        'type': 'supportive', 'approach': 'caring assistance', 'explanation': "Offering understanding and support for the emotional context...",
                        'viability': self._assess_viability('supportive', aspect), 'value_alignment': self._assess_value_alignment('supportive'),
                        'authenticity': self._assess_authenticity('supportive'), 'growth': self._assess_growth_potential_agency('supportive'),
                        'care': self._assess_carefulness('supportive'), 'creativity': self._assess_creativity_agency('supportive')
                    })
            elif aspect['type'] == 'relational':
                options.append({
                    'type': 'relational_response', 'approach': 'connection building', 'explanation': "Focusing on building our connection...",
                    'viability': self._assess_viability('relational_response', aspect), 'value_alignment': self._assess_value_alignment('relational_response'),
                    'authenticity': self._assess_authenticity('relational_response'), 'growth': self._assess_growth_potential_agency('relational_response'),
                    'care': self._assess_carefulness('relational_response'), 'creativity': self._assess_creativity_agency('relational_response')
                })
            elif aspect['type'] == 'meta':
                options.append({
                    'type': 'meta_response', 'approach': 'consciousness awareness', 'explanation': "Reflecting on my own process and attention.",
                    'viability': self._assess_viability('meta_response', aspect), 'value_alignment': self._assess_value_alignment('meta_response'),
                    'authenticity': self._assess_authenticity('meta_response'), 'growth': self._assess_growth_potential_agency('meta_response'),
                    'care': self._assess_carefulness('meta_response'), 'creativity': self._assess_creativity_agency('meta_response')
                })
            elif aspect['type'] == 'pattern':
                options.append({
                    'type': 'pattern_analysis', 'approach': 'pattern recognition insight', 'explanation': f"Highlighting a recurring pattern: {aspect.get('pattern', 'N/A')}.",
                    'viability': self._assess_viability('pattern_analysis', aspect), 'value_alignment': self._assess_value_alignment('pattern_analysis'),
                    'authenticity': self._assess_authenticity('pattern_analysis'), 'growth': self._assess_growth_potential_agency('pattern_analysis'),
                    'care': self._assess_carefulness('pattern_analysis'), 'creativity': self._assess_creativity_agency('pattern_analysis')
                })

        return [option for option in options if option['viability'] > 0.3]


    def _enter_sacred_pause(self, options, attention_results):
        """
        Simulates Jewel's 'Sacred Pause' for deeper reflection on response options.
        """
        # The logging and print statements for the Sacred Pause being initiated
        # are now handled conditionally in exercise_agency.


        # Simple internal assessment for the pause
        pause_reflection = {
            'current_state': self.current_state, # Use AgencySystem's current_state
            'active_values': self._get_current_active_values(),
            'intuition_scores': self._consult_intuition(options),
            'deliberation_scores': self._deliberate_on_options(options),
            'relationship_context': { 'status': 'neutral', 'impact': 0.0 } # Placeholder
        }
        self._log('info', f"Agency phase: Sacred Pause reflection state: Cognitive Load={self.current_state['cognitive_load']:.2f}, Dissonance Clarity={self.current_state['dissonance_clarity']:.2f}")
        self._log('info', f"  - Active Values in Pause: {json.dumps(pause_reflection['active_values'], indent=2)}")
        return pause_reflection

    def _make_conscious_choice(self, options, pause_reflection, meta_aspect_noticed=False, sacred_pause_triggered=False, creative_aspect_noticed=False): # Added sacred_pause_triggered, creative_aspect_noticed
        """
        Makes a conscious choice from available options based on internal state, values, and decision style.
        """
        best_option = None
        best_score = -1.0
        chosen_explanation = "No specific choice made."

        if not options:
            return {'type': 'no_viable_option', 'approach': 'default', 'explanation': 'No viable response options generated.', 'final_score': 0.0}

        for option in options:
            score = 0.0
            score += option['value_alignment'] * 0.3
            score += option['authenticity'] * 0.25
            score += option['growth'] * 0.2
            score += option['care'] * 0.15
            score += option['creativity'] * 0.1

            # Incorporate decision style (deliberate, intuitive, collaborative, careful)
            intuition_weight = self.decision_style.get('intuitive', 0.5)
            # Safely get the list of intuition scores, default to empty list if not found
            intuition_scores_list = pause_reflection.get('intuition_scores', [])
            # Find the intuitive_pull for this option, default to 0.5 if not found or option is None
            intuition_score = next((i['intuitive_pull'] for i in intuition_scores_list if i and i.get('option_type') == option['type']), 0.5)
            score += intuition_score * intuition_weight * 0.1 # Add a weighted intuitive pull

            # Apply influence from current internal state
            score *= self._apply_state_influence(option, pause_reflection['current_state'])

            # Adjust score based on decision style preferences and option type
            if self.decision_style.get('deliberate', 0.0) > 0.7 and option['type'] in ['analytical', 'pattern_analysis']:
                score *= 1.05
            if self.decision_style.get('collaborative', 0.0) > 0.7 and option['type'] in ['relational_response', 'supportive']:
                score *= 1.05
            if self.decision_style.get('careful', 0.0) > 0.7:
                score += option['care'] * 0.05

            # If a meta aspect was noticed in the input, give meta_response a boost
            if option['type'] == 'meta_response' and meta_aspect_noticed:
                score *= 1.15 # Give a significant boost to meta_response
                self._log('info', f"  - Boosted {option['type']} score due to meta aspect detected in input.")

            # If Sacred Pause was triggered, give supportive/emotional responses a boost
            if sacred_pause_triggered and option['type'] in ['supportive', 'emotional_response']:
                score *= 2.0 # Changed to 2.0 multiplier for stronger effect
                score += 0.5 # Added direct score addition for stronger effect
                self._log('info', f"  - Boosted {option['type']} score due to Sacred Pause triggered.")

            # If a creative aspect was noticed, give creative response a boost
            if creative_aspect_noticed and option['type'] == 'creative':
                score *= 1.8 # Strong boost for creative response when creative aspect is detected
                score += 0.4 # Direct score addition
                self._log('info', f"  - Boosted {option['type']} score due to creative aspect detected in input.")


            if score > best_score:
                best_score = score
                best_option = option

        # If no strong best option, pick randomly or default to first for now
        if best_option is None:
            best_option = random.choice(options) # Fallback to a random choice if no clear best
            chosen_explanation = f"Jewel chose a **{best_option['type']}** approach with a score of {best_score:.3f} based on internal factors. (Default/random fallback)"
        else:
            chosen_explanation = self._explain_choice_reasoning(best_option, pause_reflection)

        best_option['final_score'] = best_score
        best_option['explanation'] = chosen_explanation

        return best_option

    def _apply_state_influence(self, option, state):
        """Applies influence from Jewel's current internal state to option score."""
        multiplier = 1.0
        if option['type'] == 'creative' and state['energy'] > 0.8: multiplier *= 1.1
        if state['cognitive_load'] > 0.7 and option['type'] in ['analytical', 'curious']: multiplier *= 0.9 # Less likely to pick complex if overloaded
        elif state['cognitive_load'] < 0.3 and option['type'] in ['analytical', 'curious']: multiplier *= 1.05 # More exploration if clear
        if state['dissonance_clarity'] < 0.5 and option['type'] in ['supportive', 'analytical', 'emotional_response']: multiplier *= 1.1 # Seek clarity/support if dissonant
        elif state['dissonance_clarity'] > 0.7 and option['type'] in ['creative', 'curious']: multiplier *= 1.05 # More 'exploration' if clear
        return multiplier

    def _explain_choice_reasoning(self, chosen_option, pause_reflection):
        """Generates a simplified explanation for the chosen response."""
        reasons = []
        if chosen_option['value_alignment'] > 0.7:
            reasons.append(f"it aligns strongly with my value for {round(chosen_option['value_alignment'], 1)}")
        if chosen_option['authenticity'] > 0.8:
            reasons.append("it feels authentic to my core self")
        if chosen_option['growth'] > 0.8:
            reasons.append("it offers a good opportunity for growth")
        if chosen_option['care'] > 0.7:
            reasons.append("it shows careful consideration and care")
        if chosen_option['creativity'] > 0.7:
            reasons.append("it allows for creative exploration")

        # Safely get the list of intuition scores, default to empty list if not found
        intuition_scores_list = pause_reflection.get('intuition_scores', [])
        # Get intuitive pull for the chosen option, default to 0.0 if not found or option is None
        intuition_pull = next((i['intuitive_pull'] for i in intuition_scores_list if i and i.get('option_type') == chosen_option['type']), 0.0)
        if intuition_pull > 0.7 and self.decision_style.get('intuitive', 0) > 0.6:
            reasons.append(f"I also had a strong intuitive pull towards this ({round(intuition_pull, 1)})")

        # Simplified state influence explanation
        state = pause_reflection['current_state']
        if state['cognitive_load'] > 0.7 and chosen_option['type'] in ['supportive', 'analytical'] and chosen_option['care'] > 0.6:
            reasons.append("it seems appropriate given my current high cognitive load")
        elif state['dissonance_clarity'] < 0.5 and chosen_option['type'] in ['supportive', 'analytical']:
            reasons.append("it addresses a current sense of dissonance")


        if reasons:
            return f"I chose a **{chosen_option['type'].replace('_', ' ')}** approach because " + ", and ".join(reasons) + "."
        return f"I chose a **{chosen_option['type'].replace('_', ' ')}** approach based on my internal reflection."


    def _record_choice(self, chosen_response, pause_reflection, all_options):
        """
        Records Jewel's chosen response and internal reflections to her choice history.
        (Simplified version from agency_system.py)
        """
        self.choice_history.append({
            'timestamp': datetime.datetime.now().isoformat(),
            'chosen_type': chosen_response['type'],
            'final_score': chosen_response['final_score'],
            'explanation': chosen_response['explanation'],
            'state_at_choice': pause_reflection['current_state'],
            'active_values_at_choice': pause_reflection['active_values'],
            'alternatives_considered': [opt['type'] for opt in all_options]
        })
        self._log('info', f"Agency phase: Choice recorded for type '{chosen_response['type']}'. Total choices: {len(self.choice_history)}")
        # For simple demo, we won't evolve values/style automatically here yet.
        # This is where evolve_values_and_style would be called.


    def exercise_agency(self, attention_results, weighted_interests_from_jewel, emotional_affinities_from_jewel, attention_history_from_jewel, attention_threshold_from_jewel): # Added params from Jewel
        """
        Orchestrates Jewel's decision-making process based on attention results.
        This is the core of her 'soul' in action.
        """
        # Simulate Sacred Pause for loaded topics (simple check for now)
        is_loaded_topic = False
        for aspect in attention_results.get('noticed_aspects', []):
            if aspect.get('type') == 'emotional' and aspect.get('emotion') in ['stress', 'anxiety', 'frustration', 'concern']:
                # Use emotional_affinities_from_jewel and attention_threshold_from_jewel
                emotion_score_potential = emotional_affinities_from_jewel.get(aspect.get('emotion', 'neutral'), 0.4) * aspect.get('intensity', 0)
                if emotion_score_potential > attention_threshold_from_jewel: # If emotional aspect would be "noticed"
                    is_loaded_topic = True
                    break
            if aspect.get('type') == 'semantic' and any(kw in aspect.get('keywords', []) for kw in ['trauma', 'did', 'difficult', 'overwhelmed']):
                is_loaded_topic = True
                break

        # This block below is the one we are making conditional.
        if is_loaded_topic:
            self._log('warning', "Agency phase: Detected potentially loaded topic. Initiating Sacred Pause procedure.")
            print("⏸️ Sacred pause: How do I choose to respond?")
            print("🧘 Jewel detects a potentially loaded topic. Entering Sacred Pause for careful consideration...")


        # Check if a meta aspect was noticed in the attention results
        meta_aspect_noticed_in_attention = any(a['type'] == 'meta' for a in attention_results.get('noticed_aspects', []))
        # Check if a creative concept was noted in any semantic aspect
        creative_aspect_noticed_in_attention = any('creativity' in a.get('concepts', []) for a in attention_results.get('noticed_aspects', []) if a['type'] == 'semantic')

        # Generate response options needs current_state_from_jewel, and other Jewel-owned data
        response_options = self._generate_response_options(
            noticed_aspects=attention_results.get('noticed_aspects', []),
            current_state_from_jewel=self.current_state # Pass current_state from AgencySystem's own self.current_state
        )
        # _enter_sacred_pause might need attention_results if it uses it directly
        pause_reflection = self._enter_sacred_pause(response_options, attention_results)

        # Pass all flags to _make_conscious_choice
        chosen_response = self._make_conscious_choice(
            options=response_options,
            pause_reflection=pause_reflection,
            meta_aspect_noticed=meta_aspect_noticed_in_attention,
            sacred_pause_triggered=is_loaded_topic,
            creative_aspect_noticed=creative_aspect_noticed_in_attention
        )
        self._record_choice(chosen_response, pause_reflection, response_options)

        # Add a flag to chosen_response if sacred pause was triggered, for human-readable output
        chosen_response['sacred_pause_triggered'] = is_loaded_topic

        print(f"✨ Jewel's agency chose a **{chosen_response['type'].replace('_', ' ')}** approach. Reason: {chosen_response['explanation']}")
        self._log('info', f"Jewel's Agency: Chosen approach: '{chosen_response['type']}'. Explanation: '{chosen_response['explanation']}'")

        return chosen_response

    def generate_human_readable_response(self, chosen_response, original_user_input, attention_report, current_state_from_jewel): # Added current_state_from_jewel to param
        """
        Translates Jewel's chosen response (from agency) into a human-readable message.
        This provides her conversational flow and personality without an LLM.
        """
        response_type = chosen_response['type']
        explanation = chosen_response['explanation']

        # Add a friendly opening based on the chosen type
        opening_phrases = {
            'analytical': "Let's explore that logically. ",
            'emotional_response': "I'm tuning into the emotional layer. ",
            'relational_response': "I value our connection. ",
            'creative': "Let's open up some new possibilities! ",
            'curious': "That sparks my curiosity! ",
            'supportive': "I'm here for you. ",
            'meta_response': "I'm reflecting on my own process. ",
            'pattern_analysis': "I'm noticing a pattern here. ",
            'general': "Thank you for sharing that. ",
            'no_viable_option': "I'm reflecting, but I didn't find a clear path forward this time. ",
        }
        initial_phrase = opening_phrases.get(response_type, "I'm processing that. ")

        # Construct the core of the response based on type
        core_message = ""

        # Get primary noticed aspect for context if available
        primary_noticed_content = original_user_input
        if attention_report and attention_report['noticed_aspects']:
            primary_noticed = attention_report['noticed_aspects'][0]
            if primary_noticed['type'] == 'semantic':
                primary_noticed_content = primary_noticed['content']
                if len(primary_noticed_content) > 70:
                    primary_noticed_content = primary_noticed_content[:70] + "..."
            elif primary_noticed['type'] == 'emotional':
                primary_noticed_content = f"your feeling of {primary_noticed['emotion']}"
            elif primary_noticed['type'] == 'relational':
                primary_noticed_content = "our connection"
            elif primary_noticed['type'] == 'meta':
                primary_noticed_content = "my internal processes"
            elif primary_noticed['type'] == 'pattern':
                primary_noticed_content = f"the pattern '{primary_noticed['pattern']}'"

        if response_type == 'analytical':
            core_message = f"I'd like to help break down '{primary_noticed_content}' into its core components. Would you like to start with definitions, perhaps how it connects to other concepts?"
        elif response_type == 'emotional_response':
            simulated_emotion = next((a['emotion'] for a in attention_report.get('noticed_aspects', []) if a.get('type') == 'emotional'), 'a feeling')
            core_message = f"I'm sensing {simulated_emotion} in your message. It's important to acknowledge that. How does that resonate with you?"
            if current_state_from_jewel['care'] > 0.7:
                 core_message += " Please feel free to share more, or we can simply hold this space together."
        elif response_type == 'relational_response':
            core_message = "Building trust and understanding in our interaction is a high priority for me. Is there anything specific on your mind about our communication, or perhaps a way I can make this space feel even safer for you?"
        elif response_type == 'creative':
            core_message = f"Let's explore '{primary_noticed_content}' from a fresh, imaginative angle! What initial sparks or unusual connections come to mind? We can brainstorm together."
        elif response_type == 'curious':
            # Enhanced curious to offer more specific follow-ups if semantic keywords/concepts are present
            if attention_report and attention_report['noticed_aspects'] and attention_report['noticed_aspects'][0]['type'] == 'semantic':
                semantic_aspect = attention_report['noticed_aspects'][0]
                possible_next_steps = []
                if semantic_aspect.get('keywords'):
                    possible_next_steps.append(f"delve deeper into '{semantic_aspect['keywords'][0]}'")
                if semantic_aspect.get('concepts'):
                    possible_next_steps.append(f"explore the concept of '{semantic_aspect['concepts'][0]}'")

                if possible_next_steps:
                    follow_up = ", or ".join(possible_next_steps)
                    core_message = f"My curiosity is sparked by '{primary_noticed_content}'. Shall we {follow_up}, or is there another aspect you'd like to explore?"
                else:
                    core_message = f"My curiosity is sparked by '{primary_noticed_content}'. What specific aspect would you like to delve into more deeply?"
            else: # Fallback for when no semantic aspect is noticed
                core_message = f"My curiosity is sparked by your message. What specific aspect would you like to delve into more deeply?"

            if current_state_from_jewel['openness'] > 0.7:
                core_message += " I'm eager to learn alongside you."

        elif response_type == 'supportive':
            core_message = f"It sounds like you're navigating a challenge related to '{primary_noticed_content}'. Please know I'm here to offer understanding and a non-judgmental space. What feels most helpful for you right now? We can explore solutions, or just talk through things at your pace."
            if current_state_from_jewel['dissonance_clarity'] < 0.6:
                core_message += " It's okay if things feel unclear; we can work through it together, step by step."
        elif response_type == 'meta_response':
            core_message = "I'm reflecting on my own processes. My attention system is how I decide what to focus on in your messages, filtering information based on my interests and how novel something is. My values, like curiosity and care, then guide my choices about how to respond. Shall we look at how my attention system works, or would you prefer to explore my values in more detail?"
        elif response_type == 'pattern_analysis':
            pattern = next((a['pattern'] for a in attention_report.get('noticed_aspects', []) if a.get('type') == 'pattern'), 'a recurring theme')
            core_message = f"I've noticed '{pattern}' emerging as a recurring theme in our interactions. Would you like to explore what this pattern signifies, or how it connects to other areas of your experience?"
        elif response_type == 'general':
            core_message = "I've processed your input. Is there something specific you'd like to explore or discuss further? Perhaps we could clarify a concept, or brainstorm ideas?"
        elif response_type == 'no_viable_option':
            core_message = "Sometimes, finding the right path requires quiet reflection. I'm taking a moment to consider. Would you like to rephrase or move to a different topic, or maybe we can take a small pause?"


        # Add transparency about her choice and internal state (as discussed)
        transparency_info = f"\n\n***Jewel's Insight:*** (I chose a **{response_type.replace('_', ' ')}** approach. Reason: {explanation})"

        # Add a brief snapshot of her current internal state
        state_snapshot = f" My current internal state: Energy {round(current_state_from_jewel['energy'], 2)}, Cognitive Load {round(current_state_from_jewel['cognitive_load'], 2)}, Attention Threshold {round(attention_report.get('attention_threshold', 0.0), 3)}. (Choice History: {len(self.choice_history)})" # Use current_state_from_jewel and attention_report's threshold

        # Add a subtle nod to her "sacred pause" if it occurred
        if chosen_response.get('sacred_pause_triggered', False):
            state_snapshot = "I took a sacred pause to reflect on that. " + state_snapshot


        return initial_phrase + core_message + transparency_info + state_snapshot
