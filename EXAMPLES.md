# Examples

This document provides practical examples of using the Schema Markup Generator.

## Basic Examples

### 1. Generate Organization Schema (JSON)

```bash
npm run dev -- generate https://example.com
```

Output:
```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Example Organization",
  "description": "We do amazing things",
  "url": "https://example.com",
  "logo": "https://example.com/logo.png",
  "email": "info@example.com",
  "telephone": "+1-555-0123"
}
```

### 2. Generate and Save to File

```bash
npm run dev -- generate https://example.com -o schema.json
```

### 3. Generate with Verbose Output

```bash
npm run dev -- generate https://example.com -v
```

## LocalBusiness Examples

### Restaurant

```bash
npm run dev -- generate https://restaurant.example.com \
  -t localbusiness \
  --price-range "$$" \
  --opening-hours "Mo-Fr 11:00-22:00, Sa-Su 10:00-23:00" \
  --currencies "USD" \
  --payment "Cash, Credit Card, Apple Pay"
```

### Retail Store

```bash
npm run dev -- generate https://store.example.com \
  -t localbusiness \
  --price-range "$$$" \
  --opening-hours "Mo-Sa 09:00-21:00, Su 10:00-18:00" \
  -o store-schema.json
```

## Output Format Examples

### JSON-LD (for embedding in HTML)

```bash
npm run dev -- generate https://example.com -f jsonld -o schema.html
```

Output:
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Example Organization"
}
</script>
```

### Full HTML Document

```bash
npm run dev -- generate https://example.com -f html -o index.html
```

## Batch Processing Examples

### Multiple Companies

```bash
npm run dev -- batch \
  https://company1.com \
  https://company2.com \
  https://company3.com \
  -o ./output-schemas
```

This will create:
- `./output-schemas/company1_com.json`
- `./output-schemas/company2_com.json`
- `./output-schemas/company3_com.json`

### Multiple Locations (LocalBusiness)

```bash
npm run dev -- batch \
  https://franchise.com/location1 \
  https://franchise.com/location2 \
  https://franchise.com/location3 \
  -f jsonld \
  -o ./locations
```

## Website Crawl Examples

### Crawl Company Website

```bash
npm run dev -- crawl https://example.com -m 10 -o company-schema.json
```

### Crawl with Verbose Output

```bash
npm run dev -- crawl https://example.com -m 5 -v
```

## Programmatic Usage Examples

### Basic Usage

```typescript
import { SchemaMarkupGenerator } from './src/index';

async function generateSchema() {
  const generator = new SchemaMarkupGenerator('your_api_key');

  const schema = await generator.generateFromUrl('https://example.com');

  console.log(schema);
}

generateSchema();
```

### With Options

```typescript
import { SchemaMarkupGenerator } from './src/index';

async function generateLocalBusinessSchema() {
  const generator = new SchemaMarkupGenerator('your_api_key', true);

  const schema = await generator.generateFromUrl('https://restaurant.com', {
    type: 'localbusiness',
    format: 'jsonld',
    localBusinessData: {
      priceRange: '$$',
      openingHours: 'Mo-Su 09:00-22:00',
      currenciesAccepted: 'USD',
      paymentAccepted: 'Cash, Credit Card',
    },
  });

  console.log(schema);
}

generateLocalBusinessSchema();
```

### Batch Processing

```typescript
import { SchemaMarkupGenerator } from './src/index';
import * as fs from 'fs';

async function batchGenerate() {
  const generator = new SchemaMarkupGenerator('your_api_key');

  const urls = [
    'https://company1.com',
    'https://company2.com',
    'https://company3.com',
  ];

  const results = await generator.generateFromMultipleUrls(urls, {
    format: 'json',
  });

  results.forEach((result, index) => {
    fs.writeFileSync(`output-${index}.json`, result);
  });
}

batchGenerate();
```

## Real-World Scenarios

### E-commerce Store

```bash
npm run dev -- generate https://store.example.com \
  -t localbusiness \
  --price-range "$$-$$$" \
  --payment "Credit Card, PayPal, Apple Pay, Google Pay" \
  -f jsonld \
  -o ecommerce-schema.html
```

### Professional Services Firm

```bash
npm run dev -- generate https://lawfirm.example.com \
  -t organization \
  -v \
  -o lawfirm-schema.json
```

### Healthcare Organization

```bash
npm run dev -- generate https://hospital.example.com \
  -t organization \
  -f html \
  -o hospital-schema.html
```

### Non-Profit Organization

```bash
npm run dev -- generate https://nonprofit.example.com \
  -t organization \
  -v \
  -o nonprofit-schema.json
```

## Testing and Validation

After generating schema markup, you can validate it using:

1. **Google Rich Results Test**: https://search.google.com/test/rich-results
2. **Schema.org Validator**: https://validator.schema.org/
3. **Structured Data Testing Tool**: https://developers.google.com/search/docs/appearance/structured-data

Example workflow:
```bash
# Generate schema
npm run dev -- generate https://example.com -o schema.json

# Copy the output and paste into Google Rich Results Test
# Or use the HTML format and upload the file
npm run dev -- generate https://example.com -f html -o test.html
```

## Advanced Configuration

### Using Custom Config File

Create a `config.json`:
```json
{
  "maxPages": 10,
  "outputFormat": "jsonld",
  "verbose": true
}
```

Then use it programmatically:
```typescript
import { ConfigManager } from './src/utils/config';

const config = ConfigManager.getInstance();
config.loadFromFile('./config.json');
```

## Tips and Best Practices

1. **Always validate generated schemas** using Google Rich Results Test
2. **Use verbose mode** (`-v`) when debugging issues
3. **Start with single URLs** before batch processing
4. **Save outputs** to files for easier review and version control
5. **Test different output formats** to find what works best for your use case
6. **Review extracted data** to ensure accuracy before deployment
