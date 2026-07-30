import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchProducts, fetchCategories } from './fetchProducts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://khalidelectronics.co.ke';

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

function generateSitemapXML(urls) {
  const urlEntries = urls.map(url => `
  <url>
    <loc>${url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`).join('');
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;
}

async function generateSitemap() {
  console.log('🗺️  Generating sitemap.xml...\n');
  
  const today = formatDate(new Date());
  const urls = [];
  
  // Homepage
  urls.push({
    loc: BASE_URL,
    lastmod: today,
    changefreq: 'daily',
    priority: '1.0'
  });
  
  // Shop page
  urls.push({
    loc: `${BASE_URL}/shop`,
    lastmod: today,
    changefreq: 'daily',
    priority: '0.9'
  });
  
  // Static pages
  const staticPages = [
    { path: '/about', priority: '0.7', changefreq: 'monthly' },
    { path: '/contact', priority: '0.8', changefreq: 'monthly' },
    { path: '/blog', priority: '0.6', changefreq: 'weekly' },
    { path: '/privacy', priority: '0.5', changefreq: 'yearly' },
    { path: '/terms', priority: '0.5', changefreq: 'yearly' },
    { path: '/delivery', priority: '0.6', changefreq: 'monthly' },
    { path: '/returns', priority: '0.6', changefreq: 'monthly' },
    { path: '/shipping', priority: '0.6', changefreq: 'monthly' },
    { path: '/careers', priority: '0.5', changefreq: 'monthly' }
  ];
  
  staticPages.forEach(page => {
    urls.push({
      loc: `${BASE_URL}${page.path}`,
      lastmod: today,
      changefreq: page.changefreq,
      priority: page.priority
    });
  });
  
  // Fetch and add products
  console.log('📦 Fetching products...');
  const products = await fetchProducts();
  console.log(`✅ Found ${products.length} products\n`);
  
  products.forEach(product => {
    urls.push({
      loc: `${BASE_URL}/product/${product.slug}`,
      lastmod: product.updated_at ? formatDate(new Date(product.updated_at)) : today,
      changefreq: 'weekly',
      priority: '0.8'
    });
  });
  
  // Fetch and add categories
  console.log('📂 Fetching categories...');
  const categories = await fetchCategories();
  console.log(`✅ Found ${categories.length} categories\n`);
  
  categories.forEach(category => {
    urls.push({
      loc: `${BASE_URL}/category/${category.slug}`,
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.7'
    });
  });
  
  // Generate XML
  console.log('📝 Generating sitemap XML...');
  const xml = generateSitemapXML(urls);
  
  // Write to file
  const distDir = path.join(__dirname, '../dist');
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  
  fs.writeFileSync(sitemapPath, xml);
  
  console.log(`✅ Sitemap generated: ${sitemapPath}`);
  console.log(`📊 Total URLs: ${urls.length}\n`);
  console.log('🎉 Done! Upload sitemap.xml to your server.\n');
}

generateSitemap().catch(error => {
  console.error('❌ Error generating sitemap:', error);
  process.exit(1);
});
