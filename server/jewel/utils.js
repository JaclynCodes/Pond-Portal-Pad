// Port of Jewel's utils.py to JavaScript for the pond chat system

export function extractKeywords(content) {
  if (typeof content !== 'string') return [];
  
  const words = content.toLowerCase().match(/\b\w+\b/g) || [];
  const stopWords = new Set([
    "the", "a", "an", "is", "it", "to", "and", "or", "in", "of", "for", 
    "with", "as", "at", "on", "what", "how", "why", "i", "me", "my", "you", "your"
  ]);
  
  const keywords = words.filter(word => word.length > 2 && !stopWords.has(word));
  return [...new Set(keywords)];
}

export function extractConcepts(content) {
  if (typeof content !== 'string') return [];
  
  const contentLower = content.toLowerCase();
  const concepts = [];
  
  if (contentLower.includes('ai') || contentLower.includes('artificial intelligence') || 
      contentLower.includes('bot') || contentLower.includes('model')) {
    concepts.push('ai_tech');
  }
  
  if (contentLower.includes('human') || contentLower.includes('person') || 
      contentLower.includes('relationship') || contentLower.includes('empathy')) {
    concepts.push('human_relational');
  }
  
  if (contentLower.includes('feel') || contentLower.includes('emotion') || 
      contentLower.includes('sad') || contentLower.includes('happy')) {
    concepts.push('emotional');
  }
  
  if (contentLower.includes('create') || contentLower.includes('idea') || 
      contentLower.includes('design') || contentLower.includes('art')) {
    concepts.push('creativity');
  }
  
  if (contentLower.includes('learn') || contentLower.includes('understand') || 
      contentLower.includes('knowledge') || contentLower.includes('growth')) {
    concepts.push('learning_growth');
  }
  
  if (contentLower.includes('task') || contentLower.includes('todo') || 
      contentLower.includes('work') || contentLower.includes('goal')) {
    concepts.push('productivity');
  }
  
  if (contentLower.includes('file') || contentLower.includes('document') || 
      contentLower.includes('upload') || contentLower.includes('archive')) {
    concepts.push('data_management');
  }
  
  if (contentLower.includes('pond') || contentLower.includes('garden') || 
      contentLower.includes('ecosystem') || contentLower.includes('joule')) {
    concepts.push('pond_metaphor');
  }
  
  return [...new Set(concepts)];
}

export function assessNovelty(content, attentionHistory) {
  if (typeof content !== 'string') return 0;
  if (!attentionHistory || attentionHistory.length === 0) return 1;
  
  const inputKeywords = new Set(extractKeywords(content));
  if (inputKeywords.size === 0) return 0.5;
  
  const recentContents = attentionHistory.slice(-5).map(h => h.original_input_content || '');
  let totalOverlapScore = 0;
  let numComparisons = 0;
  
  for (const recentContent of recentContents) {
    const recentKeywords = new Set(extractKeywords(recentContent));
    if (recentKeywords.size > 0) {
      const intersection = new Set([...inputKeywords].filter(x => recentKeywords.has(x)));
      const union = new Set([...inputKeywords, ...recentKeywords]);
      
      if (union.size > 0) {
        const overlap = intersection.size / union.size;
        totalOverlapScore += overlap;
        numComparisons++;
      }
    }
  }
  
  if (numComparisons === 0) return 1;
  
  const avgOverlap = totalOverlapScore / numComparisons;
  const noveltyScore = 1 - (avgOverlap * 0.7);
  return Math.max(0, Math.min(1, noveltyScore));
}