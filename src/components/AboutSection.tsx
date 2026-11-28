import aboutFreshMangoesImg from '../assets/about-fresh-mangoes.jpg';

const STORY_PILLS = [
  '🥭 Farm-sourced mangoes',
  '✨ Hygienically prepared',
  '❤️ Made for mango lovers',
];

export function AboutSection() {
  return (
    <section
      id="story"
      className="scroll-mt-20 overflow-x-clip bg-[#fffdf4] px-5 py-16 sm:px-10 lg:px-20 lg:py-20"
      aria-labelledby="story-heading"
    >
      <div className="mx-auto grid max-w-[1260px] items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
        {/* Left Copy & Pills */}
        <div>
          <p className="text-xs font-black tracking-[0.15em] text-[#f15a24] uppercase">
            OUR LITTLE MANGO PHILOSOPHY
          </p>

          <h2
            id="story-heading"
            className="font-display mt-3 text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.02] font-black text-[#075b35]"
          >
            FROM FARM TO YOUR GLASS 🌱
          </h2>

          <p className="mt-4 text-base leading-[1.7] font-semibold text-[#173b27]">
            Real mangoes. Beautiful flavours. Carefully prepared. At{' '}
            <strong className="font-black text-[#075b35]">MANGO BAR</strong>, mangoes take
            centre stage—we focus on farm-sourced ripe fruit, creamy textures, and strict
            hygienic preparation to bring you a delicious tropical treat in every serving.
          </p>

          <div className="mt-6 flex flex-col items-start gap-2.5 sm:flex-row sm:flex-wrap">
            {STORY_PILLS.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-[#f1d26b] bg-[#fff0ae] px-4 py-2 text-sm font-black text-[#075b35]"
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Right Rounded Photography */}
        <div>
          <img
            src={aboutFreshMangoesImg}
            alt="Freshly harvested ripe golden mangoes, muskmelon, and chilled mango puree prepared hygienically at MANGO BAR"
            loading="lazy"
            className="card-shadow h-[260px] w-full rounded-[30px] object-cover sm:h-[360px]"
          />
        </div>
      </div>
    </section>
  );
}
