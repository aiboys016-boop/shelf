import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://qgpfqgtjmusghebcctxf.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_jtk--vXjIiLC-tpgNQ9j9Q_Eu8kkFxo';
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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB0bA7YuPiacyMaBjShO1y9mLp8qI1UmmwIwW8JOd8VeCes5rRY1jfJhATvlCDb4sPiFj7iEYqIfncMKHcfwr-Fe0MtSdOe3bY3ad1OQRdopwQ_AEc3jROa8gdIYQouQGsjIxuIedx5jsu-UnJqeJK8UT4ZeNLtuv5I5Qgojn-WAYklquACurLEYAWx7boBpIaFRGfjX9Arh7jQ4mPAd4rrqsz6DF9cBXQ2_VuNBohmvXoU1duNbSvY7Q',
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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDkLjrDN9_5t0NkcsTwvVQD4JUsMAlQ5xQ1N-zVgSUPcDhFPspeIWM35lSyAzA2omBnNPvwRXMZ-I7SNeV1Og5E8NSaIe6Ss6ZovmMaBSQDoE8ucWnSa9dsMqKPxa3Q5rMmKEMX-6-_NTSoZ76YtIzZpzyBx7_0sGd5JF8421Cl_p8X4bRBOV3sfgIqKpQTjVRxnnnGX32JNBBpD90uCDZz-v-LulvQpKdE4IxDnyK0ekSL4dX5oNzs1g',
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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDx_WdUmuF9Xiu8lc6PKpBy9LYMsieUlTYS5nBMrULS780wKNFyRNYp2GVWzyf42oZoVYpxRdTXvceDVFMSljad27IUPpBizvvNZW534A3Q8NU9bLfbAx2RckNfXdyjw2KOe9t9p0sfbSRvnq2JsEe_Y2JL5-lQztczao695NZJsV1AF8_CyuZI5c522Ny2t4hCQEgDmTjkozB0RGCgubctNbOkGVVqLk9yAVffi2oWkOxQJ5gqOiM46k0hpbvhwUeKZ54',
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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCS897yuQDJo5AQTCm6J9vdINeqA8RKDwk51YpIpKZgQqj-bQuIfzAzOjjdaCm5BBVRIdK1G9mCCER84fmpC90_zGUZfEBsvlu1Gg1sj-4h4d3cxHyjZJdTYv6goNpF0y10iz2IQhCqUuzQ9ktm91SriCAnRL4pEY5a-qb8ssdPhJSipgloOdScZJQNiRK9Lw--JY0UBWvDcjkPOEhlAFhr9cC2BmGTXh3W99gsuumBmYcq5shRCUn7WA',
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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAZNzmk8EqyjrGceMNj9nnlmQkJX3Qn-HXMltGCwIRHqOBZUJBcT9BQeWMQHiarSWYBupNxUjwNQf1Gk3pjVUBladcYnOuCfB33XuISfrLpvMLjh-c1W6j6ruYDK9Pv90M_0uSDbiiTaCFHr7OxdboHGNtub3LYvujDDwSNDn2T9Xryn-RaIKhBtt_g4tn9Gb-jKJPCsHl8KLGHNz0oAQyGUwhzs5LjNppfp4DsWvEq1uSHDYCG2tClaw',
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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCDqtlwpsMFSWBoOU-40dOBm9gN8lbwLL5s-ltflL1cz06hmDIjkFM_7rH_KJCjqpG-FICDoOQHzbDIVcZ0iErHeDRAhBhvtKES4JhtSW4Gt6rS4DDnoCxDQQtyCdzhKINnr8rIhST4ktQJyj9D0H78yqY2BfZRFzIa6H44zerWg5MXgKf-iNTDfa2e4I_dXh37dkIuSk_uvwqFOBZGGW7CyYMVw7kcVcclaG3ZA-iiY_ezjwmKY51PFQ',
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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAeEnzOZm7UYSTFQBZQ1Z5fUZ7Cb9PCEjidB2cG3jQM02t1lM2-hpT2sxoKB7ToU3eK6JTJXZo2EYHWxPbsoev3s-SHqV6QFEdPuTeqEnyhqiwuDn_RdfON7YuDTc-I_t1mUMwCeKcS6muTzcods_RNfDe6rQrDqqEOLSApeEmakVAokFezB48NZz6hvJmAk7_AzwOTWFSwaPMUdtN08nblz8PCux_m1cc3vsA2vooi0dVBkFPZc7cNag',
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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBssBVXBHBTKrh2fjTzNhq-7Wo5fblBh1rzCA7EghuIOR7cQSNBQczhB6MMrwn3ZziSEpyuf3wHdsUJkzdWJWNmuf5Bu9MHGoVredAsnWVW6zNuEzKGti4BxwlQ99Zf4qr9z3q9_gNrVJUi746K0-0izo4Qg_9RITWZpojIvqjmYi0SJsPv1do9cPH2v4oiq6IeQpwdsoEdk0RDwYDiMMjBWSCtllFqaYz9qN_vAhAQYMG6igav4B3k-w',
    affiliateUrl: 'https://www.meesho.com/afinvite/374453404:youtubelongform:12492338?extid=gpc4vn&utmsource=instagramreels',
    meeshoCode: 's-gpc4vn',
    isPublished: true,
  }
];

let cachedProducts = null;
let cacheTimestamp = 0;
const CACHE_TTL_MS = 60 * 1000; // 60 seconds memory cache

export async function getAllProducts() {
  const now = Date.now();
  if (cachedProducts && (now - cacheTimestamp < CACHE_TTL_MS)) {
    return cachedProducts;
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return cachedProducts || STATIC_PRODUCTS;
    }

    const mapped = data.map((item, idx) => {
      const fallback = STATIC_PRODUCTS[idx % STATIC_PRODUCTS.length];
      const extId = (item.product_url || item.affiliate_link || '').match(/\/p\/([a-zA-Z0-9]+)/)?.[1] || 'find';

      return {
        id: String(item.id),
        title: item.title || fallback.title,
        category: item.category || fallback.category,
        price: Number(item.price || fallback.price),
        mrp: Number(item.original_price || item.price * 2 || fallback.mrp),
        discount: item.original_price ? `${Math.round((1 - item.price / item.original_price) * 100)}% OFF` : fallback.discount,
        rating: Number(item.rating || 4.8),
        reviewsCount: Number(item.reviews_count || item.rating_count || fallback.reviewsCount),
        image: item.main_image || fallback.image,
        affiliateUrl: item.affiliate_link || item.affiliate_url || fallback.affiliateUrl,
        meeshoCode: `s-${extId}`,
        isPublished: true,
      };
    });

    cachedProducts = mapped;
    cacheTimestamp = now;
    return mapped;
  } catch {
    return cachedProducts || STATIC_PRODUCTS;
  }
}

let cachedOrders = null;
let ordersCacheTimestamp = 0;

export async function getLiveOrders() {
  const now = Date.now();
  if (cachedOrders && (now - ordersCacheTimestamp < CACHE_TTL_MS)) {
    return cachedOrders;
  }

  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (error || !data || data.length === 0) {
      return cachedOrders || [
        { id: 'SHF-9021', customer: 'Ananya Sharma', city: 'Mumbai', amount: '₹1,249', items: '2 items', status: 'Delivered', date: 'Oct 09, 2026' },
        { id: 'SHF-9022', customer: 'Rohan Verma', city: 'Bengaluru', amount: '₹499', items: '1 item', status: 'Pending', date: 'Oct 09, 2026' },
        { id: 'SHF-9023', customer: 'Priya Patel', city: 'Ahmedabad', amount: '₹1,899', items: '3 items', status: 'Delivered', date: 'Oct 08, 2026' },
        { id: 'SHF-9024', customer: 'Deepak Rao', city: 'Hyderabad', amount: '₹749', items: '1 item', status: 'Pending', date: 'Oct 08, 2026' },
        { id: 'SHF-9025', customer: 'Sneha Kapoor', city: 'Delhi NCR', amount: '₹2,150', items: '4 items', status: 'Delivered', date: 'Oct 07, 2026' },
      ];
    }

    const mapped = data.map((ord) => ({
      id: String(ord.id || ord.order_id || 'SHF-ORD'),
      customer: ord.customer_name || ord.name || 'Verified Buyer',
      city: ord.city || ord.address || 'India',
      amount: `₹${Number(ord.total_amount || ord.price || 599).toLocaleString('en-IN')}`,
      items: ord.items_count ? `${ord.items_count} items` : '1 item',
      status: ord.status || 'Delivered',
      date: ord.created_at ? new Date(ord.created_at).toLocaleDateString('en-IN', { month: 'short', day: '2-digit', year: 'numeric' }) : 'Today',
    }));

    cachedOrders = mapped;
    ordersCacheTimestamp = now;
    return mapped;
  } catch {
    return cachedOrders || [
      { id: 'SHF-9021', customer: 'Ananya Sharma', city: 'Mumbai', amount: '₹1,249', items: '2 items', status: 'Delivered', date: 'Oct 09, 2026' },
      { id: 'SHF-9022', customer: 'Rohan Verma', city: 'Bengaluru', amount: '₹499', items: '1 item', status: 'Pending', date: 'Oct 09, 2026' },
      { id: 'SHF-9023', customer: 'Priya Patel', city: 'Ahmedabad', amount: '₹1,899', items: '3 items', status: 'Delivered', date: 'Oct 08, 2026' },
      { id: 'SHF-9024', customer: 'Deepak Rao', city: 'Hyderabad', amount: '₹749', items: '1 item', status: 'Pending', date: 'Oct 08, 2026' },
      { id: 'SHF-9025', customer: 'Sneha Kapoor', city: 'Delhi NCR', amount: '₹2,150', items: '4 items', status: 'Delivered', date: 'Oct 07, 2026' },
    ];
  }
}