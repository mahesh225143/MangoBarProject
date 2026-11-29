import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Hero } from '../components/Hero';
import { MangoRain } from '../components/MangoRain';
import { AboutSection } from '../components/AboutSection';
import { ProductGrid } from '../components/ProductGrid';
import { BulkOrderForm } from '../components/BulkOrderForm';

export function Home() {
  const { hash } = useLocation();

  useEffect(() => {
    document.title = "MANGO BAR — Not Just Mangoes. It's Mango Madness!";
  }, []);

  useEffect(() => {
    if (!hash) return;
    const target = document.querySelector(hash);
    if (target) {
      window.setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, [hash]);

  return (
    <>
      <MangoRain />
      <Hero />
      <AboutSection />
      <ProductGrid />
      <BulkOrderForm />
    </>
  );
}
