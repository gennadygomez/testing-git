import { FirecrawlScraper } from './scrapers/firecrawl';
import { OrganizationSchemaGenerator } from './generators/organization';
import { ConfigManager } from './utils/config';
import { Logger } from './utils/logger';
import { OutputFormatter } from './utils/formatter';
import { Organization, LocalBusiness } from './types/schema';

export class SchemaMarkupGenerator {
  private scraper: FirecrawlScraper;
  private generator: OrganizationSchemaGenerator;
  private formatter: OutputFormatter;
  private logger: Logger;

  constructor(apiKey?: string, verbose: boolean = false) {
    this.logger = new Logger(verbose);

    // Get API key from parameter or config
    const finalApiKey = apiKey || ConfigManager.getInstance().getConfig().firecrawlApiKey;

    if (!finalApiKey) {
      throw new Error('Firecrawl API key is required');
    }

    this.scraper = new FirecrawlScraper({
      apiKey: finalApiKey,
    });

    this.generator = new OrganizationSchemaGenerator();
    this.formatter = new OutputFormatter();
  }

  /**
   * Generate schema markup for an organization from a URL
   */
  async generateFromUrl(url: string, options?: {
    type?: 'organization' | 'localbusiness';
    format?: 'json' | 'jsonld' | 'html';
    localBusinessData?: {
      priceRange?: string;
      openingHours?: string;
      currenciesAccepted?: string;
      paymentAccepted?: string;
    };
  }): Promise<string> {
    try {
      this.logger.info(`Scraping data from: ${url}`);

      // Extract organization data using Firecrawl
      const extractedData = await this.scraper.extractOrgData(url);

      this.logger.success('Data extraction completed');
      this.logger.debug(`Extracted data: ${JSON.stringify(extractedData, null, 2)}`);

      // Generate schema markup
      let schema: Organization | LocalBusiness;

      if (options?.type === 'localbusiness') {
        this.logger.info('Generating LocalBusiness schema...');
        schema = this.generator.generateLocalBusinessSchema(extractedData, options.localBusinessData);
      } else {
        this.logger.info('Generating Organization schema...');
        schema = this.generator.generateOrganizationSchema(extractedData);
      }

      this.logger.success('Schema markup generated successfully');

      // Validate schema
      const validation = this.generator.validateSchema(schema);
      if (!validation.valid) {
        this.logger.warning('Schema validation warnings:');
        validation.errors?.forEach(error => this.logger.warning(`  - ${error}`));
      }

      // Format output
      const format = options?.format || 'json';
      let output: string;

      switch (format) {
        case 'jsonld':
          output = this.formatter.formatAsJsonLd(schema);
          break;
        case 'html':
          output = this.formatter.formatAsHtml(schema);
          break;
        default:
          output = this.formatter.formatAsJson(schema);
      }

      return output;
    } catch (error) {
      this.logger.error(`Failed to generate schema markup: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  /**
   * Generate schema markup from multiple URLs (e.g., for multi-location businesses)
   */
  async generateFromMultipleUrls(urls: string[], options?: {
    format?: 'json' | 'jsonld' | 'html';
  }): Promise<string[]> {
    const results: string[] = [];

    for (const url of urls) {
      try {
        const result = await this.generateFromUrl(url, options);
        results.push(result);
      } catch (error) {
        this.logger.error(`Failed to process ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return results;
  }

  /**
   * Crawl a website and generate schema from discovered organization pages
   */
  async generateFromWebsiteCrawl(baseUrl: string, maxPages: number = 5): Promise<string> {
    try {
      this.logger.info(`Crawling website: ${baseUrl} (max ${maxPages} pages)`);

      const pages = await this.scraper.crawlWebsite(baseUrl, maxPages);

      this.logger.success(`Crawled ${pages.length} pages`);

      // For now, extract from the main page
      // In a more advanced version, we could aggregate data from multiple pages
      const mainPageUrl = pages[0]?.url || baseUrl;

      return await this.generateFromUrl(mainPageUrl);
    } catch (error) {
      this.logger.error(`Failed to crawl website: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }
}

// Export all public APIs
export { FirecrawlScraper } from './scrapers/firecrawl';
export { OrganizationSchemaGenerator } from './generators/organization';
export { ConfigManager } from './utils/config';
export { Logger } from './utils/logger';
export { OutputFormatter } from './utils/formatter';
export * from './types/schema';
export * from './types/scraper';
