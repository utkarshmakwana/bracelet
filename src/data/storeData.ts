import type { BraceletProduct, JournalArticle, OrderRecord } from '../types.ts';

export const HERO_EDITORIAL_IMAGE = '/src/assets/images/hero_bracelet_editorial_1796189637630.jpg';

export const INITIAL_PRODUCTS: BraceletProduct[] = [
  {
    id: 'hammered-gold-cuff',
    slug: 'hammered-gold-cuff',
    sku: 'MR-CUF-01',
    name: 'Hammered 18k Gold Open Cuff',
    category: 'Gold Vermeil',
    materialSummary: '18k Gold Vermeil over 925 Silver',
    price: 168,
    compareAtPrice: 195,
    image: '/src/assets/images/product_aurelia_cuff_1796189641521.jpg',
    statusNote: 'Sale',
    rating: 4.9,
    reviewCount: 3,
    stock: 14,
    shortDescription:
      'Made from recycled 925 sterling silver plated with 2.5 microns of 18k yellow gold and finished by hand with subtle hammer texture.',
    fullDescription:
      'Each cuff is shaped on an oval mandrel so it sits comfortably above the wrist bone without spinning or catching on shirt sleeves. Heavy 2.5-micron 18k gold vermeil holds up to regular daily wear.',
    sizes: ['S (15cm)', 'M (17cm)', 'L (19cm)'],
    finishes: ['18k Yellow Gold', 'Brushed Satin Gold'],
    specs: {
      bandWidth: '8.5 mm',
      weight: '28.4 g',
      claspType: 'Open Slip-On Cuff',
      materialGrade: '2.5μm 18k Gold Vermeil over 925 Silver',
      workshopOrigin: 'Arezzo, Italy',
      careNote: 'Wipe with a dry microfiber cloth after wear; remove before swimming.',
    },
    reviews: [
      {
        id: 'rev-1',
        author: 'Rachel Meyer',
        location: 'Portland, OR',
        rating: 5,
        date: 'November 14, 2026',
        comment:
          'Good weight without feeling bulky. The hammered surface catches light nicely and looks great next to a simple leather-strap watch.',
        verifiedPurchase: true,
      },
      {
        id: 'rev-2',
        author: 'Hannah Miller',
        location: 'Boston, MA',
        rating: 5,
        date: 'November 02, 2026',
        comment:
          'Medium fits my 16.5cm wrist right out of the box. Arrived in a linen pouch with clear care instructions.',
        verifiedPurchase: true,
      },
      {
        id: 'rev-3',
        author: 'Sarah Jenkins',
        location: 'London, UK',
        rating: 5,
        date: 'October 21, 2026',
        comment:
          'Worn almost every day for three weeks and the gold finish still looks clean and even.',
        verifiedPurchase: true,
      },
    ],
  },
  {
    id: 'sterling-curb-chain',
    slug: 'sterling-curb-chain',
    sku: 'MR-CHN-02',
    name: '925 Sterling Curb Link Bracelet',
    category: 'Sterling Silver',
    materialSummary: 'Solid 925 Sterling Silver',
    price: 195,
    image: '/src/assets/images/product_verona_chain_1796189640359.jpg',
    statusNote: 'In Stock',
    rating: 4.8,
    reviewCount: 2,
    stock: 9,
    shortDescription:
      'Diamond-cut solid 925 sterling silver curb links fitted with a brushed rectangular box clasp and side safety latch.',
    fullDescription:
      'Built for daily wear, our curb chain pairs bevelled solid sterling silver links with a custom box clasp stamped 925 inside the tongue. Every link is soldered closed and tumbled smooth for comfortable drape.',
    sizes: ['S (15cm)', 'M (17cm)', 'L (19cm)', 'XL (21cm)'],
    finishes: ['Polished 925 Silver', 'Brushed Matte Silver'],
    specs: {
      bandWidth: '7.2 mm',
      weight: '34.0 g',
      claspType: 'Box Clasp with Side Safety Latch',
      materialGrade: 'Solid .925 Sterling Silver (Nickel-Free)',
      workshopOrigin: 'Vicenza, Italy',
      careNote: 'Clean occasionally with a standard silver polishing cloth.',
    },
    reviews: [
      {
        id: 'rev-4',
        author: 'David Chen',
        location: 'Chicago, IL',
        rating: 5,
        date: 'November 18, 2026',
        comment:
          'The box clasp shuts with a solid click and zero rattle. Looks clean with both casual t-shirts and dress shirts.',
        verifiedPurchase: true,
      },
      {
        id: 'rev-5',
        author: 'Samir Patel',
        location: 'Toronto, ON',
        rating: 5,
        date: 'October 29, 2026',
        comment:
          'Accurate 19cm sizing. Solid silver weight feels substantial.',
        verifiedPurchase: true,
      },
    ],
  },
  {
    id: 'onyx-tigers-eye-beaded',
    slug: 'onyx-tigers-eye-beaded',
    sku: 'MR-BDS-03',
    name: "Onyx & Tiger's Eye Beaded Bracelet",
    category: 'Beaded & Stone',
    materialSummary: '8mm Natural Stone & Brass',
    price: 98,
    image: '/src/assets/images/product_onyx_beaded_1796189640298.jpg',
    statusNote: 'In Stock',
    rating: 4.7,
    reviewCount: 2,
    stock: 22,
    shortDescription:
      '8mm matte black onyx and natural golden tiger’s eye beads strung with solid brushed brass spacer discs.',
    fullDescription:
      'Strung on multi-strand braided stretch cord with chamfered solid brass spacers. Easy to roll on and off, and sized accurately so it sits cleanly without pinching skin.',
    sizes: ['S (15cm)', 'M (17cm)', 'L (19cm)', 'XL (21cm)'],
    finishes: ['Brushed Brass Spacers', 'Sterling Silver Spacers'],
    specs: {
      bandWidth: '8.0 mm beads',
      weight: '22.5 g',
      claspType: 'Pre-stretched Multi-Filament Cord',
      materialGrade: 'Natural Onyx, Tiger’s Eye & Solid Brass',
      workshopOrigin: 'New York Workshop',
      careNote: 'Roll gently onto wrist; keep away from harsh soaps and chlorine.',
    },
    reviews: [
      {
        id: 'rev-6',
        author: 'Owen Gallagher',
        location: 'Austin, TX',
        rating: 5,
        date: 'November 10, 2026',
        comment:
          'Nice matte finish on the black onyx beads and the brass spacers add just enough contrast.',
        verifiedPurchase: true,
      },
      {
        id: 'rev-7',
        author: 'Megan Brooks',
        location: 'Seattle, WA',
        rating: 4,
        date: 'October 19, 2026',
        comment:
          'Bought for my husband’s birthday. True to size and sturdy cord.',
        verifiedPurchase: true,
      },
    ],
  },
  {
    id: 'braided-espresso-leather',
    slug: 'braided-espresso-leather',
    sku: 'MR-LTH-04',
    name: 'Braided Espresso Leather Bracelet',
    category: 'Leather & Sets',
    materialSummary: 'Tuscan Calfskin & 925 Silver Clasp',
    price: 124,
    image: '/src/assets/images/product_braided_leather_1796189641138.jpg',
    statusNote: 'In Stock',
    rating: 4.9,
    reviewCount: 2,
    stock: 16,
    shortDescription:
      'Eight-strand braided vegetable-tanned espresso leather finished with a cast 925 sterling silver hook clasp.',
    fullDescription:
      'Cut from full-grain Tuscan calfskin that softens naturally over the first week of wear. Fitted with a heavy cast sterling silver hook-and-ring lock that stays secure through daily movement.',
    sizes: ['S (15cm)', 'M (17cm)', 'L (19cm)', 'XL (21cm)'],
    finishes: ['Espresso / Antique Silver', 'Black / Brushed Silver'],
    specs: {
      bandWidth: '6.5 mm braid',
      weight: '19.8 g',
      claspType: 'Cast 925 Sterling Hook-and-Ring',
      materialGrade: 'Full-Grain Calfskin & .925 Silver',
      workshopOrigin: 'Florence, Italy',
      careNote: 'Condition leather occasionally; remove before showering.',
    },
    reviews: [
      {
        id: 'rev-8',
        author: 'Thomas Reed',
        location: 'New York, NY',
        rating: 5,
        date: 'November 19, 2026',
        comment:
          'The clasp design makes it easy to put on one-handed, and the espresso leather looks better after a few days of wear.',
        verifiedPurchase: true,
      },
      {
        id: 'rev-9',
        author: 'Liam Connolly',
        location: 'Dublin',
        rating: 5,
        date: 'November 04, 2026',
        comment:
          'Secure hook closure—never snags on coat sleeves.',
        verifiedPurchase: true,
      },
    ],
  },
  {
    id: 'twisted-gold-bangle',
    slug: 'twisted-gold-bangle',
    sku: 'MR-BNG-05',
    name: 'Twisted Gold Rope Bangle',
    category: 'Gold Vermeil',
    materialSummary: '18k Gold Vermeil · Hinged Barrel Clasp',
    price: 184,
    image: '/src/assets/images/product_twisted_bangle_1796189642212.jpg',
    statusNote: 'In Stock',
    rating: 5.0,
    reviewCount: 2,
    stock: 6,
    shortDescription:
      'Multi-strand twisted rope bangle cast in solid 925 sterling silver with 18k gold vermeil and hidden barrel clasp.',
    fullDescription:
      'Built around a rigid oval core with twisted rope texture and a flush-fitting barrel lock with dual safety latches so the bangle looks continuous around the wrist.',
    sizes: ['S (15cm)', 'M (17cm)', 'L (19cm)'],
    finishes: ['18k Yellow Gold Vermeil', '18k Champagne Gold'],
    specs: {
      bandWidth: '6.8 mm',
      weight: '31.2 g',
      claspType: 'Hinged Barrel Clasp with Safety Latches',
      materialGrade: '2.5μm 18k Gold Vermeil over .925 Silver',
      workshopOrigin: 'Arezzo, Italy',
      careNote: 'Store flat in the included suede pouch.',
    },
    reviews: [
      {
        id: 'rev-10',
        author: 'Claire Donovan',
        location: 'San Francisco, CA',
        rating: 5,
        date: 'November 22, 2026',
        comment:
          'Solid feel with zero hollow rattle. The hidden clasp blends right into the rope pattern.',
        verifiedPurchase: true,
      },
      {
        id: 'rev-11',
        author: 'Natalie Wong',
        location: 'Vancouver, BC',
        rating: 5,
        date: 'November 09, 2026',
        comment:
          'Stacks cleanly next to the Hammered Gold Cuff.',
        verifiedPurchase: true,
      },
    ],
  },
  {
    id: 'three-piece-gift-set',
    slug: 'three-piece-gift-set',
    sku: 'MR-SET-06',
    name: 'Three-Piece Bracelet Gift Set',
    category: 'Leather & Sets',
    materialSummary: '18k Vermeil, 925 Silver & Leather',
    price: 420,
    compareAtPrice: 487,
    image: '/src/assets/images/hero_bracelet_editorial_1796189637630.jpg',
    statusNote: 'Sale',
    rating: 4.9,
    reviewCount: 1,
    stock: 5,
    shortDescription:
      'Includes our Hammered 18k Gold Cuff, 925 Sterling Curb Chain, and Braided Espresso Leather Bracelet in a walnut gift box.',
    fullDescription:
      'Save $67 when ordering all three flagship bracelets together, matched to your chosen wrist size and packaged in a lined walnut presentation box.',
    sizes: ['S (15cm)', 'M (17cm)', 'L (19cm)'],
    finishes: ['Signature Mixed Metal Set'],
    specs: {
      bandWidth: '6.5 mm – 8.5 mm set',
      weight: '82.2 g combined',
      claspType: 'Open Cuff + Box Clasp + Hook Lock',
      materialGrade: '18k Gold Vermeil, .925 Silver & Calfskin',
      workshopOrigin: 'Florence & Vicenza',
      careNote: 'Includes three individual linen pouches and a polishing cloth.',
    },
    reviews: [
      {
        id: 'rev-12',
        author: 'Daniel Kim',
        location: 'Brooklyn, NY',
        rating: 5,
        date: 'November 25, 2026',
        comment:
          'Great value as a three-piece gift set. Mixing the gold cuff with sterling silver works well together.',
        verifiedPurchase: true,
      },
    ],
  },
];

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'wrist-sizing-guide',
    slug: 'how-to-measure-your-wrist-size',
    category: 'Sizing Guide',
    title: 'How to Measure Your Wrist Size for Cuffs & Chains',
    excerpt:
      'A quick guide to measuring your wrist accurately at home and picking between a snug or relaxed bracelet fit.',
    author: 'James Mercer',
    publishedDate: 'November 12, 2026',
    readTime: '3 min read',
    paragraphs: [
      'A comfortable bracelet should sit just above your wrist bone without sliding onto the back of your hand. Every bracelet in our shop is sized to the exact circumference of your wrist.',
      'To measure at home, wrap a flexible tape measure snugly around your wrist bone with your hand open and relaxed. Read where the tape meets zero. If you fall right between two sizes, pick the smaller size for open cuffs and the larger size for rigid bangles or heavy curb chains.',
      'Our four standard sizes—Small (15cm), Medium (17cm), Large (19cm), and Extra Large (21cm)—already include natural clasp allowance.',
    ],
    atelierTip:
      'No measuring tape handy? Wrap a strip of paper around your wrist, mark the overlap with a pen, and lay it flat against any ruler.',
  },
  {
    id: 'gold-vermeil-care',
    slug: 'caring-for-18k-gold-vermeil-and-calfskin',
    category: 'Care Notes',
    title: '18k Gold Vermeil vs. Standard Plating: What to Know',
    excerpt:
      'Why 2.5 microns of 18k gold over solid 925 sterling silver lasts longer and how to care for metal and leather pieces.',
    author: 'Claire Bennett',
    publishedDate: 'October 28, 2026',
    readTime: '4 min read',
    paragraphs: [
      'Standard fashion jewellery uses thin plating under 0.5 microns over brass, which tends to rub off quickly against sleeves and skin. True gold vermeil requires a solid 925 sterling silver base coated with at least 2.5 microns of 18k gold.',
      'Because the base metal is solid sterling silver, vermeil pieces remain hypoallergenic and hold their finish across years of regular wear.',
      'For braided calfskin bracelets, avoid soaking the leather in water and wipe metal clasps dry with a soft cotton cloth before storing.',
    ],
    atelierTip:
      'Put on lotions or cologne a couple of minutes before wearing gold vermeil cuffs or natural gemstone strands.',
  },
];

export const SEEDED_SAMPLE_ORDER: OrderRecord = {
  orderNumber: 'MR-1042',
  createdAt: '2026-11-28T14:22:00.000Z',
  status: 'In Transit',
  customer: {
    fullName: 'Rachel Meyer',
    email: 'rachel.meyer@example.com',
    phone: '+1 (415) 555-0184',
    address: '742 Sutter Street, Apt 4B, San Francisco, CA 94109, United States',
  },
  items: [
    {
      key: 'hammered-gold-cuff|M (17cm)|18k Yellow Gold',
      productId: 'hammered-gold-cuff',
      sku: 'MR-CUF-01',
      name: 'Hammered 18k Gold Open Cuff',
      category: 'Gold Vermeil',
      image: '/src/assets/images/product_aurelia_cuff_1796189641521.jpg',
      price: 168,
      size: 'M (17cm)',
      finish: '18k Yellow Gold',
      quantity: 1,
    },
  ],
  subtotal: 168,
  discountCode: 'SAVE10',
  discountAmount: 16.8,
  shippingCost: 0,
  taxAmount: 12.1,
  total: 163.3,
  shippingMethod: 'standard',
  paymentMethod: 'card',
  paymentSummary: 'Visa ending in 4242 · Paid',
  estimatedDelivery: 'December 4, 2026',
  timeline: [
    {
      label: 'Order Confirmed',
      timestamp: 'Nov 28, 2026 · 02:22 PM',
      detail: 'Order #MR-1042 received and payment verified.',
      completed: true,
    },
    {
      label: 'Quality Check & Packing',
      timestamp: 'Nov 29, 2026 · 09:40 AM',
      detail: 'Clasp and sizing checked, packed in linen gift box.',
      completed: true,
    },
    {
      label: 'In Transit',
      timestamp: 'Nov 30, 2026 · 04:15 PM',
      detail: 'Shipped via insured courier · Tracking #DHL-8841209.',
      completed: true,
    },
    {
      label: 'Delivered',
      timestamp: 'Estimated Dec 4, 2026',
      detail: 'Signature required upon delivery.',
      completed: false,
    },
  ],
};
