import { RequestHandler } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { validateQuery, schemas } from "../middleware/validation";
import express from 'express';
import { z } from 'zod';

const router = express.Router();

// Validation schema for search queries
const searchQuerySchema = z.object({
  q: z.string().min(1).max(500),
});

// DuckDuckGo search endpoint
export const duckDuckGoSearch: RequestHandler = async (req, res) => {
  try {
    const { q } = searchQuerySchema.parse(req.query);
    
    // Use DuckDuckGo Instant Answer API (no API key required)
    const duckDuckGoUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`;
    
    const response = await fetch(duckDuckGoUrl);
    
    if (!response.ok) {
      throw new Error(`DuckDuckGo API responded with status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Transform DuckDuckGo response to our format
    const results = [];
    
    // Add instant answer if available
    if (data.Abstract) {
      results.push({
        id: `ddg_instant_${Date.now()}`,
        title: data.AbstractText || data.Heading || q,
        url: data.AbstractURL || `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
        snippet: data.Abstract,
        source: "duckduckgo",
        timestamp: new Date(),
        metadata: {
          type: "instant_answer",
          privacy: "enhanced",
        },
      });
    }
    
    // Add related topics if available
    if (data.RelatedTopics && data.RelatedTopics.length > 0) {
      data.RelatedTopics.slice(0, 3).forEach((topic: any, index: number) => {
        if (topic.Text && topic.FirstURL) {
          results.push({
            id: `ddg_related_${index}_${Date.now()}`,
            title: topic.Text.split(' - ')[0] || topic.Text,
            url: topic.FirstURL,
            snippet: topic.Text,
            source: "duckduckgo",
            timestamp: new Date(),
            metadata: {
              type: "related_topic",
              privacy: "enhanced",
            },
          });
        }
      });
    }
    
    // If no results from API, provide fallback
    if (results.length === 0) {
      results.push({
        id: `ddg_fallback_${Date.now()}`,
        title: `Search "${q}" on DuckDuckGo`,
        url: `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
        snippet: `Privacy-focused search for "${q}" on DuckDuckGo. Click to open in a new tab.`,
        source: "duckduckgo",
        timestamp: new Date(),
        metadata: {
          fallback: true,
          privacy: "enhanced",
        },
      });
    }
    
    res.json({
      results,
      query: q,
      source: "duckduckgo",
      totalResults: results.length,
    });
    
  } catch (error) {
    console.error('DuckDuckGo search error:', error);
    res.status(500).json({
      error: 'Failed to search DuckDuckGo',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

interface SearchResult {
  title: string;
  url: string;
  description: string;
  favicon?: string;
  domain: string;
}

interface SearchResponse {
  query: string;
  results: SearchResult[];
  suggestions: string[];
  totalResults: number;
  searchTime: number;
}

export const search: RequestHandler[] = [
  validateQuery(schemas.search.query),
  async (req: AuthenticatedRequest, res) => {
    try {
      const { q: query, engine = "google", limit = "10" } = req.query as any;
      const startTime = Date.now();

      // Mock search results (in production, integrate with search APIs)
      const mockResults: SearchResult[] = [
        {
          title: `${query} - Official Website`,
          url: `https://example.com/${query.toLowerCase().replace(/\s+/g, "-")}`,
          description: `Official website and documentation for ${query}. Find comprehensive information, tutorials, and resources.`,
          domain: "example.com",
          favicon: "https://www.google.com/s2/favicons?domain=example.com&sz=32",
        },
        {
          title: `${query} Tutorial - Learn ${query}`,
          url: `https://tutorial.com/${query.toLowerCase()}`,
          description: `Complete tutorial and guide for ${query}. Step-by-step instructions and examples.`,
          domain: "tutorial.com",
          favicon: "https://www.google.com/s2/favicons?domain=tutorial.com&sz=32",
        },
        {
          title: `${query} on Wikipedia`,
          url: `https://en.wikipedia.org/wiki/${query.replace(/\s+/g, "_")}`,
          description: `Wikipedia article about ${query}. Comprehensive encyclopedia entry with references.`,
          domain: "wikipedia.org",
          favicon: "https://www.google.com/s2/favicons?domain=wikipedia.org&sz=32",
        },
        {
          title: `${query} News and Updates`,
          url: `https://news.example.com/${query.toLowerCase()}`,
          description: `Latest news and updates about ${query}. Stay informed with recent developments.`,
          domain: "news.example.com",
          favicon: "https://www.google.com/s2/favicons?domain=news.example.com&sz=32",
        },
        {
          title: `${query} Community Forum`,
          url: `https://forum.example.com/${query.toLowerCase()}`,
          description: `Community discussions and Q&A about ${query}. Get help from experts and enthusiasts.`,
          domain: "forum.example.com",
          favicon: "https://www.google.com/s2/favicons?domain=forum.example.com&sz=32",
        },
      ];

      // Generate search suggestions
      const suggestions = [
        `${query} tutorial`,
        `${query} guide`,
        `${query} examples`,
        `${query} documentation`,
        `${query} best practices`,
        `how to ${query}`,
        `${query} vs alternatives`,
        `${query} 2024`,
      ];

      const searchTime = Date.now() - startTime;
      const limitNum = parseInt(limit as string) || 10;

      const response: SearchResponse = {
        query,
        results: mockResults.slice(0, limitNum),
        suggestions: suggestions.slice(0, 8),
        totalResults: mockResults.length,
        searchTime,
      };

      res.json(response);
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
];

export const getSearchSuggestions: RequestHandler = async (req, res) => {
  try {
    const { q: query } = req.query;

    if (!query || typeof query !== "string") {
      return res.status(400).json({ error: "Query parameter is required" });
    }

    // Mock search suggestions (in production, use real search suggestion APIs)
    const suggestions = [
      `${query} tutorial`,
      `${query} documentation`,
      `${query} examples`,
      `${query} guide`,
      `${query} best practices`,
      `how to ${query}`,
      `${query} vs`,
      `${query} 2024`,
    ].filter(suggestion => 
      suggestion.toLowerCase().includes(query.toLowerCase())
    );

    res.json({
      query,
      suggestions: suggestions.slice(0, 8),
    });
  } catch (error) {
    console.error("Search suggestions error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export default router;