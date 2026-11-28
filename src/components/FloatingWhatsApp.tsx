import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { SITE_CONFIG } from '../data/siteConfig';
import { openWhatsApp } from '../utils/whatsapp';

export function FloatingWhatsApp() {
  return (
    <motion.button
      type="button"
      onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.96 }}
      className="fixed right-4 bottom-4 z-40 flex cursor-pointer items-center gap-2 rounded-full bg-[#16a45c] px-4 py-3 text-sm font-black text-white shadow-[0_9px_30px_#063d2640] transition-colors hover:bg-[#13834c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffc928] sm:right-5 sm:bottom-5 sm:px-5"
      aria-label="WhatsApp Mango Bar"
      title="Chat & Order on WhatsApp"
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>WhatsApp Mango Bar</span>
    </motion.button>
  );
}
