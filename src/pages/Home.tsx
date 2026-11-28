import { useEffect } from 'react';
import { Hero } from '../components/Hero';
import { MangoRain } from '../components/MangoRain';
import { AboutSection } from '../components/AboutSection';
import { ProductGrid } from '../components/ProductGrid';
import { BulkOrderForm } from '../components/BulkOrderForm';
import { ContactSection } from '../components/ContactSection';

export function Home() {
  useEffect(() => {
    document.title = "MANGO BAR — Not Just Mangoes. It's Mango Madness!";
  }, []);

  return (
    <>
      <MangoRain />
      <Hero />
      <AboutSection />
      <ProductGrid />
      <BulkOrderForm />
      <ContactSection />
    </>
  );
}
