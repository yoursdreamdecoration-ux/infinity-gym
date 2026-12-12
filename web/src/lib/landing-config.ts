import type { LandingPageConfig } from './types';

export const DEFAULT_LANDING_CONFIG: LandingPageConfig = {
  brand: {
    name: 'INFINITY',
    accentWord: 'GYM',
    logoUrl: '/infinity-logo.png',
    enableThreeJs: true,
    threeJsIntensity: 'medium',
    navLinks: [
      { label: 'Home', href: '#home' },
      { label: 'About Us', href: '#why-us' },
      { label: 'Classes', href: '#classes' },
      { label: 'Gallery', href: '#gallery' },
      { label: 'Our Team', href: '#team' },
      { label: 'Blog', href: '/blog' },
      { label: 'Contact', href: '#contact' },
    ],
    socials: {
      facebook: 'https://facebook.com',
      twitter: 'https://x.com',
      youtube: 'https://youtube.com',
      instagram: 'https://instagram.com',
      email: 'hello@infinitygym.in',
    },
  },
  heroSlides: [
    {
      id: 'hero-1',
      eyebrow: 'SHAPE YOUR BODY',
      headline: 'BE STRONG TRAINING HARD',
      highlightWord: 'STRONG',
      ctaText: 'GET INFO',
      ctaHref: '#pricing',
      imageUrl:
        'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1920&q=80',
    },
    {
      id: 'hero-2',
      eyebrow: 'PUSH YOUR LIMITS',
      headline: 'TRAIN HARD STAY FOCUSED',
      highlightWord: 'FOCUSED',
      ctaText: 'JOIN NOW',
      ctaHref: '#auth-modal',
      imageUrl:
        'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1920&q=80',
    },
  ],
  whyChoose: {
    eyebrow: 'WHY CHOOSE US?',
    title: 'PUSH YOUR LIMITS FORWARD',
    items: [
      {
        id: 'why-1',
        icon: 'bike',
        title: 'Modern equipment',
        description:
          'Competition-grade free weights, Olympic lifting platforms, and calibrated cardio machines maintained daily.',
      },
      {
        id: 'why-2',
        icon: 'nutrition',
        title: 'Healthy nutrition plan',
        description:
          'Personalized macro targets and practical Indian diet charts tailored to fat loss, lean gain, or strength.',
      },
      {
        id: 'why-3',
        icon: 'dumbbell',
        title: 'Professional training plan',
        description:
          'Certified strength & conditioning coaches guiding your form, progressive overload, and weekly check-ins.',
      },
      {
        id: 'why-4',
        icon: 'heart',
        title: 'Unique to your needs',
        description:
          'Seamless QR desk check-in, WhatsApp renewal alerts, and flexible plans built around your schedule.',
      },
    ],
  },
  classes: {
    eyebrow: 'OUR CLASSES',
    title: 'WHAT WE CAN OFFER',
    items: [
      {
        id: 'cls-1',
        category: 'STRENGTH',
        title: 'Weightlifting',
        imageUrl:
          'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=80',
        href: '#pricing',
        wide: false,
      },
      {
        id: 'cls-2',
        category: 'CARDIO',
        title: 'Indoor cycling',
        imageUrl:
          'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80',
        href: '#pricing',
        wide: false,
      },
      {
        id: 'cls-3',
        category: 'STRENGTH',
        title: 'Kettlebell power',
        imageUrl:
          'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=900&q=80',
        href: '#pricing',
        wide: false,
      },
      {
        id: 'cls-4',
        category: 'CARDIO',
        title: 'HIIT & Conditioning',
        imageUrl:
          'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=1200&q=80',
        href: '#pricing',
        wide: true,
      },
      {
        id: 'cls-5',
        category: 'TRAINING',
        title: 'Group strength',
        imageUrl:
          'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1200&q=80',
        href: '#pricing',
        wide: true,
      },
    ],
  },
  banner: {
    title: 'REGISTRATION NOW TO GET MORE DEALS',
    subtitle: 'WHERE HEALTH, BEAUTY AND FITNESS MEET.',
    ctaText: 'APPOINTMENT',
    ctaHref: '#auth-modal',
    imageUrl:
      'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1920&q=80',
  },
  pricing: {
    eyebrow: 'OUR PLAN',
    title: 'CHOOSE YOUR PRICING PLAN',
    currencySymbol: '₹',
    items: [
      {
        id: 'plan-1',
        title: 'Monthly Pass',
        subtitle: '30 DAYS ACCESS',
        price: '1,000',
        features: [
          'Free cardio & cycling',
          'Unlimited gym equipment',
          'Desk QR instant check-in',
          'General trainer guidance',
          'Month to month flexibility',
          'No time restriction',
        ],
        ctaText: 'ENROLL NOW',
        featured: false,
      },
      {
        id: 'plan-2',
        title: '12 Month unlimited',
        subtitle: 'BEST VALUE',
        price: '9,000',
        features: [
          'Free cardio & cycling',
          'Unlimited gym equipment',
          'Personal trainer assessment',
          'Custom workout & diet plan',
          '7-day grace renewal window',
          'No time restriction',
        ],
        ctaText: 'ENROLL NOW',
        featured: true,
      },
      {
        id: 'plan-3',
        title: '6 Month unlimited',
        subtitle: 'HALF-YEARLY',
        price: '5,000',
        features: [
          'Free cardio & cycling',
          'Unlimited gym equipment',
          'Personal trainer check-ins',
          'Weight transformation tracking',
          'WhatsApp renewal reminders',
          'No time restriction',
        ],
        ctaText: 'ENROLL NOW',
        featured: false,
      },
    ],
  },
  gallery: {
    items: [
      {
        id: 'gal-1',
        imageUrl:
          'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80',
        caption: 'Main Strength Floor',
        wide: true,
      },
      {
        id: 'gal-2',
        imageUrl:
          'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80',
        caption: 'Dumbbell & Free Weight Zone',
        wide: false,
      },
      {
        id: 'gal-3',
        imageUrl:
          'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=800&q=80',
        caption: 'Functional Turf Area',
        wide: false,
      },
      {
        id: 'gal-4',
        imageUrl:
          'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=800&q=80',
        caption: 'Cardio & Rowing Bay',
        wide: false,
      },
      {
        id: 'gal-5',
        imageUrl:
          'https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=800&q=80',
        caption: 'Powerlifting Racks',
        wide: false,
      },
      {
        id: 'gal-6',
        imageUrl:
          'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=1200&q=80',
        caption: 'Group Conditioning Studio',
        wide: true,
      },
    ],
  },
  team: {
    eyebrow: 'OUR TEAM',
    title: 'TRAIN WITH EXPERTS',
    ctaText: 'APPOINTMENT',
    ctaHref: '#auth-modal',
    members: [
      {
        id: 'team-1',
        name: 'Vikram Rathore',
        role: 'STRENGTH COACH',
        imageUrl:
          'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=700&q=80',
      },
      {
        id: 'team-2',
        name: 'Ananya Verma',
        role: 'FITNESS & NUTRITION COACH',
        imageUrl:
          'https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=700&q=80',
      },
      {
        id: 'team-3',
        name: 'Kabir Malhotra',
        role: 'BODYBUILDING COACH',
        imageUrl:
          'https://images.unsplash.com/photo-1583454155184-870a1f63aebc?auto=format&fit=crop&w=700&q=80',
      },
      {
        id: 'team-4',
        name: 'Rohan Deshmukh',
        role: 'PERSONAL TRAINER',
        imageUrl:
          'https://images.unsplash.com/photo-1549476464-37392f717541?auto=format&fit=crop&w=700&q=80',
      },
      {
        id: 'team-5',
        name: 'Meera Nair',
        role: 'CARDIO & HIIT COACH',
        imageUrl:
          'https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&w=700&q=80',
      },
      {
        id: 'team-6',
        name: 'Arjun Kapoor',
        role: 'CROSSFIT COACH',
        imageUrl:
          'https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=700&q=80',
      },
    ],
  },
  contact: {
    address: '48 Foundry Street, Sector 18, New Delhi 110001',
    phones: ['+91 98765 43210', '+91 98111 22334'],
    email: 'hello@infinitygym.in',
  },
  footer: {
    aboutText:
      'High-contrast strength & conditioning facility with smart QR desk check-in, UPI renewals, and certified personal coaching.',
    usefulLinks: [
      { label: 'About', href: '#why-us' },
      { label: 'Classes', href: '#classes' },
      { label: 'Blog', href: '/blog' },
      { label: 'Gallery', href: '#gallery' },
      { label: 'Contact', href: '#contact' },
    ],
    supportLinks: [
      { label: 'Member Login', href: '#auth-modal' },
      { label: 'My Account', href: '/dashboard' },
      { label: 'Admin Portal', href: '/admin' },
      { label: 'Desk Check-In', href: '/checkin' },
    ],
    tips: [
      {
        id: 'tip-1',
        title: 'Physical fitness may help prevent depression, anxiety',
        meta: '3 min read | 20 Comment',
        href: '#why-us',
      },
      {
        id: 'tip-2',
        title: 'Fitness: The best exercise to lose belly fat and tone up...',
        meta: '4 min read | 15 Comment',
        href: '#classes',
      },
    ],
    copyrightText: 'Copyright © 2026 Infinity Gym. All rights reserved.',
  },
  blogPosts: [
    {
      id: 'blog-1',
      title: 'Progressive Overload: The Science Behind Building Real Strength',
      category: 'STRENGTH',
      excerpt:
        'Why adding small, consistent increments to your compound lifts beats random high-intensity workouts every single week.',
      content:
        'Strength adaptation happens when your muscles and nervous system are challenged slightly beyond what they are used to.\n\nInstead of changing exercises every session, track your top 4 compound lifts (squat, bench press, deadlift, overhead press) for 8–12 weeks. Aim to add either 1–2 reps or 2.5 kg whenever you hit the top of your rep range with clean form.\n\nPair this with 7–8 hours of sleep and at least 1.6g–2.0g of protein per kg of bodyweight for steady, injury-free progress.',
      imageUrl:
        'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1000&q=80',
      readTime: '4 min read',
      publishedAt: '2026-12-01',
      author: 'Coach Vikram Rathore',
      isPublished: true,
    },
    {
      id: 'blog-2',
      title: 'High-Protein Indian Diet Guide for Fat Loss Without Losing Muscle',
      category: 'NUTRITION',
      excerpt:
        'Practical everyday Indian meals—paneer, soya chunks, eggs, dal, and curd—structured for a sustainable calorie deficit.',
      content:
        'Fat loss does not require bland boiled food or expensive supplements. The key is hitting a modest 300–400 kcal deficit while keeping protein high enough to preserve lean muscle.\n\nSample daily structure:\n• Breakfast: 3 egg whites + 2 whole eggs or 150g paneer bhurji with 2 multigrain rotis\n• Lunch: 150g grilled chicken/tofu or 50g soya chunks + dal + salad + controlled rice\n• Pre-workout: Black coffee + 1 banana\n• Dinner: Paneer/chicken tikka + sautéed veggies\n\nStay hydrated (3.5L water/day) and aim for 8,000+ daily steps alongside 4 strength sessions.',
      imageUrl:
        'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=80',
      readTime: '5 min read',
      publishedAt: '2026-12-05',
      author: 'Coach Ananya Verma',
      isPublished: true,
    },
    {
      id: 'blog-3',
      title: '5 Warm-Up Mobility Drills Before Heavy Squat & Deadlift Days',
      category: 'TRAINING',
      excerpt:
        'Spend 8 minutes on ankle dorsiflexion, thoracic rotation, and hip openers to lift heavier and protect your lower back.',
      content:
        'Jumping straight onto a loaded barbell with stiff hips and ankles forces your lower back to compensate.\n\nRun this 8-minute sequence before every lower-body day:\n1. 90/90 Hip Switches (10 reps/side)\n2. World’s Greatest Stretch with thoracic reach (6 reps/side)\n3. Banded Ankle Mobilizations (12 reps/side)\n4. Glute Bridges with 2-sec pause (15 reps)\n5. Empty-barbell tempo squats (2 sets of 8 reps)\n\nYou will immediately feel deeper squat depth and stronger bracing.',
      imageUrl:
        'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1000&q=80',
      readTime: '3 min read',
      publishedAt: '2026-12-10',
      author: 'Coach Kabir Malhotra',
      isPublished: true,
    },
  ],
};

export function mergeLandingConfig(
  partial?: Partial<LandingPageConfig> | null
): LandingPageConfig {
  if (!partial) return DEFAULT_LANDING_CONFIG;
  return {
    brand: {
      ...DEFAULT_LANDING_CONFIG.brand,
      ...(partial.brand || {}),
      navLinks: partial.brand?.navLinks?.length
        ? partial.brand.navLinks
        : DEFAULT_LANDING_CONFIG.brand.navLinks,
      socials: {
        ...DEFAULT_LANDING_CONFIG.brand.socials,
        ...(partial.brand?.socials || {}),
      },
    },
    heroSlides:
      partial.heroSlides && partial.heroSlides.length > 0
        ? partial.heroSlides
        : DEFAULT_LANDING_CONFIG.heroSlides,
    whyChoose: {
      ...DEFAULT_LANDING_CONFIG.whyChoose,
      ...(partial.whyChoose || {}),
      items:
        partial.whyChoose?.items && partial.whyChoose.items.length > 0
          ? partial.whyChoose.items
          : DEFAULT_LANDING_CONFIG.whyChoose.items,
    },
    classes: {
      ...DEFAULT_LANDING_CONFIG.classes,
      ...(partial.classes || {}),
      items:
        partial.classes?.items && partial.classes.items.length > 0
          ? partial.classes.items
          : DEFAULT_LANDING_CONFIG.classes.items,
    },
    banner: {
      ...DEFAULT_LANDING_CONFIG.banner,
      ...(partial.banner || {}),
    },
    pricing: {
      ...DEFAULT_LANDING_CONFIG.pricing,
      ...(partial.pricing || {}),
      items:
        partial.pricing?.items && partial.pricing.items.length > 0
          ? partial.pricing.items
          : DEFAULT_LANDING_CONFIG.pricing.items,
    },
    gallery: {
      items:
        partial.gallery?.items && partial.gallery.items.length > 0
          ? partial.gallery.items
          : DEFAULT_LANDING_CONFIG.gallery.items,
    },
    team: {
      ...DEFAULT_LANDING_CONFIG.team,
      ...(partial.team || {}),
      members:
        partial.team?.members && partial.team.members.length > 0
          ? partial.team.members
          : DEFAULT_LANDING_CONFIG.team.members,
    },
    contact: {
      ...DEFAULT_LANDING_CONFIG.contact,
      ...(partial.contact || {}),
      phones:
        partial.contact?.phones && partial.contact.phones.length > 0
          ? partial.contact.phones
          : DEFAULT_LANDING_CONFIG.contact.phones,
    },
    footer: {
      ...DEFAULT_LANDING_CONFIG.footer,
      ...(partial.footer || {}),
      usefulLinks:
        partial.footer?.usefulLinks && partial.footer.usefulLinks.length > 0
          ? partial.footer.usefulLinks
          : DEFAULT_LANDING_CONFIG.footer.usefulLinks,
      supportLinks:
        partial.footer?.supportLinks && partial.footer.supportLinks.length > 0
          ? partial.footer.supportLinks
          : DEFAULT_LANDING_CONFIG.footer.supportLinks,
      tips:
        partial.footer?.tips && partial.footer.tips.length > 0
          ? partial.footer.tips
          : DEFAULT_LANDING_CONFIG.footer.tips,
    },
    blogPosts:
      partial.blogPosts && partial.blogPosts.length > 0
        ? partial.blogPosts
        : DEFAULT_LANDING_CONFIG.blogPosts,
  };
}
