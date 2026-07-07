import https from 'https';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CACHE_FILE = path.join(__dirname, 'products-cache.json');
const API_URL = 'https://khalidelectronics.co.ke/api/products';
const FALLBACK_API_URL = 'http://khalidelectronics.co.ke/api/products';

/**
 * Fetch all products from the API
 * Uses cached data if available and fresh (< 1 hour old)
 */
export async function fetchProducts(forceRefresh = false) {
  // Check cache first
  if (!forceRefresh && fs.existsSync(CACHE_FILE)) {
    const stats = fs.statSync(CACHE_FILE);
    const ageInMs = Date.now() - stats.mtimeMs;
    const oneHour = 60 * 60 * 1000;
    
    if (ageInMs < oneHour) {
      console.log('📦 Using cached product data...');
      const cached = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf-8'));
      return cached;
    }
  }

  console.log('🌐 Fetching products from API...');
  
  return new Promise((resolve, reject) => {
    const tryFetch = (url, protocol) => {
      protocol.get(url, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const products = JSON.parse(data);
            
            if (!Array.isArray(products)) {
              throw new Error('API did not return an array');
            }

            console.log(`✅ Fetched ${products.length} products`);
            
            // Cache the data
            fs.writeFileSync(CACHE_FILE, JSON.stringify(products, null, 2));
            console.log('💾 Cached product data');
            
            resolve(products);
          } catch (error) {
            reject(new Error(`Failed to parse API response: ${error.message}`));
          }
        });
      }).on('error', (error) => {
        if (url === API_URL) {
          console.log('⚠️  HTTPS failed, trying HTTP...');
          tryFetch(FALLBACK_API_URL, http);
        } else {
          reject(new Error(`Failed to fetch products: ${error.message}`));
        }
      });
    };

    tryFetch(API_URL, https);
  });
}

/**
 * Extract SEO data from a product
 */
export function extractSEOData(product) {
  const slug = product.slug;
  const title = product.meta_title || `${product.name} | Khalid Electronics`;
  const description = product.meta_description || product.short_description || product.long_description || `Buy ${product.name} at the best price in Kenya.`;
  
  // Get first image or fallback
  const image = product.images && product.images.length > 0 
    ? product.images[0].image_url 
    : 'https://khalidelectronics.co.ke/og-image.jpg';
  
  const canonicalUrl = `https://khalidelectronics.co.ke/product/${slug}`;
  
  // Parse JSON-LD schema (might be string or object)
  let jsonLdSchema;
  if (typeof product.json_ld_schema === 'string') {
    try {
      jsonLdSchema = JSON.parse(product.json_ld_schema);
    } catch (e) {
      jsonLdSchema = null;
    }
  } else {
    jsonLdSchema = product.json_ld_schema;
  }
  
  // Fallback schema if not provided
  if (!jsonLdSchema) {
    jsonLdSchema = {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": product.name,
      "description": description,
      "image": [image],
      "sku": product.id?.toString() || slug,
      "offers": {
        "@type": "Offer",
        "url": canonicalUrl,
        "priceCurrency": product.price_currency || "KES",
        "price": product.min_price?.toString() || product.price?.toString() || "0",
        "availability": product.total_stock > 0 
          ? "https://schema.org/InStock" 
          : "https://schema.org/OutOfStock",
        "itemCondition": "https://schema.org/NewCondition"
      }
    };
  }

  return {
    slug,
    title,
    description,
    image,
    canonicalUrl,
    jsonLdSchema
  };
}

/**
 * Fetch all categories from the API
 */
export async function fetchCategories() {
  const CATEGORIES_API_URL = 'https://khalidelectronics.co.ke/api/categories';
  const FALLBACK_CATEGORIES_URL = 'http://khalidelectronics.co.ke/api/categories';
  
  console.log('🏷️  Fetching categories from API...');
  
  return new Promise((resolve, reject) => {
    const tryFetch = (url, protocol) => {
      protocol.get(url, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const categories = JSON.parse(data);
            
            if (!Array.isArray(categories)) {
              throw new Error('API did not return an array');
            }

            console.log(`✅ Fetched ${categories.length} categories`);
            resolve(categories);
          } catch (error) {
            reject(new Error(`Failed to parse categories response: ${error.message}`));
          }
        });
      }).on('error', (error) => {
        if (url === CATEGORIES_API_URL) {
          console.log('⚠️  HTTPS failed, trying HTTP...');
          tryFetch(FALLBACK_CATEGORIES_URL, http);
        } else {
          reject(new Error(`Failed to fetch categories: ${error.message}`));
        }
      });
    };

    tryFetch(CATEGORIES_API_URL, https);
  });
}

// CLI usage
if (import.meta.url === `file://${process.argv[1]}`) {
  fetchProducts(true)
    .then(products => {
      console.log(`\n📊 Sample product SEO data:\n`);
      const sample = extractSEOData(products[0]);
      console.log(JSON.stringify(sample, null, 2));
    })
    .catch(error => {
      console.error('❌ Error:', error.message);
      process.exit(1);
    });
}
