import mangoManiaImg from '../assets/ref/ref-3.jpg';
import mangoCloudShakeImg from '../assets/ref/ref-4.jpg';
import mangoMatkaRoyaleImg from '../assets/ref/ref-5.jpg';
import muskMelonMadnessImg from '../assets/ref/ref-6.jpg';

export interface Product {
  id: string;
  name: string;
  displayTitle: string;
  description: string;
  price: number;
  image: string;
  imageAlt: string;
  tag: string;
  isMelon?: boolean;
}

export const PRODUCTS: Product[] = [
  {
    id: 'mania',
    name: 'Mango Mania',
    displayTitle: 'MANGO MANIA 🥭',
    description:
      'Pure mango vibes. Every single sip. Finished with mango bites and a straw.',
    price: 69,
    image: mangoManiaImg,
    imageAlt: 'Fresh mango juice in a glass',
    tag: 'JUICY HIT ⚡',
  },
  {
    id: 'cloud',
    name: 'Mango Cloud Shake',
    displayTitle: 'MANGO CLOUD SHAKE ☁️',
    description:
      'Thick, creamy and loaded with mango happiness, cream, nuts and waffle crunch.',
    price: 139,
    image: mangoCloudShakeImg,
    imageAlt: 'Creamy mango shake',
    tag: 'CREAMY DREAM ☁️',
  },
  {
    id: 'matka',
    name: 'Mango Matka Royale',
    displayTitle: 'MANGO MATKA ROYALE 👑',
    description:
      'Mango slices mixed with cream, topped with pistachios. No added sugar, as described by Mango Bar.',
    price: 129,
    image: mangoMatkaRoyaleImg,
    imageAlt: 'Creamy mango dessert topped with nuts',
    tag: 'ROYAL TREAT 👑',
  },
  {
    id: 'melon',
    name: 'Musk Melon Madness',
    displayTitle: 'MUSK MELON MADNESS 🍈',
    description:
      'A whole fresh muskmelon filled with thick, creamy muskmelon juice, topped with fresh cream and generously garnished with crunchy dry fruits. A refreshing treat served right in the fruit!',
    price: 149,
    image: muskMelonMadnessImg,
    imageAlt:
      'Whole muskmelon filled with creamy muskmelon juice, topped with fresh cream and dry fruits',
    tag: 'MELON MAGIC 🍈',
    isMelon: true,
  },
];
