'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  Bike,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Flame,
  HeartPulse,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Utensils,
  X,
  ZoomIn,
} from 'lucide-react';

function SocialIcon({ name }: { name: 'facebook' | 'twitter' | 'youtube' | 'instagram' }) {
  switch (name) {
    case 'facebook':
      return (
        <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2z" />
        </svg>
      );
    case 'twitter':
      return (
        <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18.2 2H21l-6.6 7.5L22 22h-6l-4.7-6.2L5.9 22H3.1l7-8L2 2h6.1l4.3 5.6L18.2 2zm-1.1 18h1.7L7 3.9H5.2L17.1 20z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M23 7s-.2-1.6-.9-2.3c-.9-.9-1.9-.9-2.4-1C16.3 3.5 12 3.5 12 3.5s-4.3 0-7.7.2c-.5.1-1.5.1-2.4 1C1.2 5.4 1 7 1 7S.8 8.9.8 10.8v1.8C.8 14.5 1 16.4 1 16.4s.2 1.6.9 2.3c.9.9 2.1.9 2.6 1 1.9.2 7.5.2 7.5.2s4.3 0 7.7-.2c.5-.1 1.5-.1 2.4-1 .7-.7.9-2.3.9-2.3s.2-1.9.2-3.8v-1.8C23.2 8.9 23 7 23 7zM9.7 14.7V8.5l6.2 3.1-6.2 3.1z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
        </svg>
      );
  }
}
import type { GymPackage, LandingPageConfig, WhyChooseIcon } from '@/lib/types';
import { ThreeHeroCanvas } from './ThreeHeroCanvas';
import { AuthCard } from './AuthCard';

interface GymLifeLandingProps {
  config: LandingPageConfig;
  packages: GymPackage[];
  isDemo: boolean;
}

function renderWhyIcon(icon: WhyChooseIcon) {
  const cls = 'h-9 w-9 transition-colors duration-300';
  switch (icon) {
    case 'bike':
      return <Bike className={cls} />;
    case 'nutrition':
      return <Utensils className={cls} />;
    case 'dumbbell':
      return <Dumbbell className={cls} />;
    case 'heart':
      return <HeartPulse className={cls} />;
    case 'shield':
      return <ShieldCheck className={cls} />;
    case 'flame':
      return <Flame className={cls} />;
    default:
      return <Dumbbell className={cls} />;
  }
}

function renderHighlightedHeadline(headline: string, highlightWord: string) {
  if (!highlightWord.trim()) return headline;
  const idx = headline.toUpperCase().indexOf(highlightWord.toUpperCase());
  if (idx === -1) return headline;
  const before = headline.slice(0, idx);
  const match = headline.slice(idx, idx + highlightWord.length);
  const after = headline.slice(idx + highlightWord.length);
  return (
    <>
      {before}
      <span className="text-[#f36100]">{match}</span>
      {after}
    </>
  );
}

export function GymLifeLanding({ config, packages, isDemo }: GymLifeLandingProps) {
  const [heroIdx, setHeroIdx] = useState(0);
  const [teamPage, setTeamPage] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const openAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
    setMobileMenuOpen(false);
  };

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  const bannerRef = useRef<HTMLElement>(null);
  const { scrollYProgress: bannerScroll } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });
  const bannerY = useTransform(bannerScroll, [0, 1], ['-12%', '12%']);

  const slides = config.heroSlides;
  const currentSlide = slides[heroIdx % slides.length] || slides[0];

  const teamMembers = config.team.members;
  const teamTotalPages = Math.max(1, Math.ceil(teamMembers.length / 3));
  const visibleTeam = teamMembers.slice(
    (teamPage % teamTotalPages) * 3,
    (teamPage % teamTotalPages) * 3 + 3
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handleLinkClick = (href: string, e?: React.MouseEvent, label?: string) => {
    if (href === '#register-modal') {
      e?.preventDefault();
      openAuth('register');
      return;
    }
    if (href === '#auth-modal') {
      e?.preventDefault();
      const isRegister = Boolean(
        label && /register|join|appointment|enroll/i.test(label)
      );
      openAuth(isRegister ? 'register' : 'login');
      return;
    }
    setMobileMenuOpen(false);
  };

  // Search filter across classes and team
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const searchResults = normalizedQuery
    ? [
        ...config.classes.items
          .filter(
            (c) =>
              c.title.toLowerCase().includes(normalizedQuery) ||
              c.category.toLowerCase().includes(normalizedQuery)
          )
          .map((c) => ({ label: `Class: ${c.title} (${c.category})`, href: '#classes' })),
        ...config.team.members
          .filter(
            (m) =>
              m.name.toLowerCase().includes(normalizedQuery) ||
              m.role.toLowerCase().includes(normalizedQuery)
          )
          .map((m) => ({ label: `Coach: ${m.name} (${m.role})`, href: '#team' })),
      ]
    : [];

  return (
    <div className="font-mulish min-h-screen bg-[#151515] text-white selection:bg-[#f36100] selection:text-white">
      {/* Top Scroll Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 z-50 h-[3px] origin-left bg-[#f36100]"
      />

      {/* Header Navigation */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-[background-color,padding] duration-300 ${
          scrolled
            ? 'bg-[#0a0a0a] py-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.65)]'
            : 'bg-gradient-to-b from-black/80 via-black/40 to-transparent py-6 lg:py-8'
        }`}
      >
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-10">
          {/* Logo */}
          <Link href="#home" className="flex items-center gap-2.5 group">
            {config.brand.logoUrl ? (
              <img
                src={config.brand.logoUrl}
                alt={config.brand.name}
                className="h-10 w-auto object-contain"
              />
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#f36100] text-white transition-transform duration-300 group-hover:scale-105">
                  <Dumbbell className="h-5 w-5" />
                </div>
                <span className="font-oswald text-2xl font-bold tracking-wider uppercase text-white">
                  {config.brand.name}{' '}
                  <span className="text-[#f36100]">{config.brand.accentWord}</span>
                </span>
              </div>
            )}
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Main menu" className="hidden items-center gap-7 lg:flex">
            {config.brand.navLinks.map((link, idx) => (
              <a
                key={`${link.label}-${idx}`}
                href={link.href}
                onClick={(e) => handleLinkClick(link.href, e)}
                className={`font-oswald relative text-[15px] font-medium tracking-[1px] uppercase transition-colors hover:text-[#f36100] ${
                  idx === 0 ? 'text-[#f36100]' : 'text-white'
                }`}
              >
                {idx === 0 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-[-4px] right-[-4px] h-[2px] -translate-y-1/2 -rotate-[20deg] bg-[#f36100]"
                  />
                )}
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Utility Controls */}
          <div className="hidden items-center gap-4 lg:flex">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="text-white/90 transition-colors hover:text-[#f36100]"
            >
              <Search className="h-4 w-4" />
            </button>
            <span className="h-4 w-[1px] bg-white/30" />
            <div className="flex items-center gap-3 text-white/90">
              {config.brand.socials.facebook && (
                <a
                  href={config.brand.socials.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="transition-colors hover:text-[#f36100]"
                >
                  <SocialIcon name="facebook" />
                </a>
              )}
              {config.brand.socials.twitter && (
                <a
                  href={config.brand.socials.twitter}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Twitter"
                  className="transition-colors hover:text-[#f36100]"
                >
                  <SocialIcon name="twitter" />
                </a>
              )}
              {config.brand.socials.youtube && (
                <a
                  href={config.brand.socials.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="transition-colors hover:text-[#f36100]"
                >
                  <SocialIcon name="youtube" />
                </a>
              )}
              {config.brand.socials.instagram && (
                <a
                  href={config.brand.socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="transition-colors hover:text-[#f36100]"
                >
                  <SocialIcon name="instagram" />
                </a>
              )}
            </div>
            <div className="ml-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => openAuth('login')}
                className="font-oswald border border-white/25 bg-white/5 px-3.5 py-2 text-xs font-bold tracking-[1.2px] uppercase text-white transition-colors hover:border-[#f36100] hover:text-[#f36100]"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => openAuth('register')}
                className="font-oswald bg-[#f36100] px-4 py-2 text-xs font-bold tracking-[1.2px] uppercase text-white transition-colors hover:bg-[#bf4b00]"
              >
                Register
              </button>
            </div>
          </div>

          {/* Mobile Hamburger */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => openAuth('login')}
              className="font-oswald border border-white/25 px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => openAuth('register')}
              className="font-oswald bg-[#f36100] px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white"
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="border border-white/25 p-2 text-white"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#0a0a0a] px-6 py-5 lg:hidden">
            <div className="flex flex-col gap-3">
              {config.brand.navLinks.map((link, idx) => (
                <a
                  key={`${link.label}-${idx}`}
                  href={link.href}
                  onClick={(e) => handleLinkClick(link.href, e)}
                  className="font-oswald text-base font-medium uppercase tracking-wider text-white hover:text-[#f36100]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION + THREE.JS 3D CANVAS */}
      <section
        id="home"
        className="relative flex min-h-[680px] h-[92vh] max-h-[1040px] w-full items-center overflow-hidden bg-[#0a0a0a]"
      >
        {/* Background Slide Image */}
        <motion.div
          key={currentSlide.id + currentSlide.imageUrl}
          initial={{ opacity: 0.35, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${currentSlide.imageUrl})` }}
        />
        {/* Dark atmospheric gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/80" />

        {/* Interactive Three.js 3D WebGL Layer */}
        <ThreeHeroCanvas
          enabled={config.brand.enableThreeJs}
          intensity={config.brand.threeJsIntensity}
        />

        {/* Left/Right Carousel Controls */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => setHeroIdx((prev) => (prev - 1 + slides.length) % slides.length)}
              className="absolute left-4 top-1/2 z-30 flex h-[46px] w-[46px] -translate-y-1/2 items-center justify-center bg-[#ffffff1a] text-[#a9a9a9] transition-colors hover:bg-[#f36100] hover:text-white sm:left-8"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setHeroIdx((prev) => (prev + 1) % slides.length)}
              className="absolute right-4 top-1/2 z-30 flex h-[46px] w-[46px] -translate-y-1/2 items-center justify-center bg-[#ffffff1a] text-[#a9a9a9] transition-colors hover:bg-[#f36100] hover:text-white sm:right-8"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Hero Text Content (Right-aligned like GymLife) */}
        <div className="relative z-20 mx-auto w-full max-w-[1200px] px-6 pt-24 sm:px-10">
          <div className="ml-auto max-w-[600px] text-left">
            <motion.span
              key={`eyebrow-${currentSlide.id}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="font-mulish mb-4 block text-sm font-bold tracking-[6px] uppercase text-white sm:text-lg"
            >
              {currentSlide.eyebrow}
            </motion.span>
            <motion.h1
              key={`head-${currentSlide.id}`}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="font-oswald mb-8 text-5xl font-bold uppercase leading-[1.08] text-white sm:text-7xl lg:text-[80px] lg:leading-[90px]"
            >
              {renderHighlightedHeadline(currentSlide.headline, currentSlide.highlightWord)}
            </motion.h1>
            <motion.div
              key={`cta-${currentSlide.id}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-wrap items-center gap-4"
            >
              <a
                href={currentSlide.ctaHref}
                onClick={(e) => handleLinkClick(currentSlide.ctaHref, e, currentSlide.ctaText)}
                className="font-oswald inline-block bg-[#bf4b00] px-8 py-4 text-sm font-bold tracking-[1.5px] uppercase text-white transition-all duration-300 hover:bg-[#f36100] hover:shadow-[0_0_25px_rgba(243,97,0,0.45)]"
              >
                {currentSlide.ctaText}
              </a>
              <button
                type="button"
                onClick={() => openAuth('register')}
                className="font-oswald inline-flex items-center gap-2 border-2 border-[#f36100] bg-transparent px-7 py-3.5 text-sm font-bold tracking-[1.5px] uppercase text-white transition-colors hover:bg-[#f36100]"
              >
                <Sparkles className="h-4 w-4" />
                {isDemo ? 'Try Live Demo' : 'Join Now'}
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US SECTION (#0a0a0a) */}
      <section id="why-us" className="bg-[#0a0a0a] py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="mb-14 text-center"
          >
            <span className="font-mulish mb-2 block text-sm font-bold tracking-[2px] uppercase text-[#f36100]">
              {config.whyChoose.eyebrow}
            </span>
            <h2 className="font-oswald text-3xl font-semibold uppercase text-white sm:text-[32px]">
              {config.whyChoose.title}
            </h2>
          </motion.div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {config.whyChoose.items.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="group text-center"
              >
                <div className="mx-auto mb-6 flex h-[90px] w-[90px] items-center justify-center rounded-full bg-[#ffffff1a] text-[#f36100] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#f36100] group-hover:text-white group-hover:shadow-[0_0_24px_rgba(243,97,0,0.4)]">
                  {renderWhyIcon(item.icon)}
                </div>
                <h4 className="font-oswald mb-3 text-[22px] font-semibold text-white">
                  {item.title}
                </h4>
                <p className="text-sm leading-6 text-[#a9a9a9]">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* OUR CLASSES SECTION (#151515) */}
      <section id="classes" className="bg-[#151515] py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="mb-14 text-center"
          >
            <span className="font-mulish mb-2 block text-sm font-bold tracking-[2px] uppercase text-[#f36100]">
              {config.classes.eyebrow}
            </span>
            <h2 className="font-oswald text-3xl font-semibold uppercase text-white sm:text-[32px]">
              {config.classes.title}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-6">
            {config.classes.items.map((cls, idx) => {
              const spanClass = cls.wide ? 'md:col-span-3' : 'md:col-span-2';
              return (
                <motion.div
                  key={cls.id}
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: (idx % 3) * 0.1 }}
                  className={`group overflow-hidden bg-[#0a0a0a] ${spanClass}`}
                >
                  <div className="relative h-[260px] overflow-hidden sm:h-[290px]">
                    <img
                      src={cls.imageUrl}
                      alt={cls.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  {/* Diagonal -5deg slanted transition footer */}
                  <div className="relative -mt-6 bg-[#0a0a0a] px-7 pb-7 pt-6">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-4 left-[-10px] right-[-10px] h-9 -rotate-[4deg] border-t-4 border-[#464646] bg-[#0a0a0a]"
                    />
                    <div className="relative z-10 flex items-end justify-between gap-4">
                      <div>
                        <span className="font-mulish mb-1 block text-xs font-bold tracking-[1.5px] uppercase text-[#f36100]">
                          {cls.category}
                        </span>
                        <h5
                          className={`font-oswald font-semibold uppercase text-white ${
                            cls.wide ? 'text-[26px]' : 'text-[20px]'
                          }`}
                        >
                          {cls.title}
                        </h5>
                      </div>
                      <a
                        href={cls.href}
                        onClick={(e) => handleLinkClick(cls.href, e)}
                        aria-label={`View ${cls.title}`}
                        className="flex h-[46px] w-[46px] shrink-0 items-center justify-center bg-[#ffffff1a] text-white transition-colors duration-300 hover:bg-[#f36100]"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* REGISTRATION / APPOINTMENT BANNER (with scroll parallax) */}
      <section
        ref={bannerRef}
        className="relative flex h-[480px] items-center justify-center overflow-hidden bg-[#0a0a0a] sm:h-[550px]"
      >
        <motion.div
          style={{ y: bannerY }}
          className="absolute -inset-12 bg-cover bg-center"
          aria-hidden="true"
        >
          <div
            className="h-full w-full bg-cover bg-center"
            style={{ backgroundImage: `url(${config.banner.imageUrl})` }}
          />
        </motion.div>
        <div className="absolute inset-0 bg-black/65" />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 mx-auto max-w-[850px] px-4 text-center"
        >
          <h2 className="font-oswald mb-4 text-3xl font-bold uppercase text-white sm:text-5xl">
            {config.banner.title}
          </h2>
          <p className="font-mulish mb-9 text-base font-bold tracking-[2px] uppercase text-[#c4c4c4] sm:text-xl">
            {config.banner.subtitle}
          </p>
          <a
            href={config.banner.ctaHref}
            onClick={(e) => handleLinkClick(config.banner.ctaHref, e, config.banner.ctaText)}
            className="font-oswald inline-block border-2 border-[#f36100] bg-transparent px-9 py-3.5 text-sm font-bold tracking-[1.5px] uppercase text-white transition-colors duration-300 hover:bg-[#f36100]"
          >
            {config.banner.ctaText}
          </a>
        </motion.div>
      </section>

      {/* PHOTO GALLERY MOSAIC (#151515) */}
      <section id="gallery" className="bg-[#151515] pb-20">
        <div className="grid grid-cols-1 gap-[10px] md:grid-cols-4">
          {config.gallery.items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: (idx % 3) * 0.08 }}
              onClick={() => setLightboxIdx(idx)}
              className={`group relative h-[320px] cursor-pointer overflow-hidden bg-[#0a0a0a] sm:h-[420px] ${
                item.wide ? 'md:col-span-2' : 'md:col-span-1'
              }`}
            >
              <img
                src={item.imageUrl}
                alt={item.caption}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <ZoomIn className="h-11 w-11 text-[#f36100]" />
                {item.caption && (
                  <span className="font-oswald mt-2 text-sm uppercase tracking-wider text-white">
                    {item.caption}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* OUR TEAM CAROUSEL (#151515) */}
      <section id="team" className="bg-[#151515] py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="mb-12 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
            >
              <span className="font-mulish mb-2 block text-sm font-bold tracking-[2px] uppercase text-[#f36100]">
                {config.team.eyebrow}
              </span>
              <h2 className="font-oswald text-3xl font-semibold uppercase text-white sm:text-[32px]">
                {config.team.title}
              </h2>
            </motion.div>

            <a
              href={config.team.ctaHref}
              onClick={(e) => handleLinkClick(config.team.ctaHref, e, config.team.ctaText)}
              className="font-oswald inline-block border-2 border-[#f36100] px-7 py-3 text-sm font-bold tracking-[1.5px] uppercase text-white transition-colors hover:bg-[#f36100]"
            >
              {config.team.ctaText}
            </a>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {visibleTeam.map((member, idx) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="group relative h-[430px] overflow-hidden bg-[#252525]"
              >
                <img
                  src={member.imageUrl}
                  alt={member.name}
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                {/* Slanted hover nameplate */}
                <div className="absolute bottom-0 left-0 right-0 translate-y-full bg-[#0a0a0a] px-6 py-5 text-center transition-transform duration-300 group-hover:translate-y-0">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-4 left-[-10px] right-[-10px] h-8 -rotate-[4deg] border-t-4 border-[#464646] bg-[#0a0a0a]"
                  />
                  <div className="relative z-10">
                    <h4 className="font-oswald text-xl font-semibold text-white">
                      {member.name}
                    </h4>
                    <span className="font-mulish text-xs font-bold tracking-[1.5px] uppercase text-[#aaaaaa]">
                      {member.role}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Slanted dash pagination */}
          {teamTotalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              {Array.from({ length: teamTotalPages }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Team page ${idx + 1}`}
                  onClick={() => setTeamPage(idx)}
                  className={`h-[4px] w-[22px] -skew-y-[5deg] transition-colors ${
                    teamPage % teamTotalPages === idx ? 'bg-[#f36100]' : 'bg-[#5c5c5c]'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* GET IN TOUCH BAR (#0a0a0a) */}
      <section id="contact" className="bg-[#0a0a0a] py-10">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-4 sm:px-6 md:grid-cols-3">
          <div className="flex items-center gap-5">
            <div className="flex h-[65px] w-[65px] shrink-0 items-center justify-center rounded-full bg-[#f36100] text-white">
              <MapPin className="h-6 w-6" />
            </div>
            <p className="text-sm leading-relaxed text-white">{config.contact.address}</p>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex h-[65px] w-[65px] shrink-0 items-center justify-center rounded-full bg-[#f36100] text-white">
              <Phone className="h-6 w-6" />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-white">
              {config.contact.phones.map((ph, i) => (
                <span key={i}>
                  {ph}
                  {i < config.contact.phones.length - 1 && (
                    <span className="ml-2 text-white/30">|</span>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex h-[65px] w-[65px] shrink-0 items-center justify-center rounded-full bg-[#f36100] text-white">
              <Mail className="h-6 w-6" />
            </div>
            <p className="text-sm text-white">{config.contact.email}</p>
          </div>
        </div>
      </section>

      {/* FOOTER (#000000) */}
      <footer className="bg-black pt-16 pb-8">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Col 1: Brand / About */}
            <div className="lg:col-span-4">
              <div className="mb-5 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#f36100] text-white">
                  <Dumbbell className="h-5 w-5" />
                </div>
                <span className="font-oswald text-2xl font-bold tracking-wider uppercase text-white">
                  {config.brand.name}{' '}
                  <span className="text-[#f36100]">{config.brand.accentWord}</span>
                </span>
              </div>
              <p className="mb-6 text-sm leading-6 text-[#c4c4c4]">
                {config.footer.aboutText}
              </p>
              <div className="flex items-center gap-4 text-[#c4c4c4]">
                {config.brand.socials.facebook && (
                  <a href={config.brand.socials.facebook} target="_blank" rel="noreferrer" className="hover:text-[#f36100]">
                    <SocialIcon name="facebook" />
                  </a>
                )}
                {config.brand.socials.twitter && (
                  <a href={config.brand.socials.twitter} target="_blank" rel="noreferrer" className="hover:text-[#f36100]">
                    <SocialIcon name="twitter" />
                  </a>
                )}
                {config.brand.socials.youtube && (
                  <a href={config.brand.socials.youtube} target="_blank" rel="noreferrer" className="hover:text-[#f36100]">
                    <SocialIcon name="youtube" />
                  </a>
                )}
                {config.brand.socials.instagram && (
                  <a href={config.brand.socials.instagram} target="_blank" rel="noreferrer" className="hover:text-[#f36100]">
                    <SocialIcon name="instagram" />
                  </a>
                )}
                {config.brand.socials.email && (
                  <a href={`mailto:${config.brand.socials.email}`} className="hover:text-[#f36100]">
                    <Mail className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Col 2: Useful links */}
            <div className="lg:col-span-2">
              <h4 className="font-oswald mb-5 text-xl font-semibold text-white">
                Useful links
              </h4>
              <ul className="space-y-2.5 text-sm text-[#c4c4c4]">
                {config.footer.usefulLinks.map((l, i) => (
                  <li key={i}>
                    <a
                      href={l.href}
                      onClick={(e) => handleLinkClick(l.href, e)}
                      className="transition-colors hover:text-[#f36100]"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: Support */}
            <div className="lg:col-span-2">
              <h4 className="font-oswald mb-5 text-xl font-semibold text-white">
                Support
              </h4>
              <ul className="space-y-2.5 text-sm text-[#c4c4c4]">
                {config.footer.supportLinks.map((l, i) => (
                  <li key={i}>
                    <a
                      href={l.href}
                      onClick={(e) => handleLinkClick(l.href, e)}
                      className="transition-colors hover:text-[#f36100]"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4: Tips & Guides */}
            <div className="lg:col-span-4">
              <h4 className="font-oswald mb-5 text-xl font-semibold text-white">
                Tips &amp; Guides
              </h4>
              <div className="divide-y divide-[#1a1a1a]">
                {config.footer.tips.map((tip) => (
                  <div key={tip.id} className="py-3 first:pt-0 last:pb-0">
                    <a
                      href={tip.href}
                      className="font-oswald block text-base font-medium leading-snug text-[#c4c4c4] transition-colors hover:text-[#f36100]"
                    >
                      {tip.title}
                    </a>
                    <span className="mt-1 block text-xs text-[#8c8c8c]">{tip.meta}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-[#1a1a1a] pt-6 text-center text-sm text-[#c4c4c4]">
            {config.footer.copyrightText}
          </div>
        </div>
      </footer>

      {/* SEARCH OVERLAY MODAL */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 px-6">
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="mb-12 flex h-12 w-12 items-center justify-center rounded-full bg-[#333333] text-white transition-colors hover:bg-[#f36100]"
          >
            <X className="h-5 w-5" />
          </button>
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search classes, plans, coaches..."
            className="font-oswald w-full max-w-[500px] border-b-2 border-[#333333] bg-transparent pb-3 text-center text-2xl text-white placeholder-[#666] focus:border-[#f36100] focus:outline-none sm:text-3xl"
          />
          {searchResults.length > 0 && (
            <div className="mt-6 w-full max-w-[500px] space-y-2">
              {searchResults.map((res, i) => (
                <a
                  key={i}
                  href={res.href}
                  onClick={() => setSearchOpen(false)}
                  className="block border border-[#252525] bg-[#151515] px-4 py-2.5 text-sm text-white hover:border-[#f36100]"
                >
                  {res.label}
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* GALLERY LIGHTBOX MODAL */}
      {lightboxIdx !== null && config.gallery.items[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            aria-label="Close lightbox"
            onClick={() => setLightboxIdx(null)}
            className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-[#333333] text-white hover:bg-[#f36100]"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className="max-h-[85vh] max-w-4xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={config.gallery.items[lightboxIdx].imageUrl}
              alt={config.gallery.items[lightboxIdx].caption}
              className="max-h-[78vh] w-auto object-contain"
            />
            {config.gallery.items[lightboxIdx].caption && (
              <p className="font-oswald mt-3 text-center text-lg uppercase tracking-wider text-white">
                {config.gallery.items[lightboxIdx].caption}
              </p>
            )}
          </div>
        </div>
      )}

      {/* MEMBER / ADMIN AUTH MODAL */}
      {authModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-[3px]"
          onClick={() => setAuthModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAuthModalOpen(false)}
              aria-label="Close login modal"
              className="absolute -top-3 -right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#f36100] text-white shadow-lg hover:bg-[#bf4b00]"
            >
              <X className="h-4 w-4" />
            </button>
            <AuthCard packages={packages} initialMode={authMode} />
          </div>
        </div>
      )}
    </div>
  );
}
