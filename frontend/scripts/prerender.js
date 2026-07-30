import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchProducts, fetchCategories, fetchBlogs, extractSEOData } from './fetchProducts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distDir = path.join(__dirname, '../dist');
const templatePath = path.join(distDir, 'index.html');

function escapeHtml(text) {
  if (text === null || text === undefined) {
    return '';
  }
  const str = String(text);
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return str.replace(/[&<>"']/g, m => map[m]);
}

function generateMetaTags(seo, url) {
  const fullUrl = `https://khalidelectronics.co.ke${url}`;
  
  return `
    <title>${escapeHtml(seo.title)}</title>
    <meta name="description" content="${escapeHtml(seo.description)}" />
    <link rel="canonical" href="${fullUrl}" />
    
    <!-- Open Graph -->
    <meta property="og:title" content="${escapeHtml(seo.title)}" />
    <meta property="og:description" content="${escapeHtml(seo.description)}" />
    <meta property="og:image" content="${seo.image}" />
    <meta property="og:url" content="${fullUrl}" />
    <meta property="og:type" content="product" />
    
    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(seo.title)}" />
    <meta name="twitter:description" content="${escapeHtml(seo.description)}" />
    <meta name="twitter:image" content="${seo.image}" />
  `;
}

function generateProductSchema(product, seo) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "description": seo.description,
    "image": seo.image,
    "brand": {
      "@type": "Brand",
      "name": seo.brand
    },
    "offers": {
      "@type": "Offer",
      "price": seo.price,
      "priceCurrency": seo.currency,
      "availability": `https://schema.org/${seo.availability}`,
      "url": `https://khalidelectronics.co.ke/product/${product.slug}`
    },
    "sku": seo.sku
  };
}

function injectSEOTags(html, metaTags, product = null, category = null) {
  // Replace title and meta tags in head
  html = html.replace(/<title>.*?<\/title>/i, '');
  html = html.replace(/<meta name="description"[^>]*>/i, '');
  html = html.replace(/<head>/i, `<head>\n${metaTags}`);
  
  // Inject structured data
  if (product) {
    const seo = extractSEOData(product);
    const schema = generateProductSchema(product, seo);
    const schemaScript = `\n<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`;
    html = html.replace(/<\/head>/i, `${schemaScript}\n</head>`);
    
    // Inject noscript content for SEO crawlers
    const categorySlug = product.category?.slug || 'shop';
    const categoryName = product.category?.name || 'Shop';
    
    const noscriptContent = `
    <noscript>
      <div class="max-w-7xl mx-auto px-4 py-8">
        <nav aria-label="Breadcrumb" class="mb-4">
          <a href="/" class="text-blue-600 hover:underline">Home</a>
          <span class="mx-2">/</span>
          <a href="/shop" class="text-blue-600 hover:underline">Shop</a>
          <span class="mx-2">/</span>
          <a href="/category/${categorySlug}" class="text-blue-600 hover:underline">${escapeHtml(categoryName)}</a>
          <span class="mx-2">/</span>
          <span>${escapeHtml(product.name)}</span>
        </nav>
        <h2 class="text-3xl font-bold mb-4">${escapeHtml(product.name)}</h2>
        <p class="mb-4">${escapeHtml(seo.description)}</p>
        <div class="mb-2"><strong>Price:</strong> KES ${seo.price.toLocaleString()}</div>
        <div class="mb-2"><strong>Category:</strong> <a href="/category/${categorySlug}" class="text-blue-600 hover:underline">${escapeHtml(categoryName)}</a></div>
        <div class="mb-2"><strong>Brand:</strong> ${escapeHtml(seo.brand)}</div>
        <div class="mb-2"><strong>SKU:</strong> ${escapeHtml(seo.sku)}</div>
        <div class="mb-4"><strong>Availability:</strong> ${seo.availability === 'InStock' ? 'In Stock' : 'Out of Stock'}</div>
        <a href="/shop" class="inline-block bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">Browse All Products</a>
      </div>
    </noscript>`;
    
    html = html.replace(/<body[^>]*>/i, (match) => `${match}\n${noscriptContent}`);
  }
  
  if (category) {
    const noscriptContent = `
    <noscript>
      <div class="max-w-7xl mx-auto px-4 py-8">
        <nav aria-label="Breadcrumb" class="mb-4">
          <a href="/" class="text-blue-600 hover:underline">Home</a>
          <span class="mx-2">/</span>
          <a href="/shop" class="text-blue-600 hover:underline">Shop</a>
          <span class="mx-2">/</span>
          <span>${escapeHtml(category.name)}</span>
        </nav>
        <h2 class="text-2xl font-bold mb-4">${escapeHtml(category.name)}</h2>
        <p class="mb-4">${escapeHtml(category.description || `Browse ${category.name} products`)}</p>
        <a href="/shop" class="inline-block bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">View All Categories</a>
      </div>
    </noscript>`;
    
    html = html.replace(/<body[^>]*>/i, (match) => `${match}\n${noscriptContent}`);
  }
  
  return html;
}

async function prerenderProductPages() {
  console.log('📦 Fetching products...');
  const products = await fetchProducts();
  console.log(`✅ Found ${products.length} products\n`);
  
  const template = fs.readFileSync(templatePath, 'utf-8');
  let successCount = 0;
  let errorCount = 0;
  
  for (const product of products) {
    try {
      const productDir = path.join(distDir, 'product', product.slug);
      fs.mkdirSync(productDir, { recursive: true });
      
      const seo = extractSEOData(product);
      const url = `/product/${product.slug}`;
      const metaTags = generateMetaTags(seo, url);
      const html = injectSEOTags(template, metaTags, product);
      
      fs.writeFileSync(path.join(productDir, 'index.html'), html);
      successCount++;
      
      if (successCount % 50 === 0) {
        console.log(`   Prerendered ${successCount}/${products.length} products...`);
      }
    } catch (error) {
      console.error(`❌ Error prerendering ${product.name}:`, error.message);
      errorCount++;
    }
  }
  
  console.log(`\n✅ Prerendered ${successCount} product pages`);
  if (errorCount > 0) {
    console.log(`⚠️  ${errorCount} errors`);
  }
}

async function prerenderCategoryPages() {
  console.log('\n📂 Fetching categories...');
  const categories = await fetchCategories();
  console.log(`✅ Found ${categories.length} categories\n`);
  
  const template = fs.readFileSync(templatePath, 'utf-8');
  let successCount = 0;
  
  for (const category of categories) {
    try {
      const categoryDir = path.join(distDir, 'category', category.slug);
      fs.mkdirSync(categoryDir, { recursive: true });
      
      const title = `${category.name} - Shop Online in Kenya | Khalid Electronics`;
      const description = category.description || 
        `Browse ${category.name} products at Khalid Electronics. Best prices in Kenya with fast delivery and pay on delivery.`;
      
      const seo = {
        title: title.length > 60 ? title.substring(0, 57) + '...' : title,
        description: description.length > 160 ? description.substring(0, 157) + '...' : description,
        image: category.image_url || '/khalid-logo.png'
      };
      
      const url = `/category/${category.slug}`;
      const metaTags = generateMetaTags(seo, url);
      const html = injectSEOTags(template, metaTags, null, category);
      
      fs.writeFileSync(path.join(categoryDir, 'index.html'), html);
      successCount++;
    } catch (error) {
      console.error(`❌ Error prerendering category ${category.name}:`, error.message);
    }
  }
  
  console.log(`✅ Prerendered ${successCount} category pages\n`);
}

async function prerenderBlogPages() {
  console.log('📝 Fetching blog posts...');
  const blogs = await fetchBlogs();
  console.log(`✅ Found ${blogs.length} blog posts\n`);
  
  const template = fs.readFileSync(templatePath, 'utf-8');
  let successCount = 0;
  
  for (const blog of blogs) {
    try {
      const blogDir = path.join(distDir, 'blog', blog.slug);
      fs.mkdirSync(blogDir, { recursive: true });
      
      const title = blog.meta_title || `${blog.title} | Khalid Electronics Blog`;
      const description = blog.meta_description || blog.excerpt || blog.content?.substring(0, 157) + '...';
      
      const seo = {
        title: title.length > 60 ? title.substring(0, 57) + '...' : title,
        description: description.length > 160 ? description.substring(0, 157) + '...' : description,
        image: blog.featured_image || '/khalid-logo.png'
      };
      
      const url = `/blog/${blog.slug}`;
      const metaTags = generateMetaTags(seo, url);
      const html = injectSEOTags(template, metaTags);
      
      fs.writeFileSync(path.join(blogDir, 'index.html'), html);
      successCount++;
    } catch (error) {
      console.error(`❌ Error prerendering blog ${blog.title}:`, error.message);
    }
  }
  
  console.log(`✅ Prerendered ${successCount} blog pages\n`);
}

async function prerenderStaticPages() {
  console.log('📄 Prerendering static pages...');
  const template = fs.readFileSync(templatePath, 'utf-8');
  
  const staticPages = [
    { path: '', title: 'Shop Smartphones, Laptops & Apple Products | Samsung Kenya', description: 'Shop smartphones, laptops & electronics in Kenya. Best prices on iPhone, Samsung, MacBook with warranty & fast delivery in Nairobi.' },
    { path: 'shop', title: 'Shop All Products | Khalid Electronics', description: 'Browse all electronics products at Khalid Electronics Kenya. Smartphones, laptops, tablets and more with fast delivery.' },
    { path: 'about', title: 'About Us | Khalid Electronics | Your Trusted Store', description: 'Learn about Khalid Electronics - Nairobi\'s trusted electronics store. We offer smartphones, laptops & tablets at the best prices with warranty & fast delivery.' },
    { path: 'contact', title: 'Contact Us | Khalid Electronics', description: 'Get in touch with Khalid Electronics. Visit our store in Nairobi or contact us online.' },
    { path: 'blog', title: 'Electronics Blog & Tech News | Khalid Electronics', description: 'Read the latest tech news, product reviews, and buying guides for smartphones, laptops, and electronics in Kenya.' },
    { path: 'cart', title: 'Shopping Cart | Khalid Electronics', description: 'Review your shopping cart and proceed to checkout at Khalid Electronics Kenya.' },
    { path: 'track-order', title: 'Track Your Order | Khalid Electronics', description: 'Track your order status and delivery information at Khalid Electronics Kenya.' }
  ];
  
  for (const page of staticPages) {
    try {
      const pageDir = path.join(distDir, page.path);
      fs.mkdirSync(pageDir, { recursive: true });
      
      const metaTags = generateMetaTags(
        { title: page.title, description: page.description, image: '/khalid-logo.png' },
        `/${page.path}`
      );
      const html = injectSEOTags(template, metaTags);
      
      fs.writeFileSync(path.join(pageDir, 'index.html'), html);
      console.log(`   ✅ ${page.path}`);
    } catch (error) {
      console.error(`   ❌ Error prerendering ${page.path}:`, error.message);
    }
  }
}

async function main() {
  console.log('🚀 Starting prerendering...\n');
  
  try {
    await prerenderProductPages();
    await prerenderCategoryPages();
    await prerenderBlogPages();
    await prerenderStaticPages();
    
    console.log('\n✅ Prerendering complete!\n');
  } catch (error) {
    console.error('❌ Prerendering failed:', error);
    process.exit(1);
  }
}

main();
