#!/usr/bin/env node

import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { SchemaMarkupGenerator } from './index';
import { ConfigManager } from './utils/config';
import { logger } from './utils/logger';
import ora from 'ora';

const program = new Command();

program
  .name('schema-gen')
  .description('Advanced schema markup generator for organizations using Firecrawl')
  .version('1.0.0');

program
  .command('generate')
  .description('Generate schema markup from a URL')
  .argument('<url>', 'URL of the organization website')
  .option('-t, --type <type>', 'Schema type (organization or localbusiness)', 'organization')
  .option('-f, --format <format>', 'Output format (json, jsonld, or html)', 'json')
  .option('-o, --output <file>', 'Output file path (default: stdout)')
  .option('-v, --verbose', 'Enable verbose logging', false)
  .option('-k, --api-key <key>', 'Firecrawl API key (overrides .env)')
  .option('--price-range <range>', 'Price range for LocalBusiness (e.g., $$)')
  .option('--opening-hours <hours>', 'Opening hours for LocalBusiness')
  .option('--currencies <currencies>', 'Accepted currencies for LocalBusiness')
  .option('--payment <payment>', 'Accepted payment methods for LocalBusiness')
  .action(async (url: string, options: any) => {
    const spinner = ora('Initializing...').start();

    try {
      // Set up logger
      logger.setVerbose(options.verbose);

      // Initialize generator
      const generator = new SchemaMarkupGenerator(options.apiKey, options.verbose);

      spinner.text = 'Generating schema markup...';

      // Prepare options
      const generatorOptions: any = {
        type: options.type,
        format: options.format,
      };

      if (options.type === 'localbusiness') {
        generatorOptions.localBusinessData = {
          priceRange: options.priceRange,
          openingHours: options.openingHours,
          currenciesAccepted: options.currencies,
          paymentAccepted: options.payment,
        };
      }

      // Generate schema
      const result = await generator.generateFromUrl(url, generatorOptions);

      spinner.succeed('Schema markup generated successfully!');

      // Output result
      if (options.output) {
        const outputPath = path.resolve(options.output);
        fs.writeFileSync(outputPath, result, 'utf-8');
        logger.success(`Schema saved to: ${outputPath}`);
      } else {
        console.log('\n' + result);
      }
    } catch (error) {
      spinner.fail('Failed to generate schema markup');
      logger.error(error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program
  .command('batch')
  .description('Generate schema markup from multiple URLs')
  .argument('<urls...>', 'URLs of organization websites')
  .option('-f, --format <format>', 'Output format (json, jsonld, or html)', 'json')
  .option('-o, --output-dir <dir>', 'Output directory for generated files', './output')
  .option('-v, --verbose', 'Enable verbose logging', false)
  .option('-k, --api-key <key>', 'Firecrawl API key (overrides .env)')
  .action(async (urls: string[], options: any) => {
    const spinner = ora('Initializing batch generation...').start();

    try {
      logger.setVerbose(options.verbose);

      const generator = new SchemaMarkupGenerator(options.apiKey, options.verbose);

      spinner.text = `Generating schema for ${urls.length} URLs...`;

      const results = await generator.generateFromMultipleUrls(urls, {
        format: options.format,
      });

      spinner.succeed(`Generated ${results.length} schema markups`);

      // Create output directory
      const outputDir = path.resolve(options.outputDir);
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // Save results
      results.forEach((result, index) => {
        const url = urls[index];
        const filename = new URL(url).hostname.replace(/\./g, '_');
        const ext = options.format === 'html' ? 'html' : 'json';
        const filepath = path.join(outputDir, `${filename}.${ext}`);

        fs.writeFileSync(filepath, result, 'utf-8');
        logger.success(`Saved: ${filepath}`);
      });
    } catch (error) {
      spinner.fail('Batch generation failed');
      logger.error(error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program
  .command('crawl')
  .description('Crawl a website and generate schema markup')
  .argument('<url>', 'Base URL to crawl')
  .option('-m, --max-pages <number>', 'Maximum pages to crawl', '5')
  .option('-f, --format <format>', 'Output format (json, jsonld, or html)', 'json')
  .option('-o, --output <file>', 'Output file path (default: stdout)')
  .option('-v, --verbose', 'Enable verbose logging', false)
  .option('-k, --api-key <key>', 'Firecrawl API key (overrides .env)')
  .action(async (url: string, options: any) => {
    const spinner = ora('Starting website crawl...').start();

    try {
      logger.setVerbose(options.verbose);

      const generator = new SchemaMarkupGenerator(options.apiKey, options.verbose);

      spinner.text = 'Crawling website...';

      const result = await generator.generateFromWebsiteCrawl(url, parseInt(options.maxPages, 10));

      spinner.succeed('Crawl completed and schema generated!');

      // Output result
      if (options.output) {
        const outputPath = path.resolve(options.output);
        fs.writeFileSync(outputPath, result, 'utf-8');
        logger.success(`Schema saved to: ${outputPath}`);
      } else {
        console.log('\n' + result);
      }
    } catch (error) {
      spinner.fail('Crawl failed');
      logger.error(error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program
  .command('config')
  .description('Display current configuration')
  .action(() => {
    try {
      const config = ConfigManager.getInstance().getConfig();

      console.log('\n📋 Current Configuration:\n');
      console.log(`  API Key: ${config.firecrawlApiKey ? '✓ Set' : '✗ Not set'}`);
      console.log(`  Max Pages: ${config.maxPages}`);
      console.log(`  Include Subdomains: ${config.includeSubdomains}`);
      console.log(`  Output Format: ${config.outputFormat}`);
      console.log(`  Verbose: ${config.verbose}\n`);
    } catch (error) {
      logger.error(error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  });

program.parse();
