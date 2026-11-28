import { motion } from 'framer-motion';
import { Award, Droplets, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';
import aboutFreshMangoesImg from '../assets/about-fresh-mangoes.jpg';

const PILLARS = [
  {
    icon: Sparkles,
    title: 'Real Ripe Mangoes',
    description:
      'Every bowl, shake, and pulp serving celebrates authentic tropical sweetness with handpicked ripe fruit.',
  },
  {
    icon: ShieldCheck,
    title: 'Hygienic Preparation',
    description:
      'Spotless prep counters, sanitized utensils, and fresh batch handling you can trust for the whole family.',
  },
  {
    icon: Droplets,
    title: 'Creamy & Loaded',
    description:
      'Thick silky blends layered with rich cream, roasted dry fruits, and colourful tutti frutti crunch.',
  },
  {
    icon: Award,
    title: 'Made to Beat the Heat',
    description:
      'Served properly chilled so every spoonful and sip brings instant summer refreshment.',
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-20 overflow-x-hidden py-16 sm:py-20"
      aria-labelledby="about-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Photography Side */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-[2rem] border border-[#FFB800]/40 bg-[#FFF8E1] p-3 shadow-xl shadow-[#FFB800]/15">
              <img
                src={aboutFreshMangoesImg}
                alt="Freshly harvested ripe golden mangoes, muskmelon, and chilled mango puree prepared in a spotless hygienic Mango Bar kitchen"
                loading="lazy"
                className="aspect-[4/3] w-full rounded-[1.5rem] object-cover"
              />
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-xs">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#16A34A]">
                    <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#2A1A0A]">
                      Fresh Fruit First Promise
                    </p>
                    <p className="text-[11px] text-[#5C3D1E]">
                      Crafted hygienically in small chilled batches
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#FFB800]/20 px-3 py-1 text-xs font-bold text-[#9A3412]">
                  THE MANGO BAR
                </span>
              </div>
            </div>
          </motion.div>

          {/* Story Copy Side */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0FDF4] px-4 py-1.5 text-xs font-extrabold tracking-wider text-[#15803D] uppercase ring-1 ring-[#16A34A]/25">
              About MANGO BAR
            </span>

            <h2
              id="about-heading"
              className="font-display mt-4 text-3xl font-bold tracking-tight text-[#2A1A0A] sm:text-4xl"
            >
              Pure Mango Joy, Crafted Hygienically Every Single Day
            </h2>

            <p className="mt-4 text-base leading-relaxed text-[#5C3D1E]">
              At <strong className="font-bold text-[#2A1A0A]">MANGO BAR</strong>, mango season
              isn&apos;t just a flavour — it&apos;s an obsession. We started with one simple idea:
              serve rich, refreshing tropical desserts that taste like real orchard fruit, never
              watered down and always prepared in a spotless, hygienic kitchen.
            </p>
            <p className="mt-3 text-base leading-relaxed text-[#5C3D1E]">
              From our signature loaded <strong className="text-[#2A1A0A]">Mango Madness Bowl</strong>{' '}
              and velvety <strong className="text-[#2A1A0A]">Mango Thick Shake</strong> to classic{' '}
              <strong className="text-[#2A1A0A]">Mango Matka Kulfi</strong> and whole-fruit{' '}
              <strong className="text-[#2A1A0A]">Melon Madness</strong>, every treat is crafted to
              make you smile at the very first spoonful.
            </p>

            {/* 4 Pillars Grid */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-2xl border border-[#FFB800]/30 bg-white p-4 shadow-xs transition hover:border-[#FF7A00]/50"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF8E1] text-[#EA580C]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-base font-bold text-[#2A1A0A]">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#5C3D1E]">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
