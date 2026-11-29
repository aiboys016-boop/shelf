import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://fniiiqowbvzcqaqbyjlb.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_mO6eijXzG97m-I0bSBroPA_EhGXkINZ';
export const MEESHO_CREATOR_LINK = 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?p_id=542355935&ext_id=8ywkin&utm_source=youtube_long_form';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const STATIC_PRODUCTS = [
  {
    id: 'shf-1',
    title: 'Minimalist Ruched Corset Crop Top',
    category: 'Tops & Tunics',
    price: 349,
    mrp: 999,
    discount: '65% OFF',
    rating: 4.8,
    reviewsCount: 342,
    image: '/images/women/w1-corset-top.webp',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=8ywkin&utmsource=instagramreels',
    meeshoCode: 's-8ywkin',
    isPublished: true,
  },
  {
    id: 'shf-2',
    title: 'Aesthetic Linen Flare Summer Dress',
    category: 'Women Dresses',
    price: 549,
    mrp: 1499,
    discount: '63% OFF',
    rating: 4.9,
    reviewsCount: 521,
    image: '/images/women/w2-linen-dress.webp',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=ae6lv9&utmsource=instagramreels',
    meeshoCode: 's-ae6lv9',
    isPublished: true,
  },
  {
    id: 'shf-3',
    title: 'Heritage Floral Embroidered Kurti Set',
    category: 'Kurtis',
    price: 499,
    mrp: 1299,
    discount: '62% OFF',
    rating: 4.8,
    reviewsCount: 884,
    image: '/images/women/w3-kurti.webp',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=hgyjn7&utmsource=instagramreels',
    meeshoCode: 's-hgyjn7',
    isPublished: true,
  },
  {
    id: 'shf-4',
    title: 'Cropped Bubble Sleeve Cardigan Top',
    category: 'Tops & Tunics',
    price: 399,
    mrp: 899,
    discount: '56% OFF',
    rating: 4.7,
    reviewsCount: 412,
    image: '/images/women/w4-cardigan.webp',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=hofzfw&utmsource=instagramreels',
    meeshoCode: 's-hofzfw',
    isPublished: true,
  },
  {
    id: 'shf-5',
    title: 'Sculpted Golden Drop Stud Earrings',
    category: 'Accessories',
    price: 189,
    mrp: 499,
    discount: '62% OFF',
    rating: 4.9,
    reviewsCount: 650,
    image: '/images/women/w5-earrings.webp',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=5xcd6h&utmsource=instagramreels',
    meeshoCode: 's-5xcd6h',
    isPublished: true,
  },
  {
    id: 'shf-6',
    title: 'Heavy Organic Canvas Carryall Tote',
    category: 'Accessories',
    price: 270,
    mrp: 699,
    discount: '61% OFF',
    rating: 4.8,
    reviewsCount: 420,
    image: '/images/women/w6-tote.webp',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=6t8k9b&utmsource=instagramreels',
    meeshoCode: 's-6t8k9b',
    isPublished: true,
  },
  {
    id: 'shf-7',
    title: 'Boxy Quilted Winter Puffer Vest',
    category: 'Winter',
    price: 599,
    mrp: 1699,
    discount: '65% OFF',
    rating: 4.6,
    reviewsCount: 198,
    image: '/images/women/w7-puffer-vest.webp',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=7ubl63&utmsource=instagramreels',
    meeshoCode: 's-7ubl63',
    isPublished: true,
  },
  {
    id: 'shf-8',
    title: 'Satin Backless Cocktail Slip Dress',
    category: 'Women Dresses',
    price: 649,
    mrp: 1799,
    discount: '64% OFF',
    rating: 4.9,
    reviewsCount: 310,
    image: '/images/women/w8-slip-dress.webp',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=gpc4vn&utmsource=instagramreels',
    meeshoCode: 's-gpc4vn',
    isPublished: true,
  },
  {
    id: 'shf-b1',
    title: 'Classic Suede Chelsea Boots — Matte Espresso',
    category: 'Footwear & Boots',
    price: 899,
    mrp: 2499,
    discount: '64% OFF',
    rating: 4.8,
    reviewsCount: 712,
    image: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=600&auto=format&fit=crop&q=80',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=chelsea01&utmsource=instagramreels',
    meeshoCode: 's-chelsea01',
    isPublished: true,
    gender: 'men',
  },
  {
    id: 'shf-b2',
    title: 'Sleek Vegan Leather Knee-High Winter Boots',
    category: 'Footwear & Boots',
    price: 999,
    mrp: 2999,
    discount: '67% OFF',
    rating: 4.9,
    reviewsCount: 428,
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&auto=format&fit=crop&q=80',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=kneeboot02&utmsource=instagramreels',
    meeshoCode: 's-kneeboot02',
    isPublished: true,
    gender: 'women',
  },
  {
    id: 'shf-c1',
    title: 'Tactical Multi-Pocket Baggy Cargo Pants',
    category: 'Men Streetwear',
    price: 699,
    mrp: 1899,
    discount: '63% OFF',
    rating: 4.7,
    reviewsCount: 890,
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=cargo01&utmsource=instagramreels',
    meeshoCode: 's-cargo01',
    isPublished: true,
    gender: 'men',
  },
  {
    id: 'shf-j1',
    title: 'Minimalist Chunky Silver Cuban Chain & Ring',
    category: 'Accessories',
    price: 249,
    mrp: 799,
    discount: '69% OFF',
    rating: 4.8,
    reviewsCount: 1104,
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=chain01&utmsource=instagramreels',
    meeshoCode: 's-chain01',
    isPublished: true,
    gender: 'unisex',
  },
  {
    id: 'shf-t1',
    title: 'Y2K Cherub Ribbed Crop Baby Tee',
    category: 'Tops & Tunics',
    price: 299,
    mrp: 799,
    discount: '63% OFF',
    rating: 4.8,
    reviewsCount: 654,
    image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600&auto=format&fit=crop&q=80',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=babytee01&utmsource=instagramreels',
    meeshoCode: 's-babytee01',
    isPublished: true,
    gender: 'women',
  }
];
/**
 * MEN_PRODUCTS — curated men's edit (12 pieces).
 * Placeholder affiliate links — owner swaps in their Meesho affiliate URLs
 * when ready (search "REPLACE-AFFILIATE" to find them all).
 * Images are local (public/images/men/*) → zero 404/CORS risk, mirror-safe.
 */
export const MEN_PRODUCTS = [
  { id: 'shf-m1', title: 'Cloud Cotton Pullover Hoodie — Parachute Beige', category: 'Men Streetwear', price: 649, mrp: 1499, discount: '57% OFF', rating: 4.7, reviewsCount: 1198, image: '/images/men/m1-hoodie-beige.jpg', affiliateUrl: 'https://www.meesho.com/replace-affiliate-m1', meeshoCode: 's-men001', isPublished: true, gender: 'men' },
  { id: 'shf-m2', title: 'Vintage Bloom Graphic Street Hoodie', category: 'Men Streetwear', price: 779, mrp: 1799, discount: '57% OFF', rating: 4.6, reviewsCount: 864, image: '/images/men/m2-hoodie-street.jpg', affiliateUrl: 'https://www.meesho.com/replace-affiliate-m2', meeshoCode: 's-men002', isPublished: true, gender: 'men' },
  { id: 'shf-m3', title: 'Y2K Zip-Up Hooded Sweatshirt Jacket — Mocha', category: 'Men Streetwear', price: 849, mrp: 1999, discount: '58% OFF', rating: 4.5, reviewsCount: 512, image: '/images/men/m3-hoodie-zip.jpg', affiliateUrl: 'https://www.meesho.com/replace-affiliate-m3', meeshoCode: 's-men003', isPublished: true, gender: 'men' },
  { id: 'shf-m4', title: 'Gothic Cross Acid-Wash Oversized Zip Hoodie', category: 'Gen Z Aesthetic & Streetwear', price: 929, mrp: 2299, discount: '60% OFF', rating: 4.8, reviewsCount: 236, image: '/images/men/m4-hoodie-goth.jpg', affiliateUrl: 'https://www.meesho.com/replace-affiliate-m4', meeshoCode: 's-men004', isPublished: true, gender: 'men' },
  { id: 'shf-m5', title: 'Wave Rider Minimal White Tee', category: 'Men Essentials', price: 299, mrp: 799, discount: '63% OFF', rating: 4.4, reviewsCount: 2210, image: '/images/men/m5-tee-surf.jpg', affiliateUrl: 'https://www.meesho.com/replace-affiliate-m5', meeshoCode: 's-men005', isPublished: true, gender: 'men' },
  { id: 'shf-m6', title: 'Rush Hour Minimalist Poster Tee — Cream', category: 'Men Essentials', price: 329, mrp: 849, discount: '61% OFF', rating: 4.5, reviewsCount: 1477, image: '/images/men/m6-tee-rush.jpg', affiliateUrl: 'https://www.meesho.com/replace-affiliate-m6', meeshoCode: 's-men006', isPublished: true, gender: 'men' },
  { id: 'shf-m7', title: 'Solar System Mostly-Harmless Tee', category: 'Men Essentials', price: 319, mrp: 799, discount: '60% OFF', rating: 4.6, reviewsCount: 918, image: '/images/men/m7-tee-solar.jpg', affiliateUrl: 'https://www.meesho.com/replace-affiliate-m7', meeshoCode: 's-men007', isPublished: true, gender: 'men' },
  { id: 'shf-m8', title: 'Heartmark Fan-Support Statement Tee', category: 'Men Essentials', price: 289, mrp: 749, discount: '61% OFF', rating: 4.3, reviewsCount: 1204, image: '/images/men/m8-tee-heart.jpg', affiliateUrl: 'https://www.meesho.com/replace-affiliate-m8', meeshoCode: 's-men008', isPublished: true, gender: 'men' },
  { id: 'shf-m9', title: 'Castor Grey Wool-Blend Plaid Shirt Jacket', category: 'Men Shirts & Jackets', price: 1099, mrp: 2799, discount: '61% OFF', rating: 4.7, reviewsCount: 402, image: '/images/men/m9-shacket-grey.jpg', affiliateUrl: 'https://www.meesho.com/replace-affiliate-m9', meeshoCode: 's-men009', isPublished: true, gender: 'men' },
  { id: 'shf-m10', title: 'Fleece-Lined Flannel Hooded Shacket', category: 'Men Shirts & Jackets', price: 899, mrp: 2199, discount: '59% OFF', rating: 4.5, reviewsCount: 318, image: '/images/men/m10-flannel-fleece.jpg', affiliateUrl: 'https://www.meesho.com/replace-affiliate-m10', meeshoCode: 's-men010', isPublished: true, gender: 'men' },
  { id: 'shf-m11', title: 'Quilted-Lined Plaid Winter Shacket — Camel', category: 'Men Shirts & Jackets', price: 949, mrp: 2399, discount: '60% OFF', rating: 4.6, reviewsCount: 265, image: '/images/men/m11-flannel-quilted.jpg', affiliateUrl: 'https://www.meesho.com/replace-affiliate-m11', meeshoCode: 's-men011', isPublished: true, gender: 'men' },
  { id: 'shf-m12', title: 'Western Plaid Hooded Flannel Shirt', category: 'Men Shirts & Jackets', price: 799, mrp: 1899, discount: '58% OFF', rating: 4.4, reviewsCount: 494, image: '/images/men/m12-flannel-western.jpg', affiliateUrl: 'https://www.meesho.com/replace-affiliate-m12', meeshoCode: 's-men012', isPublished: true, gender: 'men' },
];


let _catalogCache = { at: 0, data: null };
export async function getAllProducts() {
  // In-memory catalog cache (120s TTL) — dev/preview SSR re-runs this on every
  // route hit; without it every click pays a DB roundtrip (3.5s when offline).
  if (_catalogCache.data && Date.now() - _catalogCache.at < 120_000) return _catalogCache.data;
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      // Hard 3.5s cap — a slow/unreachable DB must never stall page render;
      // the static atelier + men's rack takes over instantly.
      .abortSignal(AbortSignal.timeout(1800));

    if (error || !data || data.length === 0) {
      _catalogCache = { at: Date.now(), data: [...STATIC_PRODUCTS, ...MEN_PRODUCTS] };
      return _catalogCache.data;
    }

    // Merge the atelier rack with the live catalog so shf-* pieces are fully
    // shoppable everywhere (PDP routes, cart pricing, search, recently-viewed).
    const live = data.map((item, idx) => {
      const fallback = STATIC_PRODUCTS[idx % STATIC_PRODUCTS.length];
      const extId = (item.product_url || item.affiliate_link || '').match(/\/p\/([a-zA-Z0-9]+)/)?.[1] || 'find';

      return {
        id: String(item.id),
        title: item.title || fallback.title,
        category: item.category || fallback.category,
        // Round to whole rupees — raw catalog math leaves ugly decimals (₹391.3)
        price: Math.round(Number(item.price || fallback.price)),
        mrp: Math.round(Number(item.original_price || item.price * 2 || fallback.mrp)),
        discount: item.original_price ? `${Math.round((1 - item.price / item.original_price) * 100)}% OFF` : fallback.discount,
        rating: Number(item.rating || 4.8),
        reviewsCount: Number(item.reviews_count || item.rating_count || fallback.reviewsCount),
        // Only trust absolute http(s) image URLs — local /images/*.webp paths
        // referenced by some rows don't exist in /public and would 404.
        image: String(item.main_image || '').startsWith('http') ? item.main_image : fallback.image,
        affiliateUrl: item.affiliate_link || item.affiliate_url || fallback.affiliateUrl,
        meeshoCode: `s-${extId}`,
        isPublished: true,
        createdAt: item.created_at || null,
      };
    });

    // Dedupe: if an atelier item was pushed into the DB from the admin console,
    // its live row must not duplicate the local definition (same id).
    const localIds = new Set([...STATIC_PRODUCTS, ...MEN_PRODUCTS].map((p) => p.id));
    _catalogCache = { at: Date.now(), data: [...STATIC_PRODUCTS, ...MEN_PRODUCTS, ...live.filter((p) => !localIds.has(p.id))] };
    return _catalogCache.data;
  } catch {
    _catalogCache = { at: Date.now(), data: [...STATIC_PRODUCTS, ...MEN_PRODUCTS] };
    return _catalogCache.data;
  }
}

export async function getLiveOrders() {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)
      .abortSignal(AbortSignal.timeout(3000));

    if (error || !data || data.length === 0) {
      return [
        { id: 'SHF-9021', customer: 'Ananya Sharma', city: 'Mumbai', amount: '₹1,249', items: '2 items', status: 'Delivered', date: 'Oct 09, 2026' },
        { id: 'SHF-9022', customer: 'Rohan Verma', city: 'Bengaluru', amount: '₹499', items: '1 item', status: 'Pending', date: 'Oct 09, 2026' },
        { id: 'SHF-9023', customer: 'Priya Patel', city: 'Ahmedabad', amount: '₹1,899', items: '3 items', status: 'Delivered', date: 'Oct 08, 2026' },
        { id: 'SHF-9024', customer: 'Deepak Rao', city: 'Hyderabad', amount: '₹749', items: '1 item', status: 'Pending', date: 'Oct 08, 2026' },
        { id: 'SHF-9025', customer: 'Sneha Kapoor', city: 'Delhi NCR', amount: '₹2,150', items: '4 items', status: 'Delivered', date: 'Oct 07, 2026' },
      ];
    }

    return data.map((ord) => ({
      id: String(ord.id || ord.order_id || 'SHF-ORD'),
      customer: ord.customer_name || ord.name || 'Verified Buyer',
      city: ord.city || ord.address || 'India',
      amount: `₹${Number(ord.total_amount || ord.price || 599).toLocaleString('en-IN')}`,
      items: ord.items_count ? `${ord.items_count} items` : '1 item',
      status: ord.status || 'Delivered',
      date: ord.created_at ? new Date(ord.created_at).toLocaleDateString('en-IN', { month: 'short', day: '2-digit', year: 'numeric' }) : 'Today',
    }));
  } catch {
    return [
      { id: 'SHF-9021', customer: 'Ananya Sharma', city: 'Mumbai', amount: '₹1,249', items: '2 items', status: 'Delivered', date: 'Oct 09, 2026' },
      { id: 'SHF-9022', customer: 'Rohan Verma', city: 'Bengaluru', amount: '₹499', items: '1 item', status: 'Pending', date: 'Oct 09, 2026' },
      { id: 'SHF-9023', customer: 'Priya Patel', city: 'Ahmedabad', amount: '₹1,899', items: '3 items', status: 'Delivered', date: 'Oct 08, 2026' },
      { id: 'SHF-9024', customer: 'Deepak Rao', city: 'Hyderabad', amount: '₹749', items: '1 item', status: 'Pending', date: 'Oct 08, 2026' },
      { id: 'SHF-9025', customer: 'Sneha Kapoor', city: 'Delhi NCR', amount: '₹2,150', items: '4 items', status: 'Delivered', date: 'Oct 07, 2026' },
    ];
  }
}

// ── Wishlink Re-Engineered: Platform Detector ──
export function detectPlatform(url = '') {
  const u = String(url || '').toLowerCase();
  if (u.includes('myntra')) return 'Myntra';
  if (u.includes('amazon') || u.includes('amzn')) return 'Amazon';
  if (u.includes('ajio')) return 'Ajio';
  if (u.includes('zara')) return 'Zara';
  if (u.includes('flipkart')) return 'Flipkart';
  if (u.includes('nykaa')) return 'Nykaa';
  if (u.includes('urbanic')) return 'Urbanic';
  if (u.includes('meesho')) return 'Meesho';
  return 'Meesho';
}

// ── Creator Profiles (for Wishlink Storefronts) ──
export const CREATOR_PROFILES = {
  shreya_fits: {
    handle: 'shreya_fits',
    name: 'Shreya Malhotra',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    bio: 'Streetwear & thrift aesthetics 🎀 140k fam\nReel outfits & viral finds from Meesho, Myntra & Amazon 👇',
    followers: '18.4K',
    productsCount: 34,
    instagram: 'https://instagram.com/shreya_fits',
  },
  malvikasitlani: {
    handle: 'malvikasitlani',
    name: 'Malvika Sitlani',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
    bio: 'Building MASIC 💛 802k+ YouTube fam\nTap any reel to grab exact outfits & makeup looks 👇',
    followers: '32.1K',
    productsCount: 55,
    instagram: 'https://instagram.com/malvikasitlaniofficial',
  },
  aarav_street: {
    handle: 'aarav_street',
    name: 'Aarav Mehta',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    bio: 'Men oversized drip & boot aesthetics ⚡\nBest streetwear steals curated across marketplaces',
    followers: '45.2K',
    productsCount: 28,
    instagram: 'https://instagram.com/aarav_street',
  },
  shelf_official: {
    handle: 'shelf_official',
    name: 'SHELF. Official',
    avatar: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=300&q=80',
    bio: 'Official curated collective ⚡ Handpicked editorial drops & lowest price finds',
    followers: '120K',
    productsCount: 60,
    instagram: 'https://instagram.com',
  },
  self_official: {
    handle: 'shelf_official',
    name: 'SHELF. Official',
    avatar: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=300&q=80',
    bio: 'Official curated collective ⚡ Handpicked editorial drops & lowest price finds',
    followers: '120K',
    productsCount: 60,
    instagram: 'https://instagram.com',
  },
};

// ── Reel & Post Feeds with Tagged Products ──
export const STATIC_REELS = [
  {
    id: 'reel-1',
    creator: 'shreya_fits',
    type: 'reels',
    title: 'College Outfits Under ₹499 You Need 🎀',
    caption: 'Everything linked below! Direct checkout on Meesho & Myntra with COD.',
    media: '/images/women/w1-corset-top.webp',
    views: '248K',
    likes: '18.2K',
    productIds: ['shf-1', 'shf-5', 'shf-j1'],
  },
  {
    id: 'reel-2',
    creator: 'shreya_fits',
    type: 'reels',
    title: 'Y2K Cargo Pants + Baby Tee Airport Drip ✈️',
    caption: 'The most flattering cargos from Meesho + silver Cuban chain set.',
    media: '/images/women/w2-linen-dress.webp',
    views: '195K',
    likes: '14.5K',
    productIds: ['shf-c1', 'shf-t1', 'shf-b1'],
  },
  {
    id: 'reel-3',
    creator: 'aarav_street',
    type: 'reels',
    title: 'Top 3 Winter Chelsea Boots & Jackets You Actually Need ❄️',
    caption: 'Stop overpaying for boots! Found the exact suede pairs under ₹800.',
    media: '/images/men/m4-chelsea.webp',
    views: '310K',
    likes: '28.6K',
    productIds: ['shf-b1', 'shf-m1', 'shf-c1'],
  },
  {
    id: 'reel-4',
    creator: 'malvikasitlani',
    type: 'reels',
    title: 'Haute Festive Chikankari Set Styling ✨',
    caption: 'My favorite Lucknowi Chikankari set with golden drop studs.',
    media: '/images/women/w3-kurti.webp',
    views: '520K',
    likes: '42.1K',
    productIds: ['shf-3', 'shf-5'],
  },
  {
    id: 'post-1',
    creator: 'shreya_fits',
    type: 'posts',
    title: 'Saturday Sunset Golden Hour Fit 🌅',
    caption: 'Cropped cardigan + earrings styling for dinner.',
    media: '/images/women/w4-cardigan.webp',
    views: '85K',
    likes: '9.8K',
    productIds: ['shf-4', 'shf-5'],
  },
  {
    id: 'post-2',
    creator: 'aarav_street',
    type: 'posts',
    title: 'Tactile Heavyweight Flannel Shoot 🍂',
    caption: 'Minimalist streetwear outfit breakdown.',
    media: '/images/men/m2-shacket.webp',
    views: '112K',
    likes: '11.3K',
    productIds: ['shf-m2', 'shf-c1'],
  },
];

// ── Curated Themed Collections ──
export const STATIC_COLLECTIONS = [
  {
    id: 'col-1',
    title: 'Winter Streetwear Edit',
    badge: '12 Items',
    image: '/images/men/m4-chelsea.webp',
    category: 'hoodies',
  },
  {
    id: 'col-2',
    title: 'Under ₹499 Steals',
    badge: '18 Items',
    image: '/images/women/w1-corset-top.webp',
    category: 'u499',
  },
  {
    id: 'col-3',
    title: 'Y2K Baggy & Cargos',
    badge: '8 Items',
    image: '/images/women/w2-linen-dress.webp',
    category: 'cargos',
  },
  {
    id: 'col-4',
    title: 'Chikankari & Ethnic Sets',
    badge: '10 Items',
    image: '/images/women/w3-kurti.webp',
    category: 'kurtis',
  },
];

