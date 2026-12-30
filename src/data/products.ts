import { Product } from '../types/store';

export const FREE_DELIVERY_THRESHOLD = 5000;
export const STANDARD_SHIPPING_FEE = 250;

export const STORE_INFO = {
  brandName: 'Kalos_Zone',
  tagline: 'Where You Meet Beauté',
  instagramHandle: '@kalos_zone',
  instagramUrl: 'https://www.instagram.com/kalos_zone/',
  tiktokHandle: '@kalos_zone',
  tiktokUrl: 'https://www.tiktok.com/@kalos_zone',
  // Replace with live store contact numbers when publishing
  whatsappNumber: '923000000000',
  easypaisaTitle: 'Kalos_Zone Official',
  easypaisaPlaceholder: '0300-0000000',
  brandEmblemPath: '/assets/aistudio/image_7df00536.png',
};

export const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Bahawalpur',
  'Sargodha',
  'Abbottabad',
  'Other City in Pakistan',
];

export const PRODUCTS: Product[] = [
  {
    id: 'cherry-veil-lip-oil',
    name: 'Cherry Veil Lip Oil',
    category: 'makeup',
    categoryLabel: 'Lip Care',
    tagline: 'High-shine tinted oil with soft berry cushion',
    description:
      'A non-sticky botanical lip oil infused with sweet cherry seed extract and vitamin E that leaves a mirror-glass sheen and sheer wash of rosy tint.',
    price: 1650,
    image: '/src/assets/images/product_cherry_lip_oil_1798626586271.jpg',
    imageAlt: 'Clear glass Cherry Veil Lip Oil tube with rose-gold cap and sheer pink tint swatch on white stone',
    tag: 'Best Seller',
    sizeLabel: '6.5 ml',
    variants: [
      { id: 'cherry-glaze', label: 'Cherry Glaze', swatchHex: '#D85A78', inStock: true },
      { id: 'rose-syrup', label: 'Rose Syrup', swatchHex: '#C97B8D', inStock: true },
      { id: 'berry-milk', label: 'Berry Milk', swatchHex: '#9C3B58', inStock: true },
      { id: 'clear-dew', label: 'Clear Dew', swatchHex: '#F3DDE2', inStock: true },
    ],
    highlights: [
      'Non-sticky plush doe-foot glide',
      'Sheer buildable stain that hydrates for 6+ hours',
      '100% authentic sealed retail batch',
    ],
    howToUse:
      'Swipe across bare lips for a juicy natural gloss, or layer directly over matte lipstick for dimensional evening shine.',
    ingredients:
      'Prunus Avium (Sweet Cherry) Seed Oil, Simmondsia Chinensis (Jojoba) Seed Oil, Tocopherol (Vitamin E), Squalane, Rosa Canina Fruit Oil.',
    rating: 4.9,
    reviewCount: 48,
  },
  {
    id: 'rose-dew-glow-serum',
    name: 'Rose Dew Glow Serum',
    category: 'skincare',
    categoryLabel: 'Skincare',
    tagline: 'Weightless niacinamide & rosewater radiance drops',
    description:
      'Formulated for humid and dry climates alike, this feather-light frosted-glass serum calms redness, refines pores, and gives lit-from-within glass skin.',
    price: 2850,
    image: '/src/assets/images/product_rose_glow_serum_1798626586998.jpg',
    imageAlt: 'Frosted blush-pink glass dropper serum bottle releasing a clear drop above a travertine stone block',
    tag: 'Top Rated',
    sizeLabel: '30 ml',
    variants: [
      { id: '30ml', label: '30 ml Standard', inStock: true },
      { id: '50ml', label: '50 ml Full Size', priceDelta: 1200, inStock: true },
    ],
    highlights: [
      '5% Niacinamide + Damask Rose Hydrosol',
      'Fragrance-balanced and gentle on sensitive skin',
      'Layers cleanly under sunscreen and foundation',
    ],
    howToUse:
      'Press 2 to 3 drops onto slightly damp cleansed skin morning and night before moisturizer and SPF.',
    ingredients:
      'Rosa Damascena Flower Water, Niacinamide (5%), Sodium Hyaluronate, Panthenol, Glycerin, Centella Asiatica Extract.',
    rating: 4.9,
    reviewCount: 62,
  },
  {
    id: 'heart-embossed-velvet-blush',
    name: 'Heart Velvet Cheek Compact',
    category: 'makeup',
    categoryLabel: 'Face & Cheeks',
    tagline: 'Silky micro-milled blush with mirror & velvet puff',
    description:
      'Finely pressed, airbrushed powder blush housed in a soft-touch dusty rose compact with a built-in mirror and plush cream puff for effortless touch-ups.',
    price: 2150,
    image: '/src/assets/images/product_velvet_compact_1798626587237.jpg',
    imageAlt: 'Open dusty-rose compact showing heart-embossed blush powder beside a cream velvet puff on travertine',
    tag: 'Signature',
    sizeLabel: '8.5 g',
    variants: [
      { id: 'dusty-petal', label: 'Dusty Petal', swatchHex: '#C98A8D', inStock: true },
      { id: 'rosewood-silk', label: 'Rosewood Silk', swatchHex: '#AD696E', inStock: true },
      { id: 'soft-peony', label: 'Soft Peony', swatchHex: '#DDA1A7', inStock: true },
    ],
    highlights: [
      'Talc-light soft-focus blurring finish',
      'Includes full mirror and velvet ribbon puff',
      'Buildable color from shy flush to editorial glow',
    ],
    howToUse:
      'Tap lightly with the included puff or a fluffy cheek brush onto the apples of cheeks, blending upward toward temples.',
    ingredients:
      'Mica, Silica, Boron Nitride, Squalane, Caprylic/Capric Triglyceride, Tocopheryl Acetate, Iron Oxides.',
    rating: 4.8,
    reviewCount: 37,
  },
  {
    id: 'berry-satin-lip-bullet',
    name: 'Velour Satin Lipstick',
    category: 'makeup',
    categoryLabel: 'Lips',
    tagline: 'Rich one-swipe pigment with creamy rose-gold case',
    description:
      'High-impact satin color that glides like balm and sets with a velvety cushion. Flattering neutral-berry undertones curated for South Asian skin tones.',
    price: 1850,
    image: '/src/assets/images/product_satin_lipstick_1798626587603.jpg',
    imageAlt: 'Rose-gold bullet lipstick in rich berry-rose shade next to creamy pigment smear on ivory porcelain',
    sizeLabel: '3.8 g',
    variants: [
      { id: 'kalos-berry', label: 'Kalos Berry', swatchHex: '#9E4056', inStock: true },
      { id: 'fig-rose', label: 'Fig Rose', swatchHex: '#A85763', inStock: true },
      { id: 'mauve-chai', label: 'Mauve Chai', swatchHex: '#9C6265', inStock: true },
      { id: 'spiced-plum', label: 'Spiced Plum', swatchHex: '#7A3243', inStock: true },
    ],
    highlights: [
      'One-stroke opaque satin finish',
      'Infused with shea butter for zero dryness',
      'Weighted metallic rose-gold magnetic tube',
    ],
    howToUse:
      'Outline softly with the bullet tip or blot once with tissue for a diffused soft-matte tint.',
    ingredients:
      'Butyrospermum Parkii (Shea) Butter, Ricinus Communis Seed Oil, Euphorbia Cerifera Wax, Simmondsia Chinensis Oil, Vitamin E.',
    rating: 4.9,
    reviewCount: 54,
  },
  {
    id: 'rosewood-brush-atelier',
    name: 'Rosewood 9-Piece Brush Roll',
    category: 'tools',
    categoryLabel: 'Brushes & Tools',
    tagline: 'Hand-shaped vegan bristles in a blush satin pouch',
    description:
      'Our namesake brush set featuring nine ultra-plush synthetic brushes with warm rosewood handles wrapped neatly inside a tie-ribbon satin travel roll.',
    price: 3450,
    image: '/src/assets/images/product_brush_set_1798626587745.jpg',
    imageAlt: 'Nine rosewood-handled makeup brushes with soft dusty-mauve bristles next to rolled pink satin pouch',
    tag: 'Limited Run',
    sizeLabel: '9 Brushes + Roll',
    variants: [
      { id: 'blush-satin', label: 'Blush Satin Roll', swatchHex: '#E5C3C6', inStock: true },
      { id: 'cocoa-rose', label: 'Cocoa Ribbon Roll', swatchHex: '#9C7A7C', inStock: true },
    ],
    highlights: [
      'Cruelty-free dense vegan fibers that never shed',
      'Includes powder, blush, contour, foundation & 5 eye brushes',
      'Washable satin tie pouch keeps bristles protected',
    ],
    howToUse:
      'Use larger tapered brushes for setting powder and blush; smaller precision brushes seamlessly blend eyeshadow and highlighter.',
    ingredients:
      'FSC-inspired lacquered rosewood handles, brushed ferrules, hypoallergenic synthetic cashmere-feel taklon bristles, satin polyester roll.',
    rating: 5.0,
    reviewCount: 29,
  },
  {
    id: 'kalos-beaute-signature-edit',
    name: 'The Kalos Beauté Vanity Edit',
    category: 'sets',
    categoryLabel: 'Curated Set',
    tagline: 'Complete 4-piece glow bundle with satin gift pouch',
    description:
      'Our bestselling essentials brought together in one keepsake satin drawstring pouch — saves Rs. 1,450 compared to ordering individually. Ideal for gifting or starting fresh.',
    price: 6950,
    image: '/src/assets/images/hero_kalos_editorial_1798626586103.jpg',
    imageAlt: 'Blush satin pouch with rose-gold makeup brushes, velvet compact, pink serum dropper, and berry lipstick on marble',
    tag: 'Save Rs. 1,450',
    sizeLabel: '4 Full-Size Essentials',
    variants: [
      { id: 'berry-glow', label: 'Berry Glow Edit', swatchHex: '#B83858', inStock: true },
      { id: 'soft-rose', label: 'Soft Rose Edit', swatchHex: '#D89AA8', inStock: true },
    ],
    highlights: [
      'Includes Rose Dew Serum, Heart Compact, Velour Lipstick & Brush Pouch',
      'Free nationwide delivery automatically applied',
      'Gift-ready wrapping with optional handwritten note',
    ],
    howToUse:
      'Prep with Rose Dew Serum, sweep cheek color using the satin brush set, and finish with a coat of Velour Satin Lipstick.',
    ingredients:
      'All four items come individually factory-sealed with batch authenticity verified prior to dispatch.',
    rating: 5.0,
    reviewCount: 31,
  },
];

export const CATEGORY_TABS = [
  { id: 'all' as const, label: 'All Essentials' },
  { id: 'makeup' as const, label: 'Makeup' },
  { id: 'skincare' as const, label: 'Skincare' },
  { id: 'tools' as const, label: 'Brushes' },
  { id: 'sets' as const, label: 'Gift Sets' },
];

export function formatPKR(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}
