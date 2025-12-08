# Schema Markup Generator

An advanced schema markup generator for organizations that uses **Firecrawl AI** for intelligent web scraping and data extraction. Generate comprehensive Schema.org JSON-LD markup for better SEO and rich search results.

## Features

🔥 **Firecrawl Integration** - Leverage AI-powered web scraping for accurate data extraction
📋 **Advanced Schema Types** - Support for Organization, LocalBusiness, and related types
🎯 **AI-Powered Extraction** - Automatically extract organization data from websites
🛠️ **CLI Interface** - Easy-to-use command-line tool
📝 **Multiple Output Formats** - JSON, JSON-LD, and HTML formats
⚙️ **Flexible Configuration** - Environment variables and config file support
✨ **TypeScript** - Full type safety and IntelliSense support

## Installation

### Prerequisites

- Node.js 18+
- npm or yarn
- Firecrawl API key ([Get one here](https://firecrawl.dev))

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd schema-markup-generator
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```bash
cp .env.example .env
```

4. Add your Firecrawl API key to `.env`:
```
FIRECRAWL_API_KEY=your_api_key_here
```

5. Build the project:
```bash
npm run build
```

## Usage

### CLI Commands

#### Generate Schema from a Single URL

```bash
npm run dev -- generate <url> [options]
```

**Options:**
- `-t, --type <type>` - Schema type: `organization` or `localbusiness` (default: organization)
- `-f, --format <format>` - Output format: `json`, `jsonld`, or `html` (default: json)
- `-o, --output <file>` - Save output to file
- `-v, --verbose` - Enable verbose logging
- `-k, --api-key <key>` - Override API key from .env

**Examples:**

```bash
# Generate Organization schema
npm run dev -- generate https://example.com

# Generate LocalBusiness schema with output file
npm run dev -- generate https://restaurant.com -t localbusiness -o output.json

# Generate HTML format with JSON-LD script tag
npm run dev -- generate https://company.com -f html -o index.html

# Use custom API key
npm run dev -- generate https://example.com -k your_api_key
```

#### Generate for LocalBusiness with Additional Data

```bash
npm run dev -- generate https://restaurant.com \
  -t localbusiness \
  --price-range "$$" \
  --opening-hours "Mo-Su 09:00-22:00" \
  --currencies "USD" \
  --payment "Cash, Credit Card"
```

#### Batch Generate from Multiple URLs

```bash
npm run dev -- batch <url1> <url2> <url3> [options]
```

**Options:**
- `-f, --format <format>` - Output format
- `-o, --output-dir <dir>` - Output directory (default: ./output)
- `-v, --verbose` - Enable verbose logging

**Example:**

```bash
npm run dev -- batch \
  https://company1.com \
  https://company2.com \
  https://company3.com \
  -o ./schemas
```

#### Crawl Website

```bash
npm run dev -- crawl <url> [options]
```

**Options:**
- `-m, --max-pages <number>` - Maximum pages to crawl (default: 5)
- `-f, --format <format>` - Output format
- `-o, --output <file>` - Save output to file
- `-v, --verbose` - Enable verbose logging

**Example:**

```bash
npm run dev -- crawl https://example.com -m 10 -o schema.json
```

#### View Configuration

```bash
npm run dev -- config
```

### Programmatic Usage

You can also use the tool programmatically in your Node.js projects:

```typescript
import { SchemaMarkupGenerator } from './src/index';

const generator = new SchemaMarkupGenerator('your_api_key', true);

// Generate from URL
const schema = await generator.generateFromUrl('https://example.com', {
  type: 'organization',
  format: 'json',
});

console.log(schema);
```

## Supported Schema Types

### Organization

Standard organization schema with:
- Basic info (name, description, logo, URL)
- Contact information (email, phone)
- Physical address
- Social media profiles
- Founding date

### LocalBusiness

Extends Organization with additional fields:
- Price range
- Opening hours
- Accepted currencies
- Payment methods

### Related Types

The tool automatically determines the most appropriate organization type:
- `Corporation`
- `NGO`
- `EducationalOrganization`
- `GovernmentOrganization`
- `MedicalOrganization`

## Output Formats

### JSON (Default)

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Example Company",
  "description": "A great company",
  "url": "https://example.com",
  "logo": "https://example.com/logo.png",
  "email": "contact@example.com",
  "telephone": "+1-555-0100"
}
```

### JSON-LD

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Example Company"
}
</script>
```

### HTML

Complete HTML document with embedded JSON-LD and preview.

## Configuration

### Environment Variables

Create a `.env` file with:

```env
FIRECRAWL_API_KEY=your_api_key
MAX_PAGES=5
INCLUDE_SUBDOMAINS=false
OUTPUT_FORMAT=json
VERBOSE=false
```

### Programmatic Configuration

```typescript
import { ConfigManager } from './src/utils/config';

const config = ConfigManager.getInstance();
config.updateConfig({
  maxPages: 10,
  verbose: true,
});
```

## How It Works

1. **Scraping**: Firecrawl intelligently scrapes the target URL
2. **Extraction**: AI extracts relevant organization data
3. **Mapping**: Data is mapped to Schema.org properties
4. **Validation**: Schema is validated against Zod schemas
5. **Formatting**: Output is formatted in the requested format

## Advanced Features

### AI-Powered Data Extraction

Firecrawl uses AI to intelligently extract:
- Organization names (brand vs legal)
- Contact information
- Addresses
- Social media profiles
- Company descriptions
- Logos and images

### Multi-Page Crawling

The tool can crawl multiple pages to gather comprehensive data:

```bash
npm run dev -- crawl https://example.com --max-pages 10
```

### Batch Processing

Generate schemas for multiple organizations in one command:

```bash
npm run dev -- batch https://site1.com https://site2.com https://site3.com
```

## Error Handling

The tool includes comprehensive error handling:
- API key validation
- URL validation
- Schema validation with detailed error messages
- Network error retry logic

## Development

### Build

```bash
npm run build
```

### Development Mode

```bash
npm run dev -- generate https://example.com
```

### Add to PATH (Optional)

After building, you can link the CLI globally:

```bash
npm link
```

Then use it anywhere:

```bash
schema-gen generate https://example.com
```

## Examples

### Example 1: Basic Organization

```bash
npm run dev -- generate https://anthropic.com -o anthropic-schema.json
```

### Example 2: Local Restaurant

```bash
npm run dev -- generate https://restaurant.example.com \
  -t localbusiness \
  --price-range "$$" \
  --opening-hours "Mo-Su 11:00-22:00" \
  -f jsonld \
  -o restaurant-schema.html
```

### Example 3: Multiple Locations

```bash
npm run dev -- batch \
  https://franchise.com/location1 \
  https://franchise.com/location2 \
  https://franchise.com/location3 \
  -t localbusiness \
  -o ./locations
```

## Troubleshooting

### API Key Issues

Ensure your Firecrawl API key is set:
```bash
echo $FIRECRAWL_API_KEY
```

Or check the config:
```bash
npm run dev -- config
```

### Schema Validation Errors

Run with verbose mode to see detailed validation errors:
```bash
npm run dev -- generate https://example.com -v
```

## Resources

- [Schema.org Documentation](https://schema.org/)
- [Firecrawl Documentation](https://docs.firecrawl.dev/)
- [Google Rich Results](https://developers.google.com/search/docs/appearance/structured-data)

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.
