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
          <div className="badges">
            <span className="badge">🥭 Farm-sourced mangoes</span>
            <span className="badge">✨ Hygienically prepared</span>
            <span className="badge">❤️ Made for mango lovers</span>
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
