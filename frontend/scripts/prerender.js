import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchProducts, extractSEOData, fetchCategories } from './fetchProducts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.join(__dirname, '..', 'dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');

/**
 * Generate SEO meta tags for a product
 */
function generateMetaTags(seoData) {
  const { title, description, image, canonicalUrl, jsonLdSchema } = seoData;
  
  return `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <link rel="canonical" href="${canonicalUrl}">
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="product">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${canonicalUrl}">
    <meta property="og:image" content="${image}">
    <meta property="og:site_name" content="Khalid Electronics">
    
    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${image}">
    
    <!-- JSON-LD Schema -->
    <script type="application/ld+json">${JSON.stringify(jsonLdSchema)}</script>
  `.trim();
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Inject SEO tags into HTML template
 */
function injectSEOTags(html, metaTags) {
  // Remove existing title and meta description from the template
  html = html.replace(/<title>.*?<\/title>/i, '');
  html = html.replace(/<meta\s+name="description"[^>]*>/i, '');
  
  // Inject new tags right after <head>
  html = html.replace(/<head>/i, `<head>\n    ${metaTags}`);
  
  return html;
}

/**
 * Create directory recursively
 */
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Main prerender function
 */
async function prerender() {
  console.log('🚀 Starting prerender process...\n');

  // Check if dist exists
  if (!fs.existsSync(DIST_DIR)) {
    console.error('❌ Error: dist/ directory not found. Run "npm run build" first.');
    process.exit(1);
  }

  // Check if index.html exists
  if (!fs.existsSync(INDEX_HTML)) {
    console.error('❌ Error: dist/index.html not found. Build may have failed.');
    process.exit(1);
  }

  // Read the base HTML template
  console.log('📄 Reading base HTML template...');
  const baseHtml = fs.readFileSync(INDEX_HTML, 'utf-8');

  // Fetch all products
  const products = await fetchProducts();
  
  if (!products || products.length === 0) {
    console.error('❌ Error: No products found from API');
    process.exit(1);
  }

  console.log(`\n📦 Generating prerendered pages for ${products.length} products...\n`);

  let successCount = 0;
  let errorCount = 0;

  // Generate a page for each product
  for (const product of products) {
    try {
      const seoData = extractSEOData(product);
      const metaTags = generateMetaTags(seoData);
      const productHtml = injectSEOTags(baseHtml, metaTags);

      // Create product directory
      const productDir = path.join(DIST_DIR, 'product', seoData.slug);
      ensureDir(productDir);

      // Write HTML file
      const outputPath = path.join(productDir, 'index.html');
      fs.writeFileSync(outputPath, productHtml, 'utf-8');

      successCount++;
      
      // Log progress every 50 products
      if (successCount % 50 === 0) {
        console.log(`  ✓ Generated ${successCount}/${products.length} pages...`);
      }
    } catch (error) {
      errorCount++;
      console.error(`  ✗ Failed to generate page for ${product.slug}: ${error.message}`);
    }
  }

  console.log(`\n✅ Prerendering complete!`);
  console.log(`   Success: ${successCount} pages`);
  if (errorCount > 0) {
    console.log(`   Errors: ${errorCount} pages`);
  }
  console.log(`\n📁 Output: dist/product/<slug>/index.html`);
  
  // Also prerender other important pages (home, shop, categories) with initial data
  await prerenderStaticPages(baseHtml, products, await fetchCategories());
}

/**
 * Inject initial data into HTML for instant first load
 * Prioritizes featured products to ensure homepage categories show products immediately
 */
function injectInitialData(html, products, categories) {
  // Separate featured and non-featured products
  const featuredProducts = products.filter(p => p.is_featured === true);
  const nonFeaturedProducts = products.filter(p => p.is_featured !== true);
  
  // Take up to 30 featured products, then fill remaining with non-featured
  // This ensures each category has a good chance of having featured products
  const initialProducts = [
    ...featuredProducts.slice(0, 30),
    ...nonFeaturedProducts.slice(0, Math.max(0, 20 - Math.min(30, featuredProducts.length)))
  ].slice(0, 30);
  
  console.log(`📊 Initial data: ${initialProducts.length} products (${featuredProducts.slice(0, 30).length} featured)`);
  
  const dataScript = `
    <script id="__INITIAL_DATA__">
      window.__INITIAL_DATA__ = {
        products: ${JSON.stringify(initialProducts)},
        categories: ${JSON.stringify(categories)},
        allProductsCount: ${products.length},
        timestamp: ${Date.now()}
      };
    </script>
  `;
  
  // Inject before closing </head> tag
  return html.replace('</head>', `${dataScript}</head>`);
}

/**
 * Prerender static pages (home, shop, etc.)
 */
async function prerenderStaticPages(baseHtml, products, categories) {
  console.log('\n📄 Generating static pages with initial data...');
  
  const staticPages = [
    {
      path: 'shop',
      title: 'Shop All Electronics | Khalid Electronics',
      description: 'Browse our complete collection of smartphones, laptops, tablets and electronics in Kenya. Best prices with warranty and fast delivery.',
      injectData: true
    },
    {
      path: 'about',
      title: 'About Us | Khalid Electronics',
      description: 'Learn about Khalid Electronics - Kenya\'s trusted electronics store. Quality products, genuine warranty, and excellent customer service.'
    },
    {
      path: 'contact',
      title: 'Contact Us | Khalid Electronics',
      description: 'Get in touch with Khalid Electronics. Visit our store in Nairobi or contact us via phone, email, or WhatsApp.'
    }
  ];

  for (const page of staticPages) {
    try {
      const seoData = {
        title: page.title,
        description: page.description,
        image: 'https://khalidelectronics.co.ke/og-image.jpg',
        canonicalUrl: `https://khalidelectronics.co.ke/${page.path}`,
        jsonLdSchema: {
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": page.title,
          "description": page.description,
          "url": `https://khalidelectronics.co.ke/${page.path}`
        }
      };
      
      const metaTags = generateMetaTags(seoData);
      let pageHtml = injectSEOTags(baseHtml, metaTags);
      
      // Inject initial data for pages that need it (shop page)
      if (page.injectData && products && categories) {
        pageHtml = injectInitialData(pageHtml, products, categories);
      }
      
      const pageDir = path.join(DIST_DIR, page.path);
      ensureDir(pageDir);
      
      const outputPath = path.join(pageDir, 'index.html');
      fs.writeFileSync(outputPath, pageHtml, 'utf-8');
      
      console.log(`  ✓ Generated /${page.path}${page.injectData ? ' (with initial data)' : ''}`);
    } catch (error) {
      console.error(`  ✗ Failed to generate /${page.path}: ${error.message}`);
    }
  }
  
  // Also inject data into homepage (index.html)
  console.log('\n📄 Injecting initial data into homepage...');
  try {
    const indexPath = path.join(DIST_DIR, 'index.html');
    let indexHtml = fs.readFileSync(indexPath, 'utf-8');
    indexHtml = injectInitialData(indexHtml, products, categories);
    fs.writeFileSync(indexPath, indexHtml, 'utf-8');
    console.log('  ✓ Homepage updated with initial data');
  } catch (error) {
    console.error('  ✗ Failed to update homepage:', error.message);
  }
}

// Run prerender
prerender().catch(error => {
  console.error('\n❌ Prerender failed:', error.message);
  process.exit(1);
});
