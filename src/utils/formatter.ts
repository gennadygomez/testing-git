import { Organization, LocalBusiness } from '../types/schema';

export class OutputFormatter {
  /**
   * Format schema as JSON
   */
  formatAsJson(schema: Organization | LocalBusiness, pretty: boolean = true): string {
    return JSON.stringify(schema, null, pretty ? 2 : 0);
  }

  /**
   * Format schema as JSON-LD script tag
   */
  formatAsJsonLd(schema: Organization | LocalBusiness): string {
    return `<script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
</script>`;
  }

  /**
   * Format schema as complete HTML document
   */
  formatAsHtml(schema: Organization | LocalBusiness, title?: string): string {
    const schemaScript = this.formatAsJsonLd(schema);
    const orgName = schema.name || 'Organization';

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title || `${orgName} - Schema Markup`}</title>
    ${schemaScript}
</head>
<body>
    <h1>Schema Markup for ${orgName}</h1>
    <p>This page includes structured data markup for search engines.</p>

    <details>
        <summary>View Schema Markup</summary>
        <pre><code>${this.escapeHtml(JSON.stringify(schema, null, 2))}</code></pre>
    </details>
</body>
</html>`;
  }

  /**
   * Escape HTML special characters
   */
  private escapeHtml(text: string): string {
    const map: { [key: string]: string } = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, (char) => map[char]);
  }
}
