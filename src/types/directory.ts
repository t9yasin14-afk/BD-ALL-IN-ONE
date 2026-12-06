import type { Sector, VerificationStatus } from '../utils/directory';

export interface Category {
  id: number;
  slug: string;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  icon: string;
  sortOrder: number;
  isActive: boolean;
  websiteCount?: number;
}

export interface Subcategory {
  id: number;
  categoryId: number;
  slug: string;
  nameEn: string;
  nameBn: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Website {
  id: number;
  slug: string;
  nameEn: string;
  nameBn: string;
  url: string;
  domain: string;
  descriptionEn: string;
  descriptionBn: string;
  organizationEn: string;
  organizationBn: string;
  logoUrl: string;
  categoryId: number;
  subcategoryId: number | null;
  sector: Sector;
  verificationStatus: VerificationStatus;
  httpsAvailable: boolean;
  officialSourceRef: string;
  lastVerifiedAt: string | null;
  isActive: boolean;
  isFeatured: boolean;
  division: string;
  district: string;
  upazila: string;
  keywords: string;
  visitCount: number;
  createdAt: string;
  updatedAt: string;
  category?: Category;
  subcategory?: Subcategory | null;
}

export interface HomepageSectionConfig {
  key: string;
  titleEn: string;
  titleBn: string;
  enabled: boolean;
  order: number;
}

export interface SiteSettings {
  site_name: string;
  site_name_bn: string;
  tagline_en: string;
  tagline_bn: string;
  logo_url: string;
  contact_email: string;
  contact_phone: string;
  contact_address_en: string;
  contact_address_bn: string;
  social_links: {
    facebook?: string;
    youtube?: string;
    linkedin?: string;
    x?: string;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
  };
  default_language: 'en' | 'bn';
  homepage_sections: HomepageSectionConfig[];
}

export interface DirectoryStats {
  totalWebsites: number;
  verifiedWebsites: number;
  governmentWebsites: number;
  privateWebsites: number;
  totalCategories: number;
}

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  avatarUrl: string;
  preferredLanguage: 'en' | 'bn';
  emailVerified: boolean;
  isSuspended: boolean;
  roles: string[];
}

export interface SubmissionItem {
  id: number;
  userId: number;
  websiteName: string;
  websiteNameBn: string;
  url: string;
  description: string;
  categoryId: number;
  subcategoryId: number | null;
  organization: string;
  sector: Sector;
  supportingInfo: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes: string;
  reviewedAt: string | null;
  createdAt: string;
  category?: Category;
  submitterEmail?: string;
  submitterName?: string;
}
