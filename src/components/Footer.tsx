import { SITE_CONFIG } from '../data/siteConfig';

export function Footer() {
  return (
    <footer className="bg-[#063c26] px-[clamp(18px,5vw,72px)] py-9 text-[#fff6d7]">
      <div className="footer mx-auto max-w-[1300px] p-0">
        <div>
          <strong>🥭 MANGO BAR</strong>
          <br />
          Not just mangoes. It&apos;s mango madness!
        </div>
        <div>
          <b>Ready for mango time?</b>
          <br />
          <a href="#menu">Explore the menu</a> · <a href="#bulk">Bulk orders</a>
        </div>
        <div>
          Order on WhatsApp
          <br />
          <b>{SITE_CONFIG.whatsappDisplayNumber}</b>
          <br />
          <span className="note">
            Delivery area, availability and charges to be confirmed.
          </span>
        </div>
      </div>
    </footer>
  );
}
