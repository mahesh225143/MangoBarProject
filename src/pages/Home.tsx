import { useEffect } from 'react';
import { Hero } from '../components/Hero';
import { MangoRain } from '../components/MangoRain';
import { ProductGrid } from '../components/ProductGrid';
import { BulkOrderForm } from '../components/BulkOrderForm';
import { AboutSection } from '../components/AboutSection';
import { ContactSection } from '../components/ContactSection';

export function Home() {
  useEffect(() => {
    document.title = "MANGO BAR — Not Just Mangoes. It's Mango Madness!";
  }, []);

  return (
    <>
      <MangoRain />
      <Hero />
      <ProductGrid />
      <BulkOrderForm />
      <AboutSection />
      <ContactSection />
    </>
  );
}
