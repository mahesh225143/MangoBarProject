import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { SITE_CONFIG } from '../data/siteConfig';
import { openWhatsApp } from '../utils/whatsapp';

export function FloatingWhatsApp() {
  return (
    <motion.button
      type="button"
      onClick={() => openWhatsApp(SITE_CONFIG.defaultWhatsAppMessage)}
      whileHover={{ scale: 1.06, y: -2 }}
      whileTap={{ scale: 0.96 }}
      className="fixed right-4 bottom-5 z-40 flex cursor-pointer items-center gap-2.5 rounded-full bg-[#16A34A] px-4 py-3.5 text-sm font-bold text-white shadow-xl shadow-[#16A34A]/35 ring-4 ring-white/80 transition-colors hover:bg-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A1A0A] sm:right-6 sm:bottom-6 sm:px-5"
      aria-label="Order on WhatsApp"
      title="Chat & Order on WhatsApp"
    >
      <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">Order on WhatsApp</span>
    </motion.button>
  );
}
