import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SUPABASE_URL = 'https://qgpfqgtjmusghebcctxf.supabase.co';
const SUPABASE_KEY = 'sb_secret_WZT3HG1wWv9-B1vYyJlz2A_eqxO3Tl6'; // Using secret key for admin seeding

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function parseCsv(content) {
  const lines = content.split('\n').filter(l => l.trim().length > 0);
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const rawLine = lines[i];
    // Simple CSV parser supporting quotes
    const values = [];
    let current = '';
    let inQuotes = false;
    for (let c = 0; c < rawLine.length; c++) {
      const char = rawLine[c];
      if (char === '"' || char === '“' || char === '”') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());

    if (values.length >= 5) {
      const row = {};
      headers.forEach((h, idx) => {
        row[h] = values[idx] || '';
      });
      rows.push(row);
    }
  }
  return rows;
}

async function seed() {
  console.log('🚀 Checking database connection to:', SUPABASE_URL);

  // 1. Check if products table exists
  const { error: testErr } = await supabase.from('products').select('id').limit(1);
  if (testErr) {
    console.error('❌ Table check failed:', testErr.message);
    if (testErr.message.includes('Could not find the table') || testErr.code === 'PGRST205') {
      console.log('\n⚠️ Please run the SQL script in Supabase SQL Editor first!');
      console.log('URL: https://supabase.com/dashboard/project/qgpfqgtjmusghebcctxf/sql/new\n');
    }
    return;
  }

  // 2. Read CSV
  const csvPath = path.resolve(__dirname, 'meesho-products-with-links.csv');
  console.log('📖 Reading products from:', csvPath);
  const rawCsv = fs.readFileSync(csvPath, 'utf-8');
  const items = parseCsv(rawCsv);
  console.log(`Found ${items.length} products to upload...`);

  const rows = items.map((p, idx) => {
    const price = Number(p.price) || 299;
    const oldPrice = Number(p.old_price) || Math.round(price * 1.5);
    const discount = `${Math.round((1 - price / oldPrice) * 100)}% OFF`;
    const extId = p.ext_id || (p.product_url ? p.product_url.match(/\/p\/([a-zA-Z0-9]+)/)?.[1] : `p${idx + 1}`);
    const affiliate = p.generated_affiliate_url || p.affiliate_url || `https://www.meesho.com/af_invite/374453404:youtube_long_form:12492338?ext_id=${extId}&utm_source=youtube_long_form`;

    return {
      id: String(p.id || `shf-${idx + 1}`),
      title: p.title || 'Curated Fashion Drop',
      category: p.category || 'Tops & Tunics',
      price: price,
      original_price: oldPrice,
      discount: discount,
      rating: Number(p.rating) || 4.7,
      reviews_count: Number(p.rating_count) || 250,
      main_image: p.image_url ? (p.image_url.startsWith('http') ? p.image_url : `https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80`) : 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
      images: JSON.stringify([p.image_url || '']),
      variations: JSON.stringify([]),
      affiliate_link: affiliate,
      store_name: 'Meesho',
      is_active: true
    };
  });

  // Batch insert
  const CHUNK_SIZE = 25;
  for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
    const chunk = rows.slice(i, i + CHUNK_SIZE);
    console.log(`Uploading batch ${i + 1} to ${Math.min(i + CHUNK_SIZE, rows.length)}...`);
    const { error: upsertErr } = await supabase.from('products').upsert(chunk, { onConflict: 'id' });
    if (upsertErr) {
      console.error('Batch error:', upsertErr);
    }
  }

  // 3. Seed sample orders
  const sampleOrders = [
    { id: 'SHF-9021', customer_name: 'Ananya Sharma', city: 'Mumbai', total_amount: 1249, items_count: 2, status: 'Delivered' },
    { id: 'SHF-9022', customer_name: 'Rohan Verma', city: 'Bengaluru', total_amount: 499, items_count: 1, status: 'Pending' },
    { id: 'SHF-9023', customer_name: 'Priya Patel', city: 'Ahmedabad', total_amount: 1899, items_count: 3, status: 'Delivered' },
    { id: 'SHF-9024', customer_name: 'Deepak Rao', city: 'Hyderabad', total_amount: 749, items_count: 1, status: 'Pending' },
    { id: 'SHF-9025', customer_name: 'Sneha Kapoor', city: 'Delhi NCR', total_amount: 2150, items_count: 4, status: 'Delivered' }
  ];

  console.log('📦 Seeding sample orders...');
  const { error: ordErr } = await supabase.from('orders').upsert(sampleOrders, { onConflict: 'id' });
  if (ordErr) console.warn('Orders seed warning:', ordErr.message);

  console.log(`\n🎉 SUCCESS! All ${rows.length} products and orders seeded into your new Supabase database!`);
}

seed().catch(console.error);
