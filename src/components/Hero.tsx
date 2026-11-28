import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Leaf, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import heroMangoSpreadImg from '../assets/hero-mango-spread.jpg';
import { SITE_CONFIG } from '../data/siteConfig';
import { openWhatsApp } from '../utils/whatsapp';

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FFF4CC] via-[#FFF9E3] to-[#FFFDF5] pt-8 pb-16 sm:pt-12 lg:pt-16 lg:pb-24">
      {/* Decorative tropical organic blobs */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#FFB800]/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-20 -right-24 h-96 w-96 rounded-full bg-[#FF7A00]/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#16A34A]/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Subtle floating tropical mango graphic */}
      <div
        className="animate-gentle-float pointer-events-none absolute top-14 right-8 hidden opacity-25 xl:block"
        aria-hidden="true"
      >
        <svg width="88" height="88" viewBox="0 0 64 64" fill="none">
          <path d="M34.5 11.5C27 7 20 9.5 19 15C25.5 17 31 15 34.5 11.5Z" fill="#16A34A" />
          <path
            d="M34 12C45.5 12 52 21 50.5 34C49 46.5 39 57 27.5 57C18 57 13 49.5 14 40.5C15 32.5 20.5 29 21 22C21.5 15.5 26.5 12 34 12Z"
            fill="#FFB800"
          />
        </svg>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6"
          >
            {/* Tagline Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF7A00]/30 bg-white/90 px-4 py-1.5 text-xs font-bold tracking-wide text-[#9A3412] shadow-xs sm:text-sm">
              <Sparkles className="h-4 w-4 text-[#FF7A00]" aria-hidden="true" />
              <span>{SITE_CONFIG.tagline}</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-display mt-5 text-4xl leading-[1.08] font-bold tracking-tight text-[#2A1A0A] sm:text-5xl lg:text-6xl">
              NOT JUST MANGOES.{' '}
              <span className="bg-gradient-to-r from-[#EA580C] via-[#FF7A00] to-[#F59E0B] bg-clip-text text-transparent">
                IT&apos;S MANGO MADNESS!
              </span>
            </h1>

            {/* Brand Introduction */}
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C3D1E] sm:text-lg">
              Welcome to <strong className="font-bold text-[#2A1A0A]">MANGO BAR</strong> — where
              sun-ripened, handpicked mangoes meet velvety creams, crunchy dry fruits, and
              refreshing tropical craftsmanship. Every bowl, shake, and kulfi is prepared fresh in
              small batches with strict hygiene standards so every spoonful beats the summer heat.
            </p>

            {/* Primary CTAs */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                to="/menu"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FFB800] via-[#FF9900] to-[#FF7A00] px-7 py-4 text-sm font-extrabold tracking-wide text-[#2A1A0A] shadow-lg shadow-[#FF7A00]/30 transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
              >
                EXPLORE THE MENU
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#16A34A] bg-[#16A34A] px-7 py-4 text-sm font-extrabold tracking-wide text-white shadow-lg shadow-[#16A34A]/20 transition hover:-translate-y-0.5 hover:bg-[#15803D] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A1A0A]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                ORDER YOUR FAVOURITES
              </button>
            </div>

            {/* Fresh & Hygienic Trust Badges */}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:max-w-lg sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-2xl border border-[#FFB800]/30 bg-white/80 px-3.5 py-2.5 shadow-xs">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A]">
                  <Leaf className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs leading-tight font-bold text-[#2A1A0A]">
                  100% Fresh Fruit
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-2xl border border-[#FFB800]/30 bg-white/80 px-3.5 py-2.5 shadow-xs">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF8E1] text-[#EA580C]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs leading-tight font-bold text-[#2A1A0A]">
                  Hygienic Kitchen Prep
                </span>
              </div>

              <div className="col-span-2 flex items-center gap-2 rounded-2xl border border-[#FFB800]/30 bg-white/80 px-3.5 py-2.5 shadow-xs sm:col-span-1">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF8E1] text-[#D97706]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs leading-tight font-bold text-[#2A1A0A]">
                  Chilled &amp; Creamy
                </span>
              </div>
            </div>
          </motion.div>

          {/* Hero Visual Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative lg:col-span-6"
          >
            <div className="relative rounded-[2rem] bg-gradient-to-br from-[#FFB800] via-[#FF7A00] to-[#16A34A]/80 p-2 shadow-2xl shadow-[#FF7A00]/25">
              <div className="overflow-hidden rounded-[1.6rem] bg-[#FFF8E1]">
                <img
                  src={heroMangoSpreadImg}
                  alt="Mango Bar tropical dessert spread featuring Mango Madness Bowl, thick mango shake, and fresh sliced golden mangoes"
                  className="aspect-[16/11] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>

              {/* Floating Spotlight Card */}
              <div className="absolute -bottom-5 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl border border-[#FFB800]/40 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md sm:left-6 sm:right-6">
                <div>
                  <p className="text-[11px] font-extrabold tracking-wider text-[#15803D] uppercase">
                    Fresh Seasonal Drops
                  </p>
                  <p className="font-display text-sm font-bold text-[#2A1A0A] sm:text-base">
                    Bowls, Thick Shakes, Pulp, Matka Kulfi &amp; Melon Madness
                  </p>
                </div>
                <a
                  href="#menu"
                  className="shrink-0 rounded-full bg-[#2A1A0A] px-3.5 py-2 text-xs font-bold text-[#FFD43B] transition hover:bg-[#5C3D1E]"
                >
                  See 5 Treats
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
