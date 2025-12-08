// Firecrawl scraping result types
export interface ScrapedData {
  url: string;
  markdown?: string;
  html?: string;
  metadata?: {
    title?: string;
    description?: string;
    language?: string;
    ogImage?: string;
    ogTitle?: string;
    ogDescription?: string;
    [key: string]: any;
  };
  links?: string[];
}

// Extracted organization data from scraping
export interface ExtractedOrgData {
  name?: string;
  legalName?: string;
  description?: string;
  url?: string;
  logo?: string;
  email?: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  socialProfiles?: string[];
  foundingDate?: string;
  slogan?: string;
  type?: string;
  contactPoint?: {
    email?: string;
    phone?: string;
    contactType?: string;
  };
}

// Scraper configuration
export interface ScraperConfig {
  apiKey: string;
  maxPages?: number;
  includeSubdomains?: boolean;
  extractionPrompt?: string;
}
