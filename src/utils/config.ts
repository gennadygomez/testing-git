import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

export interface Config {
  firecrawlApiKey: string;
  maxPages: number;
  includeSubdomains: boolean;
  outputFormat: 'json' | 'jsonld' | 'html';
  verbose: boolean;
}

export class ConfigManager {
  private static instance: ConfigManager;
  private config: Config;

  private constructor() {
    this.config = this.loadConfig();
  }

  static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  private loadConfig(): Config {
    // Check for API key in environment variable
    const apiKey = process.env.FIRECRAWL_API_KEY;

    if (!apiKey) {
      throw new Error(
        'FIRECRAWL_API_KEY not found. Please set it in your .env file or environment variables.'
      );
    }

    return {
      firecrawlApiKey: apiKey,
      maxPages: parseInt(process.env.MAX_PAGES || '5', 10),
      includeSubdomains: process.env.INCLUDE_SUBDOMAINS === 'true',
      outputFormat: (process.env.OUTPUT_FORMAT as 'json' | 'jsonld' | 'html') || 'json',
      verbose: process.env.VERBOSE === 'true',
    };
  }

  getConfig(): Config {
    return this.config;
  }

  updateConfig(updates: Partial<Config>): void {
    this.config = { ...this.config, ...updates };
  }

  /**
   * Load configuration from a custom config file
   */
  loadFromFile(filePath: string): void {
    try {
      const fullPath = path.resolve(filePath);
      if (fs.existsSync(fullPath)) {
        const fileContent = fs.readFileSync(fullPath, 'utf-8');
        const fileConfig = JSON.parse(fileContent);
        this.updateConfig(fileConfig);
      }
    } catch (error) {
      throw new Error(`Failed to load config from ${filePath}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
