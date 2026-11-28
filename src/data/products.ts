import mangoMadnessBowlImg from '../assets/mango-madness-bowl.jpg';
import mangoThickShakeImg from '../assets/mango-thick-shake.jpg';
import pureMangoPulpImg from '../assets/pure-mango-pulp.jpg';
import mangoMatkaKulfiImg from '../assets/mango-matka-kulfi.jpg';
import melonMadnessImg from '../assets/melon-madness.jpg';

export type ProductCategory = 'Bowls' | 'Shakes & Pulp' | 'Kulfi & Specials';

export interface Product {
  id: string;
  name: string;
  description: string;
  /**
   * Central editable price in INR (e.g., 149).
   * Keep as `null` until final business prices are confirmed by the owner.
   */
  price: number | null;
  image: string;
  imageAlt: string;
  category: ProductCategory;
  tag?: 'Bestseller' | 'Seasonal Special' | '100% Pure Fruit' | 'Signature Classic';
  highlights: string[];
}

export const PRODUCTS: Product[] = [
  {
    id: 'mango-madness-bowl',
    name: 'Mango Madness Bowl',
    description:
      'A thick, chilled mango dessert loaded with fresh mango pieces, cream, dry fruits, and tutti frutti.',
    price: null, // TODO (Owner): Replace null with final INR price, e.g. 160
    image: mangoMadnessBowlImg,
    imageAlt:
      'Chilled Mango Madness Bowl topped with diced fresh mangoes, cream swirls, dry fruits, and colourful tutti frutti',
    category: 'Bowls',
    tag: 'Bestseller',
    highlights: ['Fresh Mango Cubes', 'Rich Cream', 'Dry Fruits & Tutti Frutti'],
  },
  {
    id: 'mango-thick-shake',
    name: 'Mango Thick Shake',
    description:
      'A rich, creamy, thick mango shake prepared using mango pulp and milk.',
    price: null, // TODO (Owner): Replace null with final INR price, e.g. 120
    image: mangoThickShakeImg,
    imageAlt:
      'Tall chilled glass of rich creamy Mango Thick Shake topped with fresh mango pieces and mint',
    category: 'Shakes & Pulp',
    tag: 'Bestseller',
    highlights: ['Real Mango Pulp', 'Velvety Milk Blend', 'Served Ice-Cold'],
  },
  {
    id: 'pure-mango-pulp',
    name: 'Pure Mango Pulp',
    description:
      'Fresh, juicy mango pulp for people who love the authentic taste of mangoes.',
    price: null, // TODO (Owner): Replace null with final INR price, e.g. 110
    image: pureMangoPulpImg,
    imageAlt:
      'Silky golden-orange Pure Mango Pulp in a clear glass bowl surrounded by fresh ripe mango slices',
    category: 'Shakes & Pulp',
    tag: '100% Pure Fruit',
    highlights: ['Authentic Mango Flavour', 'No Artificial Essence', 'Smooth & Juicy'],
  },
  {
    id: 'mango-matka-kulfi',
    name: 'Mango Matka Kulfi',
    description:
      'A traditional-style creamy mango kulfi served in a matka.',
    price: null, // TODO (Owner): Replace null with final INR price, e.g. 90
    image: mangoMatkaKulfiImg,
    imageAlt:
      'Traditional terracotta clay matka pot filled with creamy Mango Matka Kulfi topped with pistachios and almonds',
    category: 'Kulfi & Specials',
    tag: 'Signature Classic',
    highlights: ['Clay Matka Pot', 'Slow-Churned Creaminess', 'Nutty Garnish'],
  },
  {
    id: 'melon-madness',
    name: 'Melon Madness',
    description:
      'A premium muskmelon dessert/drink served with the entire fruit, filled with thick, creamy muskmelon juice and topped with generously loaded dry fruits.',
    price: null, // TODO (Owner): Replace null with final INR price, e.g. 180
    image: melonMadnessImg,
    imageAlt:
      'Melon Madness served inside a hollowed whole fresh muskmelon filled with thick creamy muskmelon juice and loaded dry fruits',
    category: 'Kulfi & Specials',
    tag: 'Seasonal Special',
    highlights: ['Served in Whole Fruit', 'Thick Creamy Juice', 'Loaded Dry Fruits'],
  },
];

export const PRODUCT_CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Bowls',
  'Shakes & Pulp',
  'Kulfi & Specials',
];
