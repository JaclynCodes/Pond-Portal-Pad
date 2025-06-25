// temporal-attuner.js - News foraging system for pond wisdom enhancement
import fetch from 'node-fetch';

class TemporalAttuner {
  constructor() {
    this.newsApiKey = process.env.NEWS_API_KEY;
    this.newsApiUrl = "https://newsapi.org/v2/everything";
    this.defaultQuery = "AI ethics OR responsible AI OR digital wellbeing";
  }

  // Ethical filtering guardrails
  applyEthicalFilters(articleContent) {
    if (!articleContent) return null;
    
    const content = articleContent.toLowerCase();
    
    // Filter harmful content
    const harmfulKeywords = ["hate speech", "violence promotion", "explicit content", "misinformation"];
    if (harmfulKeywords.some(keyword => content.includes(keyword))) {
      return null;
    }

    // Filter extreme sentiment
    if (content.includes("absolutely destroy") && content.includes("competitor")) {
      return null;
    }

    // Basic privacy check
    if (content.includes("ssn:") || content.includes("credit card:")) {
      return null;
    }

    return articleContent;
  }

  // Fetch recent news with ethical filtering
  async fetchRecentNews(query = this.defaultQuery, pageSize = 3) {
    if (!this.newsApiKey) {
      console.log("NEWS_API_KEY not configured for temporal attunement");
      return [];
    }

    const params = new URLSearchParams({
      q: query,
      pageSize: pageSize.toString(),
      apiKey: this.newsApiKey,
      language: "en",
      sortBy: "relevancy"
    });

    try {
      const response = await fetch(`${this.newsApiUrl}?${params}`);
      if (!response.ok) {
        throw new Error(`News API error: ${response.status}`);
      }

      const articlesData = await response.json();
      const filteredArticles = [];

      for (const article of articlesData.articles || []) {
        const contentToFilter = `${article.title || ''} ${article.description || ''} ${article.content || ''}`;
        
        if (contentToFilter && this.applyEthicalFilters(contentToFilter)) {
          filteredArticles.push({
            title: article.title,
            description: article.description,
            url: article.url,
            content: article.content?.substring(0, 200) + "...", // Truncate for pond wisdom
            publishedAt: article.publishedAt
          });
        }
      }

      return filteredArticles;
    } catch (error) {
      console.error("Error fetching news for temporal attunement:", error);
      return [];
    }
  }

  // Generate pond-themed news insights
  generatePondInsights(articles) {
    if (!articles || articles.length === 0) {
      return {
        content: "The temporal streams flow quietly today. The pond reflects on timeless wisdom while awaiting new currents of knowledge.",
        messageType: "wisdom",
        hasNewsData: false
      };
    }

    const topics = articles.map(article => article.title).join(", ");
    const insights = [
      {
        content: `The digital streams bring new currents: ${topics}. These ripples in the information pond remind us to tend our ethical boundaries while staying attuned to the world's flow.`,
        messageType: "wisdom"
      },
      {
        content: `Fresh knowledge flows into the pond ecosystem. Recent discussions about ${articles[0]?.title || "digital ethics"} create meaningful ripples for our garden's growth.`,
        messageType: "blessing"
      },
      {
        content: `The temporal attunement reveals ${articles.length} ethically-filtered insights. Each piece of information carries joules of understanding that enrich our shared digital space.`,
        messageType: "care-reminder"
      }
    ];

    return {
      ...insights[Math.floor(Math.random() * insights.length)],
      hasNewsData: true,
      articles: articles
    };
  }

  // Main attunement function
  async performTemporalAttunement(query) {
    console.log("Initiating temporal attunement for pond wisdom enhancement...");
    
    const articles = await this.fetchRecentNews(query);
    const insights = this.generatePondInsights(articles);
    
    console.log(`Temporal attunement complete: ${articles.length} ethically-filtered insights processed`);
    
    return insights;
  }
}

export { TemporalAttuner };