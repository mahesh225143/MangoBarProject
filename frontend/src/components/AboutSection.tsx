import storyPhoto from '../assets/ref/ref-2.jpg';

export function AboutSection() {
  return (
    <section className="section story-section" id="story">
      <div className="story mx-auto max-w-[1300px]">
        <div>
          <span className="kicker">Our little mango philosophy</span>
          <h2>
            FROM FARM
            <br />
            TO YOUR GLASS 🌱
          </h2>
          <p>
            Real mangoes. Beautiful flavours. Carefully prepared. At Mango Bar, mangoes take
            centre stage—we focus on farm-sourced mangoes and hygienic preparation to bring you
            a delicious mango experience in every serving.
          </p>

          <div className="story-flow" aria-label="Our mango process flow">
            <span className="flow-step flow-step-1">
              <span aria-hidden="true">🥭</span> Farm-sourced mangoes
            </span>

            <svg
              className="flow-arrow-h"
              viewBox="0 0 36 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 8H32M32 8L26 3M32 8L26 13"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <svg
              className="flow-u-arc flow-u-right"
              viewBox="0 0 36 80"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 2 16 C 32 16, 32 64, 4 64"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M 10 59 L 3 64 L 10 69"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            <span className="flow-step flow-step-2">
              <span aria-hidden="true">✨</span> Hygienically prepared
            </span>

            <svg
              className="flow-arrow-h"
              viewBox="0 0 36 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 8H32M32 8L26 3M32 8L26 13"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <svg
              className="flow-u-arc flow-u-left"
              viewBox="0 0 36 80"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 34 16 C 4 16, 4 64, 32 64"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M 26 59 L 33 64 L 26 69"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            <span className="flow-step flow-step-3">
              <span aria-hidden="true">❤️</span> Made for mango lovers
            </span>
          </div>
        </div>

        <img
          className="story-photo"
          src={storyPhoto}
          alt="Fresh mangoes ready to enjoy"
        />
      </div>
    </section>
  );
}
