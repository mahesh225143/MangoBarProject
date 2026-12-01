import heroImg from '../assets/ref/hero-widget.jpg';

export function Hero() {
  const scrollToMenu = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById('menu');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="hero" id="home">
      <div className="hero-inner">
        <div className="hero-copy">
          <span className="eyebrow">🌱 FARM-INSPIRED • MANGO-OBSESSED</span>
          <h1>
            NOT JUST
            <br />
            <em>MANGOES.</em>
            <br />
            IT&apos;S MANGO
            <br />
            MADNESS!
          </h1>
          <p>
            Big mango flavour. Creamy dreams. A little sunshine in every sip. Welcome to your
            happy place for mango treats.
          </p>
          <div className="actions">
            <a className="btn btn-green" href="#menu" onClick={scrollToMenu}>
              🥭 EXPLORE OUR MENU ↓
            </a>
          </div>
        </div>

        <div className="hero-art">
          <div className="hero-widget-wrap">
            <img
              className="hero-photo"
              src={heroImg}
              alt="The Mango Bar stall with fresh mangoes and mango drinks"
            />
            <div className="float-tag tag-one">
              🥭 Mangoes on
              <br />
              your mind?
            </div>
            <div className="float-tag tag-two">REAL MANGO VIBES ✨</div>
          </div>
        </div>
      </div>
    </section>
  );
}
