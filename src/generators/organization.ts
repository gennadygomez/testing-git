import {
  Organization,
  LocalBusiness,
  ContactPoint,
  PostalAddress,
  OrganizationSchema,
  LocalBusinessSchema,
} from '../types/schema';
import { ExtractedOrgData } from '../types/scraper';

export class OrganizationSchemaGenerator {
  /**
   * Generate Organization schema markup from extracted data
   */
  generateOrganizationSchema(data: ExtractedOrgData): Organization {
    const schema: Partial<Organization> = {
      '@context': 'https://schema.org',
      '@type': this.determineOrgType(data.type),
    };

    // Basic information
    if (data.name) schema.name = data.name;
    if (data.legalName) schema.legalName = data.legalName;
    if (data.description) schema.description = data.description;
    if (data.url) schema.url = data.url;
    if (data.logo) schema.logo = data.logo;
    if (data.slogan) schema.slogan = data.slogan;

    // Contact information
    if (data.email) schema.email = data.email;
    if (data.phone) schema.telephone = data.phone;

    // Address
    if (data.address) {
      schema.address = this.generateAddress(data.address);
    }

    // Social profiles
    if (data.socialProfiles && data.socialProfiles.length > 0) {
      schema.sameAs = data.socialProfiles;
    }

    // Founding date
    if (data.foundingDate) {
      schema.foundingDate = data.foundingDate;
    }

    // Contact point
    if (data.contactPoint) {
      schema.contactPoint = this.generateContactPoint(data.contactPoint);
    }

    // Validate against schema
    return OrganizationSchema.parse(schema);
  }

  /**
   * Generate LocalBusiness schema markup
   */
  generateLocalBusinessSchema(
    data: ExtractedOrgData,
    additionalData?: {
      priceRange?: string;
      openingHours?: string;
      currenciesAccepted?: string;
      paymentAccepted?: string;
    }
  ): LocalBusiness {
    const baseSchema = this.generateOrganizationSchema(data);

    const localBusinessSchema: LocalBusiness = {
      ...baseSchema,
      '@type': 'LocalBusiness',
      ...additionalData,
    };

    return LocalBusinessSchema.parse(localBusinessSchema);
  }

  /**
   * Generate PostalAddress from extracted address data
   */
  private generateAddress(address: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  }): PostalAddress {
    return {
      '@type': 'PostalAddress',
      '@context': 'https://schema.org',
      streetAddress: address.street,
      addressLocality: address.city,
      addressRegion: address.state,
      postalCode: address.zip,
      addressCountry: address.country,
    };
  }

  /**
   * Generate ContactPoint from extracted contact data
   */
  private generateContactPoint(contact: {
    email?: string;
    phone?: string;
    contactType?: string;
  }): ContactPoint {
    return {
      '@type': 'ContactPoint',
      '@context': 'https://schema.org',
      email: contact.email,
      telephone: contact.phone,
      contactType: contact.contactType || 'customer service',
    };
  }

  /**
   * Determine the appropriate organization type
   */
  private determineOrgType(
    type?: string
  ): 'Organization' | 'Corporation' | 'LocalBusiness' | 'NGO' | 'EducationalOrganization' | 'GovernmentOrganization' | 'MedicalOrganization' {
    if (!type) return 'Organization';

    const lowerType = type.toLowerCase();

    if (lowerType.includes('local') || lowerType.includes('business')) {
      return 'LocalBusiness';
    }
    if (lowerType.includes('corp') || lowerType.includes('company')) {
      return 'Corporation';
    }
    if (lowerType.includes('ngo') || lowerType.includes('non-profit') || lowerType.includes('nonprofit')) {
      return 'NGO';
    }
    if (lowerType.includes('education') || lowerType.includes('school') || lowerType.includes('university')) {
      return 'EducationalOrganization';
    }
    if (lowerType.includes('government') || lowerType.includes('gov')) {
      return 'GovernmentOrganization';
    }
    if (lowerType.includes('medical') || lowerType.includes('health') || lowerType.includes('hospital')) {
      return 'MedicalOrganization';
    }

    return 'Organization';
  }

  /**
   * Generate JSON-LD script tag for embedding in HTML
   */
  generateJsonLdScript(schema: Organization | LocalBusiness): string {
    return `<script type="application/ld+json">
${JSON.stringify(schema, null, 2)}
</script>`;
  }

  /**
   * Validate schema markup
   */
  validateSchema(schema: any): { valid: boolean; errors?: string[] } {
    try {
      OrganizationSchema.parse(schema);
      return { valid: true };
    } catch (error: any) {
      return {
        valid: false,
        errors: error.errors?.map((e: any) => `${e.path.join('.')}: ${e.message}`) || ['Unknown validation error'],
      };
    }
  }
}
