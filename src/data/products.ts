import mangoMadnessBowlImg from '../assets/mango-madness-bowl.jpg';
import mangoThickShakeImg from '../assets/mango-thick-shake.jpg';
import mangoMatkaKulfiImg from '../assets/mango-matka-kulfi.jpg';
import melonMadnessImg from '../assets/melon-madness.jpg';

export type ProductCategory = 'Bowls' | 'Shakes & Pulp' | 'Kulfi & Specials';

export interface Product {
  id: string;
  name: string;
  emoji: string;
  description: string;
  /**
   * Central editable price in INR.
   */
  price: number | null;
  image: string;
  imageAlt: string;
  category: ProductCategory;
  tag?: string;
  highlights: string[];
}

export const PRODUCTS: Product[] = [
  {
    id: 'mango-mania',
    name: 'MANGO MANIA',
    emoji: '🥭',
    description:
      'Pure mango vibes. Every single sip. Finished with mango bites and a straw.',
    price: 69,
    image: mangoThickShakeImg,
    imageAlt:
      'Chilled glass of Mango Mania pure mango drink topped with fresh mango cubes and a striped straw',
    category: 'Shakes & Pulp',
    tag: 'JUICY HIT ⚡',
    highlights: ['Pure Mango Pulp', 'Mango Bites', 'Served Chilled'],
  },
  {
    id: 'mango-cloud-shake',
    name: 'MANGO CLOUD SHAKE',
    emoji: '☁️',
    description:
      'Thick, creamy and loaded with mango happiness, cream, nuts and waffle crunch.',
    price: 139,
    image: mangoMadnessBowlImg,
    imageAlt:
      'Thick creamy Mango Cloud dessert loaded with fresh mango chunks, cream, and crunchy dry fruits',
    category: 'Bowls',
    tag: 'CREAMY DREAM ☁️',
    highlights: ['Thick & Creamy', 'Fresh Mango', 'Nuts & Crunch'],
  },
  {
    id: 'mango-matka-royale',
    name: 'MANGO MATKA ROYALE',
    emoji: '👑',
    description:
      'Mango slices mixed with cream, topped with pistachios. No added sugar, as described by Mango Bar.',
    price: 129,
    image: mangoMatkaKulfiImg,
    imageAlt:
      'Traditional terracotta clay matka pot filled with creamy Mango Matka Royale topped with pistachios and almonds',
    category: 'Kulfi & Specials',
    tag: 'ROYAL TREAT 👑',
    highlights: ['Clay Matka', 'No Added Sugar', 'Pistachio Topped'],
  },
  {
    id: 'musk-melon-madness',
    name: 'MUSK MELON MADNESS',
    emoji: '🍈',
    description:
      'A whole fresh muskmelon filled with thick, creamy muskmelon juice, topped with fresh cream and generously garnished with crunchy dry fruits. A refreshing treat served right in the fruit!',
    price: 149,
    image: melonMadnessImg,
    imageAlt:
      'Musk Melon Madness served inside a hollowed whole fresh muskmelon filled with thick creamy muskmelon juice and loaded dry fruits',
    category: 'Kulfi & Specials',
    tag: 'MELON MAGIC 🍈',
    highlights: ['Served in Whole Fruit', 'Fresh Cream', 'Crunchy Dry Fruits'],
  },
];

export const PRODUCT_CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Bowls',
  'Shakes & Pulp',
  'Kulfi & Specials',
];
