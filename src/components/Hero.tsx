import { motion } from 'framer-motion';
import heroMangoSpreadImg from '../assets/hero-mango-spread.jpg';
import { SITE_CONFIG } from '../data/siteConfig';
import { openWhatsApp } from '../utils/whatsapp';

export function Hero() {
  const scrollToMenu = () => {
    const el = document.querySelector('#menu');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="home"
      className="hero-gradient relative overflow-hidden px-5 pt-14 pb-16 sm:px-10 md:pt-16 md:pb-20 lg:px-20"
    >
      {/* Giant faint mango watermark matching reference */}
      <span
        className="pointer-events-none absolute -right-8 -bottom-24 select-none text-[18rem] leading-none opacity-[0.09] -rotate-12 sm:text-[24rem]"
        aria-hidden="true"
      >
        🥭
      </span>

      <div className="relative mx-auto grid max-w-[1300px] items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
        {/* Left Copy Column */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          {/* Eyebrow Pill */}
          <div className="eyebrow-shadow inline-flex flex-wrap items-center gap-2 rounded-full border border-[#f6cf4d] bg-[#fff8df] px-4 py-2 text-xs font-black tracking-wide text-[#075b35] uppercase sm:text-[0.8rem]">
            <span>🌱 FARM-INSPIRED • MANGO-OBSESSED</span>
            <span className="hidden text-[#f15a24] sm:inline">•</span>
            <span className="text-[#f15a24]">{SITE_CONFIG.tagline}</span>
          </div>

          {/* Main Display Headline */}
          <h1 className="font-display mt-5 text-[clamp(2.85rem,6.5vw,5.4rem)] leading-[0.92] font-black tracking-[-0.03em] text-[#075b35]">
            NOT JUST{' '}
            <span
              className="text-[#f15a24]"
              style={{ textShadow: '2px 3px 0 #fff2a2' }}
            >
              MANGOES.
            </span>
            <br />
            IT&apos;S MANGO MADNESS!
          </h1>

          {/* Subcopy / Brand Intro */}
          <p className="mt-5 max-w-xl text-base leading-[1.7] font-extrabold text-[#173b27] sm:text-[1.12rem]">
            Big mango flavour. Creamy dreams. A little sunshine in every sip. Welcome to your
            happy place for mango treats — made with fresh handpicked fruit and strict hygienic
            preparation.
          </p>

          {/* CTA Buttons */}
          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={scrollToMenu}
              className="pill-shadow inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#075b35] px-6 py-3.5 text-sm font-black tracking-wide text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#13834c] active:translate-y-0"
            >
              🥭 EXPLORE THE MENU ↓
            </button>

            <button
              type="button"
              onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
              className="pill-shadow inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#f0b51a] bg-[#fff7d5] px-6 py-3.5 text-sm font-black tracking-wide text-[#075b35] transition duration-200 hover:-translate-y-0.5 hover:bg-white active:translate-y-0"
            >
              ORDER YOUR FAVOURITES
            </button>
          </div>
        </motion.div>

        {/* Right Showcase Visual with Floating Sticker Tags */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="relative mx-auto flex w-full max-w-[540px] items-center justify-center py-4"
        >
          {/* Circular showcase photo */}
          <div className="relative h-[300px] w-[300px] overflow-hidden rounded-full border-[6px] border-[#fff8df] shadow-[0_20px_50px_#69390033] sm:h-[380px] sm:w-[380px]">
            <img
              src={heroMangoSpreadImg}
              alt="Mango Bar tropical dessert spread featuring Mango Madness Bowl, thick mango shake, and fresh ripe mangoes"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Floating Tag Top-Left */}
          <div className="card-shadow absolute top-6 left-0 -rotate-6 rounded-2xl border-2 border-[#f6cf4d] bg-[#fffdf5] px-4 py-2.5 text-xs font-black text-[#075b35] sm:left-2 sm:text-sm">
            🥭 Mangoes on <br className="hidden sm:block" />
            your mind?
          </div>

          {/* Floating Tag Bottom-Right */}
          <div className="card-shadow absolute right-0 bottom-8 -rotate-3 rounded-full border-2 border-[#fff2a4] bg-[#075b35] px-4 py-2.5 text-xs font-black tracking-wide text-white uppercase sm:right-2 sm:text-sm">
            REAL MANGO VIBES ✨
          </div>
        </motion.div>
      </div>
    </section>
  );
}
