export type UserRole = 'member' | 'admin';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone_whatsapp: string;
  role: UserRole;
  emergency_contact?: string | null;
  fitness_goal?: string | null;
  created_at: string;
}

export interface GymPackage {
  id: string;
  name: string;
  duration_days: number;
  price_inr: number;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  package_id: string | null;
  status: 'pending' | 'active' | 'expired';
  start_date: string | null;
  expiry_date: string | null;
  is_frozen?: boolean;
  freeze_until?: string | null;
  freeze_reason?: string | null;
  updated_at: string;
  packages?: GymPackage | null;
}

export interface Payment {
  id: string;
  short_code: string;
  user_id: string;
  package_id: string;
  amount_inr: number;
  payment_mode?: 'upi' | 'cash' | 'card';
  utr_number: string | null;
  screenshot_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  paid_at: string;
  approved_at: string | null;
  approved_by: string | null;
  rejection_reason: string | null;
  profiles?: Profile;
  packages?: GymPackage;
}

export interface Checkin {
  id: string;
  user_id: string;
  checkin_time: string;
  status_at_checkin: 'active' | 'grace_period' | 'expired';
  profiles?: Profile;
}

export interface GymSettings {
  id: number;
  upi_id: string;
  upi_merchant_name: string;
  admin_whatsapp_number: string;
  desk_qr_token: string;
  landing_config?: LandingPageConfig;
  updated_at: string;
}

export type LeadStatus = 'new' | 'trial' | 'follow_up' | 'converted' | 'lost';

export interface Lead {
  id: string;
  full_name: string;
  phone: string;
  source: 'Walk-in' | 'Instagram' | 'Referral' | 'Website';
  goal: string;
  status: LeadStatus;
  follow_up_date: string;
  notes?: string;
  created_at: string;
}

export interface Trainer {
  id: string;
  full_name: string;
  specialty: string;
  phone: string;
  commission_pct: number;
  is_active: boolean;
  created_at: string;
}

export interface PtAssignment {
  id: string;
  member_id: string;
  trainer_id: string;
  package_name: string;
  total_sessions: number;
  used_sessions: number;
  fee_inr: number;
  updated_at: string;
  member?: Profile;
  trainer?: Trainer;
}

export interface PlanItem {
  label: string;
  details: string;
}

export interface FitnessPlan {
  id: string;
  title: string;
  category: 'workout' | 'diet';
  goal: string;
  member_id: string | null;
  summary: string;
  items: PlanItem[];
  created_at: string;
  member?: Profile | null;
}

export type ExpenseCategory =
  | 'Rent'
  | 'Utilities'
  | 'Equipment'
  | 'Salary & Commission'
  | 'Marketing'
  | 'Other';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount_inr: number;
  expense_date: string;
  notes?: string;
  created_at: string;
}

export interface WhatsappLog {
  id: string;
  user_id: string | null;
  phone: string;
  message_type: string;
  message_preview: string | null;
  status: string;
  sent_at: string;
}

export interface LandingNavLink {
  label: string;
  href: string;
}

export interface LandingSocialLinks {
  facebook: string;
  twitter: string;
  youtube: string;
  instagram: string;
  email: string;
}

export interface LandingHeroSlide {
  id: string;
  eyebrow: string;
  headline: string;
  highlightWord: string;
  ctaText: string;
  ctaHref: string;
  imageUrl: string;
}

export type WhyChooseIcon = 'bike' | 'nutrition' | 'dumbbell' | 'heart' | 'shield' | 'flame';

export interface LandingWhyChooseItem {
  id: string;
  icon: WhyChooseIcon;
  title: string;
  description: string;
}

export interface LandingClassItem {
  id: string;
  category: string;
  title: string;
  imageUrl: string;
  href: string;
  wide?: boolean;
}

export interface LandingPricingPlan {
  id: string;
  title: string;
  subtitle: string;
  price: string;
  features: string[];
  ctaText: string;
  featured?: boolean;
}

export interface LandingGalleryItem {
  id: string;
  imageUrl: string;
  caption: string;
  wide?: boolean;
}

export interface LandingTeamMember {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
}

export interface LandingTipItem {
  id: string;
  title: string;
  meta: string;
  href: string;
}

export interface LandingBlogPost {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  readTime: string;
  publishedAt: string;
  author: string;
  isPublished: boolean;
}

export interface LandingPageConfig {
  brand: {
    name: string;
    accentWord: string;
    logoUrl: string;
    enableThreeJs: boolean;
    threeJsIntensity: 'subtle' | 'medium' | 'high';
    navLinks: LandingNavLink[];
    socials: LandingSocialLinks;
  };
  heroSlides: LandingHeroSlide[];
  whyChoose: {
    eyebrow: string;
    title: string;
    items: LandingWhyChooseItem[];
  };
  classes: {
    eyebrow: string;
    title: string;
    items: LandingClassItem[];
  };
  banner: {
    title: string;
    subtitle: string;
    ctaText: string;
    ctaHref: string;
    imageUrl: string;
  };
  pricing: {
    eyebrow: string;
    title: string;
    currencySymbol: string;
    items: LandingPricingPlan[];
  };
  gallery: {
    items: LandingGalleryItem[];
  };
  team: {
    eyebrow: string;
    title: string;
    ctaText: string;
    ctaHref: string;
    members: LandingTeamMember[];
  };
  contact: {
    address: string;
    phones: string[];
    email: string;
  };
  footer: {
    aboutText: string;
    usefulLinks: LandingNavLink[];
    supportLinks: LandingNavLink[];
    tips: LandingTipItem[];
    copyrightText: string;
  };
  blogPosts?: LandingBlogPost[];
}
