'use client';

import { useState } from 'react';
import type { LandingPageConfig, WhyChooseIcon } from '@/lib/types';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';

type CmsSection =
  | 'brand'
  | 'hero'
  | 'why'
  | 'classes'
  | 'banner'
  | 'pricing'
  | 'gallery'
  | 'team'
  | 'blog'
  | 'contact';

const SECTION_TABS: { key: CmsSection; label: string }[] = [
  { key: 'brand', label: 'Brand & 3D' },
  { key: 'hero', label: 'Hero Slides' },
  { key: 'why', label: 'Why Choose Us' },
  { key: 'classes', label: 'Classes' },
  { key: 'banner', label: 'CTA Banner' },
  { key: 'gallery', label: 'Gallery' },
  { key: 'team', label: 'Team' },
  { key: 'blog', label: 'Blog Posts' },
  { key: 'contact', label: 'Contact & Footer' },
];

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none';
const labelCls = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600';

export function LandingCmsEditor({
  initialConfig,
}: {
  initialConfig: LandingPageConfig;
}) {
  const [config, setConfig] = useState<LandingPageConfig>(initialConfig);
  const [section, setSection] = useState<CmsSection>('brand');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const saveConfig = async (reset = false) => {
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/landing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reset ? { reset: true } : { config }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'err', text: data.error || 'Failed to save landing config' });
      } else {
        setConfig(data.config);
        setStatusMsg({
          type: 'ok',
          text: reset
            ? 'Landing page reset to defaults.'
            : 'Landing page saved! Open Preview to see your changes live.',
        });
      }
    } catch {
      setStatusMsg({ type: 'err', text: 'Network error while saving.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Landing Page CMS</h2>
          <p className="text-xs text-slate-500">
            Edit every section, image, text, pricing card, team member, and Three.js 3D effect on the public landing page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/?preview=1"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Preview Landing Page
          </a>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveConfig(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveConfig(false)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#f36100] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#bf4b00] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Changes
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            statusMsg.type === 'ok'
              ? 'border-orange-500/30 bg-orange-500/15 text-orange-300'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Section Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {SECTION_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setSection(t.key)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              section === t.key
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Editor Body */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {/* 1. BRAND & 3D */}
        {section === 'brand' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls}>Brand Name</label>
                <input
                  className={inputCls}
                  value={config.brand.name}
                  onChange={(e) =>
                    setConfig({ ...config, brand: { ...config.brand, name: e.target.value } })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Accent Word (Orange)</label>
                <input
                  className={inputCls}
                  value={config.brand.accentWord}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      brand: { ...config.brand, accentWord: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Custom Logo URL (optional)</label>
                <input
                  className={inputCls}
                  placeholder="https://..."
                  value={config.brand.logoUrl}
                  onChange={(e) =>
                    setConfig({ ...config, brand: { ...config.brand, logoUrl: e.target.value } })
                  }
                />
              </div>
            </div>

            {/* Three.js controls */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-orange-600" />
                  <span className="text-sm font-bold text-slate-900">
                    Three.js 3D Hero Effect
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={config.brand.enableThreeJs}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          brand: { ...config.brand, enableThreeJs: e.target.checked },
                        })
                      }
                    />
                    Enabled
                  </label>
                  <select
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                    value={config.brand.threeJsIntensity}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        brand: {
                          ...config.brand,
                          threeJsIntensity: e.target.value as 'subtle' | 'medium' | 'high',
                        },
                      })
                    }
                  >
                    <option value="subtle">Subtle</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Nav Links */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className={labelCls}>Header Navigation Links</span>
                <button
                  type="button"
                  onClick={() =>
                    setConfig({
                      ...config,
                      brand: {
                        ...config.brand,
                        navLinks: [...config.brand.navLinks, { label: 'New Link', href: '#home' }],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Link
                </button>
              </div>
              <div className="space-y-2">
                {config.brand.navLinks.map((nav, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2">
                    <input
                      className={`${inputCls} col-span-5`}
                      value={nav.label}
                      onChange={(e) => {
                        const next = [...config.brand.navLinks];
                        next[i] = { ...next[i], label: e.target.value };
                        setConfig({ ...config, brand: { ...config.brand, navLinks: next } });
                      }}
                    />
                    <input
                      className={`${inputCls} col-span-6`}
                      value={nav.href}
                      onChange={(e) => {
                        const next = [...config.brand.navLinks];
                        next[i] = { ...next[i], href: e.target.value };
                        setConfig({ ...config, brand: { ...config.brand, navLinks: next } });
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = config.brand.navLinks.filter((_, idx) => idx !== i);
                        setConfig({ ...config, brand: { ...config.brand, navLinks: next } });
                      }}
                      className="col-span-1 flex items-center justify-center rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Social Links */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {(['facebook', 'twitter', 'youtube', 'instagram', 'email'] as const).map((k) => (
                <div key={k}>
                  <label className={labelCls}>Social: {k}</label>
                  <input
                    className={inputCls}
                    value={config.brand.socials[k]}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        brand: {
                          ...config.brand,
                          socials: { ...config.brand.socials, [k]: e.target.value },
                        },
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. HERO SLIDES */}
        {section === 'hero' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Hero Carousel Slides</h3>
              <button
                type="button"
                onClick={() =>
                  setConfig({
                    ...config,
                    heroSlides: [
                      ...config.heroSlides,
                      {
                        id: `hero-${Date.now()}`,
                        eyebrow: 'NEW SLIDE',
                        headline: 'BUILD YOUR BEST SELF',
                        highlightWord: 'BEST',
                        ctaText: 'GET STARTED',
                        ctaHref: '#pricing',
                        imageUrl: config.heroSlides[0]?.imageUrl || '',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-orange-400 hover:bg-orange-500/25"
              >
                <Plus className="h-3.5 w-3.5" /> Add Slide
              </button>
            </div>
            {config.heroSlides.map((slide, idx) => (
              <div key={slide.id} className="space-y-3 rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">Slide #{idx + 1}</span>
                  {config.heroSlides.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          heroSlides: config.heroSlides.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs font-semibold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Eyebrow</label>
                    <input
                      className={inputCls}
                      value={slide.eyebrow}
                      onChange={(e) => {
                        const next = [...config.heroSlides];
                        next[idx] = { ...next[idx], eyebrow: e.target.value };
                        setConfig({ ...config, heroSlides: next });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Headline</label>
                    <input
                      className={inputCls}
                      value={slide.headline}
                      onChange={(e) => {
                        const next = [...config.heroSlides];
                        next[idx] = { ...next[idx], headline: e.target.value };
                        setConfig({ ...config, heroSlides: next });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Highlight Word (Orange)</label>
                    <input
                      className={inputCls}
                      value={slide.highlightWord}
                      onChange={(e) => {
                        const next = [...config.heroSlides];
                        next[idx] = { ...next[idx], highlightWord: e.target.value };
                        setConfig({ ...config, heroSlides: next });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>CTA Text</label>
                    <input
                      className={inputCls}
                      value={slide.ctaText}
                      onChange={(e) => {
                        const next = [...config.heroSlides];
                        next[idx] = { ...next[idx], ctaText: e.target.value };
                        setConfig({ ...config, heroSlides: next });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>CTA Link (use #auth-modal for Login)</label>
                    <input
                      className={inputCls}
                      value={slide.ctaHref}
                      onChange={(e) => {
                        const next = [...config.heroSlides];
                        next[idx] = { ...next[idx], ctaHref: e.target.value };
                        setConfig({ ...config, heroSlides: next });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Background Image URL</label>
                    <input
                      className={inputCls}
                      value={slide.imageUrl}
                      onChange={(e) => {
                        const next = [...config.heroSlides];
                        next[idx] = { ...next[idx], imageUrl: e.target.value };
                        setConfig({ ...config, heroSlides: next });
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 3. WHY CHOOSE US */}
        {section === 'why' && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Eyebrow</label>
                <input
                  className={inputCls}
                  value={config.whyChoose.eyebrow}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      whyChoose: { ...config.whyChoose, eyebrow: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Section Title</label>
                <input
                  className={inputCls}
                  value={config.whyChoose.title}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      whyChoose: { ...config.whyChoose, title: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {config.whyChoose.items.map((item, idx) => (
                <div key={item.id} className="space-y-2.5 rounded-xl border border-slate-200 p-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelCls}>Icon</label>
                      <select
                        className={inputCls}
                        value={item.icon}
                        onChange={(e) => {
                          const next = [...config.whyChoose.items];
                          next[idx] = { ...next[idx], icon: e.target.value as WhyChooseIcon };
                          setConfig({
                            ...config,
                            whyChoose: { ...config.whyChoose, items: next },
                          });
                        }}
                      >
                        <option value="bike">Bike / Cardio</option>
                        <option value="nutrition">Nutrition</option>
                        <option value="dumbbell">Dumbbell</option>
                        <option value="heart">Heart / Health</option>
                        <option value="shield">Shield</option>
                        <option value="flame">Flame</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Title</label>
                      <input
                        className={inputCls}
                        value={item.title}
                        onChange={(e) => {
                          const next = [...config.whyChoose.items];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setConfig({
                            ...config,
                            whyChoose: { ...config.whyChoose, items: next },
                          });
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={item.description}
                      onChange={(e) => {
                        const next = [...config.whyChoose.items];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setConfig({
                          ...config,
                          whyChoose: { ...config.whyChoose, items: next },
                        });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. CLASSES */}
        {section === 'classes' && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Eyebrow</label>
                <input
                  className={inputCls}
                  value={config.classes.eyebrow}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      classes: { ...config.classes, eyebrow: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Section Title</label>
                <input
                  className={inputCls}
                  value={config.classes.title}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      classes: { ...config.classes, title: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setConfig({
                    ...config,
                    classes: {
                      ...config.classes,
                      items: [
                        ...config.classes.items,
                        {
                          id: `cls-${Date.now()}`,
                          category: 'TRAINING',
                          title: 'New Class',
                          imageUrl: config.classes.items[0]?.imageUrl || '',
                          href: '#pricing',
                          wide: false,
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-orange-400 hover:bg-orange-500/25"
              >
                <Plus className="h-3.5 w-3.5" /> Add Class
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {config.classes.items.map((cls, idx) => (
                <div key={cls.id} className="space-y-2.5 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={Boolean(cls.wide)}
                        onChange={(e) => {
                          const next = [...config.classes.items];
                          next[idx] = { ...next[idx], wide: e.target.checked };
                          setConfig({ ...config, classes: { ...config.classes, items: next } });
                        }}
                      />
                      Wide Card (50% row)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          classes: {
                            ...config.classes,
                            items: config.classes.items.filter((_, i) => i !== idx),
                          },
                        })
                      }
                      className="text-xs font-semibold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelCls}>Category</label>
                      <input
                        className={inputCls}
                        value={cls.category}
                        onChange={(e) => {
                          const next = [...config.classes.items];
                          next[idx] = { ...next[idx], category: e.target.value };
                          setConfig({ ...config, classes: { ...config.classes, items: next } });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Title</label>
                      <input
                        className={inputCls}
                        value={cls.title}
                        onChange={(e) => {
                          const next = [...config.classes.items];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setConfig({ ...config, classes: { ...config.classes, items: next } });
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Image URL</label>
                    <input
                      className={inputCls}
                      value={cls.imageUrl}
                      onChange={(e) => {
                        const next = [...config.classes.items];
                        next[idx] = { ...next[idx], imageUrl: e.target.value };
                        setConfig({ ...config, classes: { ...config.classes, items: next } });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. BANNER */}
        {section === 'banner' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Banner Headline</label>
              <input
                className={inputCls}
                value={config.banner.title}
                onChange={(e) =>
                  setConfig({ ...config, banner: { ...config.banner, title: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelCls}>Banner Subtitle</label>
              <input
                className={inputCls}
                value={config.banner.subtitle}
                onChange={(e) =>
                  setConfig({ ...config, banner: { ...config.banner, subtitle: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelCls}>CTA Button Text</label>
              <input
                className={inputCls}
                value={config.banner.ctaText}
                onChange={(e) =>
                  setConfig({ ...config, banner: { ...config.banner, ctaText: e.target.value } })
                }
              />
            </div>
            <div>
              <label className={labelCls}>CTA Link</label>
              <input
                className={inputCls}
                value={config.banner.ctaHref}
                onChange={(e) =>
                  setConfig({ ...config, banner: { ...config.banner, ctaHref: e.target.value } })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Background Image URL</label>
              <input
                className={inputCls}
                value={config.banner.imageUrl}
                onChange={(e) =>
                  setConfig({ ...config, banner: { ...config.banner, imageUrl: e.target.value } })
                }
              />
            </div>
          </div>
        )}

        {/* 6. PRICING */}
        {section === 'pricing' && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls}>Eyebrow</label>
                <input
                  className={inputCls}
                  value={config.pricing.eyebrow}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      pricing: { ...config.pricing, eyebrow: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Section Title</label>
                <input
                  className={inputCls}
                  value={config.pricing.title}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      pricing: { ...config.pricing, title: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Currency Symbol</label>
                <input
                  className={inputCls}
                  value={config.pricing.currencySymbol}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      pricing: { ...config.pricing, currencySymbol: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {config.pricing.items.map((plan, idx) => (
                <div key={plan.id} className="space-y-2.5 rounded-xl border border-slate-200 p-4">
                  <div>
                    <label className={labelCls}>Plan Title</label>
                    <input
                      className={inputCls}
                      value={plan.title}
                      onChange={(e) => {
                        const next = [...config.pricing.items];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setConfig({ ...config, pricing: { ...config.pricing, items: next } });
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelCls}>Price</label>
                      <input
                        className={inputCls}
                        value={plan.price}
                        onChange={(e) => {
                          const next = [...config.pricing.items];
                          next[idx] = { ...next[idx], price: e.target.value };
                          setConfig({ ...config, pricing: { ...config.pricing, items: next } });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Subtitle</label>
                      <input
                        className={inputCls}
                        value={plan.subtitle}
                        onChange={(e) => {
                          const next = [...config.pricing.items];
                          next[idx] = { ...next[idx], subtitle: e.target.value };
                          setConfig({ ...config, pricing: { ...config.pricing, items: next } });
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Features (one per line)</label>
                    <textarea
                      rows={5}
                      className={inputCls}
                      value={plan.features.join('\n')}
                      onChange={(e) => {
                        const next = [...config.pricing.items];
                        next[idx] = {
                          ...next[idx],
                          features: e.target.value.split('\n').filter((x) => x.trim() !== ''),
                        };
                        setConfig({ ...config, pricing: { ...config.pricing, items: next } });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Button Text</label>
                    <input
                      className={inputCls}
                      value={plan.ctaText}
                      onChange={(e) => {
                        const next = [...config.pricing.items];
                        next[idx] = { ...next[idx], ctaText: e.target.value };
                        setConfig({ ...config, pricing: { ...config.pricing, items: next } });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. GALLERY */}
        {section === 'gallery' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Gallery Mosaic Tiles</h3>
              <button
                type="button"
                onClick={() =>
                  setConfig({
                    ...config,
                    gallery: {
                      items: [
                        ...config.gallery.items,
                        {
                          id: `gal-${Date.now()}`,
                          imageUrl: config.gallery.items[0]?.imageUrl || '',
                          caption: 'Gym Floor',
                          wide: false,
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-orange-400 hover:bg-orange-500/25"
              >
                <Plus className="h-3.5 w-3.5" /> Add Photo
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {config.gallery.items.map((item, idx) => (
                <div key={item.id} className="space-y-2 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={Boolean(item.wide)}
                        onChange={(e) => {
                          const next = [...config.gallery.items];
                          next[idx] = { ...next[idx], wide: e.target.checked };
                          setConfig({ ...config, gallery: { items: next } });
                        }}
                      />
                      Wide Tile (50%)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          gallery: {
                            items: config.gallery.items.filter((_, i) => i !== idx),
                          },
                        })
                      }
                      className="text-xs font-semibold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <div>
                    <label className={labelCls}>Caption</label>
                    <input
                      className={inputCls}
                      value={item.caption}
                      onChange={(e) => {
                        const next = [...config.gallery.items];
                        next[idx] = { ...next[idx], caption: e.target.value };
                        setConfig({ ...config, gallery: { items: next } });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Image URL</label>
                    <input
                      className={inputCls}
                      value={item.imageUrl}
                      onChange={(e) => {
                        const next = [...config.gallery.items];
                        next[idx] = { ...next[idx], imageUrl: e.target.value };
                        setConfig({ ...config, gallery: { items: next } });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. TEAM */}
        {section === 'team' && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls}>Eyebrow</label>
                <input
                  className={inputCls}
                  value={config.team.eyebrow}
                  onChange={(e) =>
                    setConfig({ ...config, team: { ...config.team, eyebrow: e.target.value } })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Section Title</label>
                <input
                  className={inputCls}
                  value={config.team.title}
                  onChange={(e) =>
                    setConfig({ ...config, team: { ...config.team, title: e.target.value } })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Button Text</label>
                <input
                  className={inputCls}
                  value={config.team.ctaText}
                  onChange={(e) =>
                    setConfig({ ...config, team: { ...config.team, ctaText: e.target.value } })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setConfig({
                    ...config,
                    team: {
                      ...config.team,
                      members: [
                        ...config.team.members,
                        {
                          id: `team-${Date.now()}`,
                          name: 'New Coach',
                          role: 'FITNESS COACH',
                          imageUrl: config.team.members[0]?.imageUrl || '',
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-orange-400 hover:bg-orange-500/25"
              >
                <Plus className="h-3.5 w-3.5" /> Add Team Member
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {config.team.members.map((m, idx) => (
                <div key={m.id} className="space-y-2 rounded-xl border border-slate-200 p-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          team: {
                            ...config.team,
                            members: config.team.members.filter((_, i) => i !== idx),
                          },
                        })
                      }
                      className="text-xs font-semibold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <div>
                    <label className={labelCls}>Name</label>
                    <input
                      className={inputCls}
                      value={m.name}
                      onChange={(e) => {
                        const next = [...config.team.members];
                        next[idx] = { ...next[idx], name: e.target.value };
                        setConfig({ ...config, team: { ...config.team, members: next } });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Role</label>
                    <input
                      className={inputCls}
                      value={m.role}
                      onChange={(e) => {
                        const next = [...config.team.members];
                        next[idx] = { ...next[idx], role: e.target.value };
                        setConfig({ ...config, team: { ...config.team, members: next } });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Photo URL</label>
                    <input
                      className={inputCls}
                      value={m.imageUrl}
                      onChange={(e) => {
                        const next = [...config.team.members];
                        next[idx] = { ...next[idx], imageUrl: e.target.value };
                        setConfig({ ...config, team: { ...config.team, members: next } });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8b. BLOG POSTS */}
        {section === 'blog' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Blog Articles (/blog)</h3>
                <p className="text-xs text-slate-500">
                  Manage articles published on your public /blog page.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setConfig({
                    ...config,
                    blogPosts: [
                      {
                        id: `blog-${Date.now()}`,
                        title: 'New Fitness Article',
                        category: 'TRAINING',
                        excerpt: 'Short summary shown on the blog card...',
                        content: 'Full article content goes here...',
                        imageUrl:
                          'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80',
                        readTime: '4 min read',
                        publishedAt: new Date().toISOString().slice(0, 10),
                        author: 'Infinity Gym Coach',
                        isPublished: true,
                      },
                      ...(config.blogPosts || []),
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-orange-400 hover:bg-orange-500/25"
              >
                <Plus className="h-3.5 w-3.5" /> Add Blog Post
              </button>
            </div>

            <div className="space-y-4">
              {(config.blogPosts || []).map((post, idx) => (
                <div key={post.id} className="space-y-3 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={post.isPublished !== false}
                        onChange={(e) => {
                          const next = [...(config.blogPosts || [])];
                          next[idx] = { ...next[idx], isPublished: e.target.checked };
                          setConfig({ ...config, blogPosts: next });
                        }}
                      />
                      Published on /blog
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setConfig({
                          ...config,
                          blogPosts: (config.blogPosts || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs font-semibold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelCls}>Title</label>
                      <input
                        className={inputCls}
                        value={post.title}
                        onChange={(e) => {
                          const next = [...(config.blogPosts || [])];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setConfig({ ...config, blogPosts: next });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Category</label>
                      <input
                        className={inputCls}
                        value={post.category}
                        onChange={(e) => {
                          const next = [...(config.blogPosts || [])];
                          next[idx] = { ...next[idx], category: e.target.value };
                          setConfig({ ...config, blogPosts: next });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Author</label>
                      <input
                        className={inputCls}
                        value={post.author}
                        onChange={(e) => {
                          const next = [...(config.blogPosts || [])];
                          next[idx] = { ...next[idx], author: e.target.value };
                          setConfig({ ...config, blogPosts: next });
                        }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelCls}>Read Time</label>
                        <input
                          className={inputCls}
                          value={post.readTime}
                          onChange={(e) => {
                            const next = [...(config.blogPosts || [])];
                            next[idx] = { ...next[idx], readTime: e.target.value };
                            setConfig({ ...config, blogPosts: next });
                          }}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Date</label>
                        <input
                          className={inputCls}
                          value={post.publishedAt}
                          onChange={(e) => {
                            const next = [...(config.blogPosts || [])];
                            next[idx] = { ...next[idx], publishedAt: e.target.value };
                            setConfig({ ...config, blogPosts: next });
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Cover Image URL</label>
                    <input
                      className={inputCls}
                      value={post.imageUrl}
                      onChange={(e) => {
                        const next = [...(config.blogPosts || [])];
                        next[idx] = { ...next[idx], imageUrl: e.target.value };
                        setConfig({ ...config, blogPosts: next });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Short Excerpt</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={post.excerpt}
                      onChange={(e) => {
                        const next = [...(config.blogPosts || [])];
                        next[idx] = { ...next[idx], excerpt: e.target.value };
                        setConfig({ ...config, blogPosts: next });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Full Article Content</label>
                    <textarea
                      rows={4}
                      className={inputCls}
                      value={post.content}
                      onChange={(e) => {
                        const next = [...(config.blogPosts || [])];
                        next[idx] = { ...next[idx], content: e.target.value };
                        setConfig({ ...config, blogPosts: next });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 9. CONTACT & FOOTER */}
        {section === 'contact' && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={labelCls}>Gym Address</label>
                <input
                  className={inputCls}
                  value={config.contact.address}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      contact: { ...config.contact, address: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Phones (comma separated)</label>
                <input
                  className={inputCls}
                  value={config.contact.phones.join(', ')}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      contact: {
                        ...config.contact,
                        phones: e.target.value
                          .split(',')
                          .map((p) => p.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Email</label>
                <input
                  className={inputCls}
                  value={config.contact.email}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      contact: { ...config.contact, email: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Footer About Text</label>
              <textarea
                rows={2}
                className={inputCls}
                value={config.footer.aboutText}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    footer: { ...config.footer, aboutText: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <label className={labelCls}>Copyright Text</label>
              <input
                className={inputCls}
                value={config.footer.copyrightText}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    footer: { ...config.footer, copyrightText: e.target.value },
                  })
                }
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
