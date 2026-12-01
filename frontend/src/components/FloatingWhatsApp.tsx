import { SITE_CONFIG } from '../data/siteConfig';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function FloatingWhatsApp() {
  return (
    <a
      className="wa-float"
      href={buildWhatsAppUrl(SITE_CONFIG.defaultWhatsAppMessage)}
      target="_blank"
      rel="noopener noreferrer"
    >
      ☏ WhatsApp<span className="wa-long"> Mango Bar</span>
    </a>
  );
}
