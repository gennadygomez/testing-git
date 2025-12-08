import { z } from 'zod';

// Base Schema.org Thing type
export const ThingSchema = z.object({
  '@type': z.string(),
  '@context': z.string().default('https://schema.org'),
  name: z.string().optional(),
  description: z.string().optional(),
  url: z.string().url().optional(),
  image: z.union([z.string(), z.array(z.string())]).optional(),
  sameAs: z.array(z.string()).optional(),
});

// ContactPoint schema
export const ContactPointSchema = ThingSchema.extend({
  '@type': z.literal('ContactPoint'),
  telephone: z.string().optional(),
  email: z.string().email().optional(),
  contactType: z.string().optional(),
  areaServed: z.string().optional(),
  availableLanguage: z.union([z.string(), z.array(z.string())]).optional(),
});

// PostalAddress schema
export const PostalAddressSchema = ThingSchema.extend({
  '@type': z.literal('PostalAddress'),
  streetAddress: z.string().optional(),
  addressLocality: z.string().optional(),
  addressRegion: z.string().optional(),
  postalCode: z.string().optional(),
  addressCountry: z.string().optional(),
});

// GeoCoordinates schema
export const GeoCoordinatesSchema = z.object({
  '@type': z.literal('GeoCoordinates'),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

// Organization schema
export const OrganizationSchema = ThingSchema.extend({
  '@type': z.enum([
    'Organization',
    'Corporation',
    'LocalBusiness',
    'NGO',
    'EducationalOrganization',
    'GovernmentOrganization',
    'MedicalOrganization',
  ]),
  legalName: z.string().optional(),
  alternateName: z.string().optional(),
  logo: z.string().url().optional(),
  foundingDate: z.string().optional(),
  founders: z.array(z.string()).optional(),
  address: PostalAddressSchema.optional(),
  contactPoint: z.union([ContactPointSchema, z.array(ContactPointSchema)]).optional(),
  telephone: z.string().optional(),
  email: z.string().email().optional(),
  faxNumber: z.string().optional(),
  vatID: z.string().optional(),
  taxID: z.string().optional(),
  iso6523Code: z.string().optional(),
  duns: z.string().optional(),
  numberOfEmployees: z.number().optional(),
  location: PostalAddressSchema.optional(),
  geo: GeoCoordinatesSchema.optional(),
  areaServed: z.union([z.string(), z.array(z.string())]).optional(),
  slogan: z.string().optional(),
  brand: z.string().optional(),
  awards: z.array(z.string()).optional(),
  knowsAbout: z.array(z.string()).optional(),
  memberOf: z.array(z.string()).optional(),
});

// LocalBusiness extends Organization
export const LocalBusinessSchema = OrganizationSchema.extend({
  '@type': z.literal('LocalBusiness'),
  priceRange: z.string().optional(),
  openingHours: z.string().optional(),
  currenciesAccepted: z.string().optional(),
  paymentAccepted: z.string().optional(),
});

// Person schema
export const PersonSchema = ThingSchema.extend({
  '@type': z.literal('Person'),
  givenName: z.string().optional(),
  familyName: z.string().optional(),
  jobTitle: z.string().optional(),
  worksFor: OrganizationSchema.optional(),
  telephone: z.string().optional(),
  email: z.string().email().optional(),
});

// Exported types
export type Thing = z.infer<typeof ThingSchema>;
export type ContactPoint = z.infer<typeof ContactPointSchema>;
export type PostalAddress = z.infer<typeof PostalAddressSchema>;
export type GeoCoordinates = z.infer<typeof GeoCoordinatesSchema>;
export type Organization = z.infer<typeof OrganizationSchema>;
export type LocalBusiness = z.infer<typeof LocalBusinessSchema>;
export type Person = z.infer<typeof PersonSchema>;

export type SchemaMarkup = Organization | LocalBusiness | Person;
