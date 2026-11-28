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
      className="hero-gradient relative min-h-[570px] overflow-hidden px-[clamp(22px,7vw,100px)] pt-[76px] pb-[70px]"
    >
      {/* Giant faint mango watermark */}
      <span
        className="pointer-events-none absolute right-[-35px] bottom-[-115px] select-none text-[18rem] leading-none opacity-[0.09] -rotate-[18deg] sm:text-[24rem]"
        aria-hidden="true"
      >
        🥭
      </span>

      <div className="relative mx-auto grid max-w-[1300px] items-center gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        {/* Left Copy Column */}
        <div>
          {/* Eyebrow Pill */}
          <div className="eyebrow-shadow inline-flex items-center gap-2 rounded-full border border-[#f6cf4d] bg-[#fff8df] px-[15px] py-[9px] text-[0.78rem] font-black tracking-[0.06em] text-[#075b35] uppercase">
            🌱 FARM-INSPIRED • MANGO-OBSESSED
          </div>

          {/* Main Display Headline */}
          <h1 className="font-display mt-5 text-[clamp(3.1rem,6.8vw,6.1rem)] leading-[0.88] font-extrabold tracking-[-0.04em] text-[#075b35]">
            NOT JUST{' '}
            <span
              className="text-[#f15a24]"
              style={{ textShadow: '2px 3px 0 #fff2a2' }}
            >
              MANGOES.
            </span>
            <br />
            IT&apos;S MANGO
            <br />
            MADNESS!
          </h1>

          {/* Subcopy */}
          <p className="mt-5 max-w-[560px] text-[1.12rem] leading-[1.7] font-extrabold text-[#173b27]">
            Big mango flavour. Creamy dreams. A little sunshine in every sip. Welcome to your
            happy place for mango treats.
          </p>

          {/* CTA Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={scrollToMenu}
              className="pill-shadow inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#075b35] px-[22px] py-[14px] text-sm font-black tracking-wide text-white transition duration-200 hover:-translate-y-[3px] hover:bg-[#13834c]"
            >
              🥭 EXPLORE OUR MENU ↓
            </button>

            <button
              type="button"
              onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
              className="pill-shadow inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#f0b51a] bg-[#fff7d5] px-[22px] py-[14px] text-sm font-black tracking-wide text-[#075b35] transition duration-200 hover:-translate-y-[3px] hover:bg-white"
            >
              ORDER YOUR FAVOURITES
            </button>
          </div>
        </div>

        {/* Right Circular Showcase Visual with Floating Tags */}
        <div className="relative mx-auto flex w-full max-w-[540px] items-center justify-center py-4">
          <div className="relative h-[290px] w-[290px] overflow-hidden rounded-full border-[6px] border-[#fff8df] shadow-[0_20px_50px_#69390033] sm:h-[370px] sm:w-[370px]">
            <img
              src={heroMangoSpreadImg}
              alt="Mango Bar fresh mango treats spread"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="card-shadow absolute top-6 left-0 -rotate-6 rounded-2xl border-2 border-[#f6cf4d] bg-[#fffdf5] px-4 py-2.5 text-xs font-black text-[#075b35] sm:left-2 sm:text-sm">
            🥭 Mangoes on <br className="hidden sm:block" />
            your mind?
          </div>

          <div className="card-shadow absolute right-0 bottom-8 -rotate-3 rounded-full border-2 border-[#fff2a4] bg-[#075b35] px-4 py-2.5 text-xs font-black tracking-wide text-white uppercase sm:right-2 sm:text-sm">
            REAL MANGO VIBES ✨
          </div>
        </div>
      </div>
    </section>
  );
}
