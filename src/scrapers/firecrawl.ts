import FirecrawlApp from '@mendable/firecrawl-js';
import { ScrapedData, ExtractedOrgData, ScraperConfig } from '../types/scraper';

export class FirecrawlScraper {
  private client: FirecrawlApp;
  private config: ScraperConfig;

  constructor(config: ScraperConfig) {
    this.config = config;
    this.client = new FirecrawlApp({ apiKey: config.apiKey });
  }

  /**
   * Scrape a single URL and extract organization data
   */
  async scrapeUrl(url: string): Promise<ScrapedData> {
    try {
      const result = await this.client.scrapeUrl(url, {
        formats: ['markdown', 'html'],
      });

      // Check if result is an error
      if ('success' in result && !result.success) {
        throw new Error(`Firecrawl error: ${(result as any).error || 'Unknown error'}`);
      }

      return {
        url,
        markdown: (result as any).markdown,
        html: (result as any).html,
        metadata: (result as any).metadata,
        links: (result as any).links || [],
      };
    } catch (error) {
      throw new Error(`Failed to scrape URL ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Extract structured organization data using Firecrawl's AI extraction
   */
  async extractOrgData(url: string): Promise<ExtractedOrgData> {
    try {
      const schema = {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'The official name of the organization',
          },
          legalName: {
            type: 'string',
            description: 'The legal name of the organization if different from the brand name',
          },
          description: {
            type: 'string',
            description: 'A brief description of what the organization does',
          },
          url: {
            type: 'string',
            description: 'The main website URL',
          },
          logo: {
            type: 'string',
            description: 'URL of the organization logo',
          },
          email: {
            type: 'string',
            description: 'Primary contact email address',
          },
          phone: {
            type: 'string',
            description: 'Primary contact phone number',
          },
          address: {
            type: 'object',
            properties: {
              street: { type: 'string' },
              city: { type: 'string' },
              state: { type: 'string' },
              zip: { type: 'string' },
              country: { type: 'string' },
            },
            description: 'Physical address of the organization',
          },
          socialProfiles: {
            type: 'array',
            items: { type: 'string' },
            description: 'Array of social media profile URLs (LinkedIn, Twitter, Facebook, etc.)',
          },
          foundingDate: {
            type: 'string',
            description: 'The date the organization was founded (YYYY-MM-DD format)',
          },
          slogan: {
            type: 'string',
            description: 'The organization tagline or slogan',
          },
          type: {
            type: 'string',
            description: 'Type of organization (e.g., Corporation, LocalBusiness, NGO, etc.)',
          },
        },
      };

      const extractionPrompt = this.config.extractionPrompt ||
        `Extract comprehensive information about this organization from the webpage.
         Focus on finding:
         - Official name and legal name
         - Contact information (email, phone, address)
         - Social media profiles
         - Company description and slogan
         - Founding date
         - Logo URL
         - Type of organization`;

      const result = await this.client.scrapeUrl(url, {
        formats: ['extract'],
        extract: {
          schema: schema as any,
          systemPrompt: extractionPrompt,
        },
      });

      // Check if result is an error
      if ('success' in result && !result.success) {
        throw new Error(`Firecrawl error: ${(result as any).error || 'Unknown error'}`);
      }

      return (result as any).extract as ExtractedOrgData;
    } catch (error) {
      throw new Error(
        `Failed to extract organization data from ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Crawl multiple pages of a website to gather comprehensive data
   */
  async crawlWebsite(url: string, maxPages: number = 5): Promise<ScrapedData[]> {
    try {
      const result: any = await this.client.crawlUrl(url, {
        limit: maxPages,
        scrapeOptions: {
          formats: ['markdown', 'html'],
        },
      });

      // Check if result is an error
      if ('success' in result && !result.success) {
        throw new Error(`Firecrawl error: ${result.error || 'Unknown error'}`);
      }

      // Wait for crawl to complete
      let crawlStatus: any = await this.client.checkCrawlStatus(result.id);

      while (crawlStatus.status === 'scraping') {
        await new Promise(resolve => setTimeout(resolve, 2000));
        crawlStatus = await this.client.checkCrawlStatus(result.id);
      }

      if (crawlStatus.status === 'completed' && crawlStatus.data) {
        return crawlStatus.data.map((page: any) => ({
          url: page.url,
          markdown: page.markdown,
          html: page.html,
          metadata: page.metadata,
          links: page.links || [],
        }));
      }

      throw new Error('Crawl did not complete successfully');
    } catch (error) {
      throw new Error(
        `Failed to crawl website ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Search for specific information across a website
   */
  async mapWebsite(url: string, searchQuery?: string): Promise<string[]> {
    try {
      const result: any = await this.client.mapUrl(url);

      // Check if result is an error
      if ('success' in result && !result.success) {
        throw new Error(`Firecrawl error: ${result.error || 'Unknown error'}`);
      }

      if (searchQuery && result.links) {
        // Filter links based on search query
        return result.links.filter((link: string) =>
          link.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      return result.links || [];
    } catch (error) {
      throw new Error(
        `Failed to map website ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }
}
