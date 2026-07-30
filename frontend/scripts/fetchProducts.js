import https from 'https';

const API_BASE_URL = 'https://khalidelectronics.co.ke';

export async function fetchProducts() {
  return new Promise((resolve, reject) => {
    https.get(`${API_BASE_URL}/api/products`, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

export async function fetchCategories() {
  return new Promise((resolve, reject) => {
    https.get(`${API_BASE_URL}/api/categories`, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

export async function fetchBlogs() {
  return new Promise((resolve, reject) => {
    https.get(`${API_BASE_URL}/api/blogs`, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

export function extractSEOData(product) {
  const name = product.name || 'Product';
  const brand = 'Khalid Electronics';
  
  // Meta title - ensure it's a string
  const metaTitle = String(product.meta_title || `${name} Price in Kenya | ${brand}`);
  
  // Meta description - ensure it's a string
  const metaDescription = String(
    product.meta_description || 
    product.short_description || 
    product.long_description || 
    `Buy ${name} at the best price in Kenya. Fast delivery and pay on delivery available at ${brand}.`
  );
  
  // Clean and truncate title
  const title = metaTitle.length > 60 ? metaTitle.substring(0, 57) + '...' : metaTitle;
  
  // Clean and truncate description
  let description = metaDescription.replace(/\s+/g, ' ').trim();
  if (description.length > 160) {
    description = description.substring(0, 157) + '...';
  }
  
  return {
    title,
    description,
    image: product.image_url || product.images?.[0]?.url || '/khalid-logo.png',
    price: product.price || 0,
    currency: 'KES',
    availability: product.stock_quantity > 0 ? 'InStock' : 'OutOfStock',
    brand: product.brand || 'Khalid Electronics',
    sku: product.sku || product.id,
    category: product.category?.name || 'Electronics'
  };
}
