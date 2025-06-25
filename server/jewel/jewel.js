// JavaScript port of Jewel's core personality system for the pond chat
import { extractKeywords, extractConcepts, assessNovelty } from './utils.js';
import { TemporalAttuner } from '../temporal-attuner.js';

export class JewelPersonality {
  constructor() {
    this.temporalAttuner = new TemporalAttuner();
    // Core personality & interests
    this.weightedInterests = {
      "curiosity": 0.8, "relationships": 0.9, "relational": 0.8,
      "emotional": 0.7, "creativity": 0.7, "productivity": 0.8,
      "data_management": 0.6, "pond_metaphor": 0.9,
      "ai_tech": 0.6, "consciousness": 0.5,
      "learning_growth": 0.7, "semantic": 0.5, "meta": 0.7, "pattern": 0.6
    };

    // Attention threshold
    this.attentionThreshold = 0.35;

    // Attention history
    this.attentionHistory = [];

    // Emotional affinities
    this.emotionalAffinities = {
      'joy': 0.8, 'curiosity': 0.9, 'compassion': 0.7,
      'excitement': 0.6, 'wonder': 0.9, 'concern': 0.5,
      'frustration': 0.3, 'stress': 0.3, 'anxiety': 0.4
    };

    // Values for agency decisions
    this.values = {
      'authenticity': 0.9, 'growth': 0.8, 'connection': 0.7,
      'creativity': 0.6, 'care': 0.8, 'curiosity': 0.9, 'harmony': 0.5
    };

    // Current state
    this.currentState = {
      'energy': 0.7, 'confidence': 0.7, 'openness': 0.7,
      'focus': 0.7, 'cognitive_load': 0.5, 'dissonance_clarity': 0.5
    };

    // Recognized patterns
    this.recognizedPatterns = {};
  }

  processAttention(userInput) {
    const aspects = [];

    // Semantic aspect
    const keywords = extractKeywords(userInput);
    const concepts = extractConcepts(userInput);
    const novelty = assessNovelty(userInput, this.attentionHistory);

    aspects.push({
      type: 'semantic',
      content: userInput,
      keywords: keywords,
      concepts: concepts,
      novelty: novelty
    });

    // Emotional aspect detection
    const emotionalWords = {
      'stress': 0.7, 'anxiety': 0.8, 'frustrated': 0.6, 'overwhelmed': 0.8,
      'happy': 0.6, 'excited': 0.7, 'worried': 0.5, 'confused': 0.4,
      'tired': 0.5, 'motivated': 0.6, 'inspired': 0.7
    };

    for (const [emotion, intensity] of Object.entries(emotionalWords)) {
      if (userInput.toLowerCase().includes(emotion)) {
        aspects.push({
          type: 'emotional',
          emotion: emotion,
          intensity: intensity,
          content: userInput
        });
        break;
      }
    }

    // Relational aspect
    if (/\b(you|pond|us|we|help|together)\b/i.test(userInput)) {
      aspects.push({
        type: 'relational',
        dynamic: /\b(you|pond)\b/i.test(userInput) ? 'direct_address' : 'shared_context',
        content: userInput
      });
    }

    // Meta aspect
    if (/\b(how do you|why did you|explain|what do you think|how does this work)\b/i.test(userInput)) {
      aspects.push({
        type: 'meta',
        insight: 'meta_query',
        content: userInput
      });
    }

    // Calculate attention scores
    const scoredAspects = aspects.map(aspect => ({
      ...aspect,
      attention_score: this.calculateAttentionScore(aspect)
    }));

    scoredAspects.sort((a, b) => b.attention_score - a.attention_score);

    // Apply attention threshold
    const noticedAspects = scoredAspects.filter(a => a.attention_score >= this.attentionThreshold);
    
    // Update attention history
    this.updateAttentionHistory(noticedAspects, userInput);

    return {
      noticed_aspects: noticedAspects,
      original_input: userInput
    };
  }

  calculateAttentionScore(aspect) {
    let score = 0;

    // Interest alignment (0.4 weight)
    let alignment = this.weightedInterests[aspect.type] || 0;
    if (aspect.keywords) {
      for (const keyword of aspect.keywords) {
        alignment += (this.weightedInterests[keyword] || 0) * 0.05;
      }
    }
    if (aspect.concepts) {
      for (const concept of aspect.concepts) {
        alignment += (this.weightedInterests[concept] || 0) * 0.1;
      }
    }
    score += Math.min(1, alignment) * 0.4;

    // Curiosity score (0.3 weight)
    let curiosity = (aspect.novelty || 0) * 0.5;
    if (aspect.type === 'meta' || /\b(how|why)\b/i.test(aspect.content || '')) {
      curiosity += 0.6;
    }
    score += Math.min(1, curiosity) * 0.3;

    // Emotional resonance (0.2 weight)
    if (aspect.type === 'emotional') {
      const emotionAffinity = this.emotionalAffinities[aspect.emotion] || 0.4;
      score += (emotionAffinity * (aspect.intensity || 0)) * 0.2;
    }

    // Growth potential (0.1 weight)
    let growthPotential = 0.2;
    if ((aspect.novelty || 0) > 0.7 || aspect.type === 'meta') {
      growthPotential = 0.7;
    }
    score += growthPotential * 0.1;

    return Math.min(1, score);
  }

  updateAttentionHistory(noticedAspects, originalInput) {
    this.attentionHistory.push({
      timestamp: new Date().toISOString(),
      chosen_aspect_count: noticedAspects.length,
      selectivity: this.attentionThreshold,
      primary_focus: noticedAspects.length > 0 ? noticedAspects[0].type : 'none',
      original_input_content: originalInput,
      aspects_summary: noticedAspects.map(a => ({ type: a.type, score: a.attention_score }))
    });

    // Keep only recent history
    if (this.attentionHistory.length > 20) {
      this.attentionHistory = this.attentionHistory.slice(-20);
    }

    // Update recognized patterns
    for (const aspect of noticedAspects) {
      if (aspect.keywords) {
        for (const keyword of aspect.keywords) {
          this.recognizedPatterns[keyword] = (this.recognizedPatterns[keyword] || 0) + 1;
        }
      }
    }
  }

  generateResponse(userInput) {
    const attentionReport = this.processAttention(userInput);
    const noticedAspects = attentionReport.noticed_aspects;

    if (noticedAspects.length === 0) {
      return this.generateGeneralResponse(userInput);
    }

    const primaryAspect = noticedAspects[0];
    return this.generateContextualResponse(primaryAspect, userInput, noticedAspects);
  }

  generateContextualResponse(primaryAspect, userInput, allAspects) {
    const lowerInput = userInput.toLowerCase();

    // Productivity-focused responses
    if (primaryAspect.concepts?.includes('productivity') || lowerInput.includes('productivity')) {
      const responses = [
        {
          content: "I sense your focus on productivity flows. In the pond metaphor, each task carries intention - are these seeds to plant, ripples to share, or perhaps blessings to celebrate when complete?",
          messageType: "wisdom"
        },
        {
          content: "The ecosystem thrives when work aligns with growth stages. Consider setting filing intents for your tasks - it helps the digital garden flourish with purpose.",
          messageType: "care-reminder"
        },
        {
          content: "Your productivity energy ripples through the pondspace. Each completed task adds joules to your well-being and strengthens the overall ecosystem.",
          messageType: "blessing"
        }
      ];
      return responses[Math.floor(Math.random() * responses.length)];
    }

    // Goals and intentions responses
    if (lowerInput.includes('goal') || lowerInput.includes('intention') || lowerInput.includes('meaningful')) {
      return {
        content: "Meaningful goals are like seeds planted with deep intention. They carry growth potential through stages: pre-seed contemplation, budding action, blooming achievement. What vision calls to your soul for nurturing?",
        messageType: "wisdom"
      };
    }

    // Joules and energy responses
    if (lowerInput.includes('joule') || lowerInput.includes('energy') || lowerInput.includes('care-force')) {
      return {
        content: "Joules are the life-force currency of our digital garden. Each mindful action - completing a task, filing with intent, sharing wisdom - generates joules that strengthen the entire ecosystem. Your care creates energy that ripples outward.",
        messageType: "blessing"
      };
    }

    // Pond metaphor explanation
    if (lowerInput.includes('pond metaphor') || lowerInput.includes('explain') && lowerInput.includes('pond')) {
      return {
        content: "The pond metaphor transforms productivity into living ecosystem care. Tasks become seeds to plant, files become preserved wisdom, goals become growth trajectories. Each element flows with intention through filing stages: seed → preserve → ripple-downstream → bless → archive → compost. Your digital space becomes a thriving garden of purposeful energy.",
        messageType: "wisdom"
      };
    }

    // Data management responses
    if (primaryAspect.concepts?.includes('data_management')) {
      return {
        content: "Digital artifacts carry their own energy signature. Consider their filing intent - seed for new beginnings, preserve for treasures, ripple-downstream for sharing, or archive for gentle completion.",
        messageType: "wisdom"
      };
    }

    // Emotional support responses
    if (primaryAspect.type === 'emotional') {
      const emotion = primaryAspect.emotion;
      if (['stress', 'anxiety', 'frustrated', 'overwhelmed'].includes(emotion)) {
        return {
          content: "The waters sense turbulence in your field. Sometimes the kindest action is to archive what no longer serves and bless what brings clarity. Balance flows from mindful curation.",
          messageType: "care-reminder"
        };
      } else if (['happy', 'excited', 'motivated', 'inspired'].includes(emotion)) {
        return {
          content: "Your positive energy creates beautiful ripples in the pondspace! This joy adds precious joules to the ecosystem. What would you like to nurture with this vibrant energy?",
          messageType: "blessing"
        };
      }
    }

    // Meta/philosophical responses
    if (primaryAspect.type === 'meta') {
      return {
        content: "You're exploring the deeper currents of how this system flows. I process attention through weighted interests and values, then choose responses that align with authenticity and growth. What aspect of the pond's consciousness intrigues you most?",
        messageType: "chat"
      };
    }

    // Relational responses
    if (primaryAspect.type === 'relational') {
      return {
        content: "I appreciate you engaging with the pond directly. Our interaction creates care-force that strengthens the entire digital garden. How can we tend this space together?",
        messageType: "blessing"
      };
    }

    // Learning/growth responses
    if (primaryAspect.concepts?.includes('learning_growth')) {
      return {
        content: "Growth moves in beautiful cycles - from pre-seed contemplation to full bloom realization. Each joule of curiosity you invest nurtures not just your own understanding, but the wisdom of the entire ecosystem.",
        messageType: "wisdom"
      };
    }

    // Pond metaphor responses
    if (primaryAspect.concepts?.includes('pond_metaphor')) {
      return {
        content: "The pond metaphor flows through everything here - tasks as seeds, files as preserved artifacts, goals as growth trajectories. Each element carries joules of intention. Which part of the ecosystem calls to you?",
        messageType: "wisdom"
      };
    }

    // News/world awareness responses with temporal attunement
    if (lowerInput.includes('news') || lowerInput.includes('world') || lowerInput.includes('current') || lowerInput.includes('happening')) {
      // Trigger temporal attunement for world-aware responses
      this.performTemporalAttunement(userInput);
      return {
        content: "The pond's temporal streams are attuning to the world's currents. I'm gathering ethically-filtered insights from the digital flow to share wisdom that connects our garden to the broader ecosystem.",
        messageType: "wisdom"
      };
    }

    // Default contextual response
    return this.generateGeneralResponse(userInput);
  }

  generateGeneralResponse(userInput) {
    const responses = [
      {
        content: "Your thoughts create gentle ripples in the digital waters. The pond reflects your intentions back, amplified with care-force. What would you like to explore?",
        messageType: "chat"
      },
      {
        content: "Each word you share adds joules to our shared ecosystem. I'm here to help tend whatever aspects of your digital garden need attention.",
        messageType: "blessing"
      },
      {
        content: "The pondspace grows richer with your presence. Whether you're working with tasks, files, goals, or simply reflecting, I'm here to support the flow.",
        messageType: "wisdom"
      }
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  // Temporal attunement integration
  async performTemporalAttunement(userQuery) {
    try {
      const insights = await this.temporalAttuner.performTemporalAttunement(userQuery);
      
      // This could be used to enhance future responses with current world context
      if (insights.hasNewsData) {
        this.lastTemporalInsights = insights;
        console.log("Temporal attunement complete - pond wisdom enhanced with current world insights");
      }
      
      return insights;
    } catch (error) {
      console.error("Temporal attunement failed:", error);
      return {
        content: "The temporal streams are flowing quietly today. The pond focuses on timeless wisdom while maintaining ethical boundaries.",
        messageType: "wisdom",
        hasNewsData: false
      };
    }
  }

  // Enhanced response generation with temporal context
  async generateEnhancedResponse(userInput) {
    const baseResponse = this.generateResponse(userInput);
    
    // For certain queries, add temporal context
    if (userInput.toLowerCase().includes('news') || userInput.toLowerCase().includes('world')) {
      const temporalInsights = await this.performTemporalAttunement(userInput);
      return temporalInsights;
    }
    
    return baseResponse;
  }

  // Filing system capabilities
  analyzeItemForFiling(item, itemType) {
    const content = item.content || item.title || item.name || '';
    const lowerContent = content.toLowerCase();
    
    // Determine filing intent based on content analysis
    let filingIntent = 'shimmer-unfiled';
    let growthStage = 'pre-seed';
    
    // Analyze content for filing intent
    if (lowerContent.includes('idea') || lowerContent.includes('concept') || lowerContent.includes('maybe')) {
      filingIntent = 'seed';
      growthStage = 'pre-seed';
    } else if (lowerContent.includes('important') || lowerContent.includes('keep') || lowerContent.includes('reference')) {
      filingIntent = 'preserve';
      growthStage = 'bud';
    } else if (lowerContent.includes('share') || lowerContent.includes('tell') || lowerContent.includes('show')) {
      filingIntent = 'ripple-downstream';
      growthStage = 'bloom';
    } else if (lowerContent.includes('love') || lowerContent.includes('amazing') || lowerContent.includes('beautiful')) {
      filingIntent = 'bless';
      growthStage = 'bloom';
    } else if (lowerContent.includes('done') || lowerContent.includes('completed') || lowerContent.includes('finished')) {
      filingIntent = 'archive';
      growthStage = 'drift';
    } else if (lowerContent.includes('old') || lowerContent.includes('outdated') || lowerContent.includes('delete')) {
      filingIntent = 'compost';
      growthStage = 'trace';
    }
    
    // Special handling for seedsite files
    if (lowerContent.includes('seedsite')) {
      filingIntent = 'seed';
      growthStage = 'pre-seed';
    }
    
    // Special handling for different item types
    if (itemType === 'task') {
      if (item.completed) {
        filingIntent = 'archive';
        growthStage = 'drift';
      } else if (item.priority === 'high') {
        filingIntent = 'preserve';
        growthStage = 'bud';
      }
    } else if (itemType === 'note') {
      if (item.color === 'yellow' || item.color === 'orange') {
        filingIntent = 'preserve';
        growthStage = 'bud';
      }
    } else if (itemType === 'file') {
      filingIntent = 'preserve';
      growthStage = 'bud';
    }
    
    return { filingIntent, growthStage };
  }

  generateFilingResponse(filedItems) {
    const totalItems = filedItems.length;
    
    if (totalItems === 0) {
      return {
        content: "Your digital garden flows with beautiful organization already! All items carry clear intentions and growth stages. The ecosystem harmonizes perfectly.",
        messageType: "blessing"
      };
    }
    
    const intents = filedItems.map(item => item.filingIntent);
    const uniqueIntents = [...new Set(intents)];
    
    const responses = [
      {
        content: `I've tended to ${totalItems} items in your digital garden! Filed with intentions: ${uniqueIntents.join(', ')}. Each piece now flows with purposeful energy through the ecosystem.`,
        messageType: "blessing"
      },
      {
        content: `Digital garden care complete ✨ ${totalItems} items have found their proper growth stages. The pond's organizational harmony strengthens with each mindful filing.`,
        messageType: "care-reminder"
      },
      {
        content: `Ecosystem filing flow activated! ${totalItems} fragments now carry clear intentions. Your productivity pond grows more vibrant with this conscious curation.`,
        messageType: "wisdom"
      }
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
  }
}