# Khalid Electronics - Backend Architecture & API Documentation

## System Overview

This is a production-grade, Python/Flask backend utilizing a SQLite database (via SQLAlchemy) and Alembic (via Flask-Migrate) for safe schema migrations. It is designed to mirror world-class e-commerce standards, handling deep product complexities, strict security, and dynamic SEO generation.

### API Statistics

- **Total Endpoints:** 40+
- **Database Tables:** 14
- **Authentication:** JWT-based with role management
- **File Upload:** Supported (images up to 5MB)
- **Content Management:** Full blog and newsletter system
- **Social Features:** Comments and product reviews

### Recent Updates (March 2026)

- ✅ Implemented variant-centric product model
- ✅ Added product attributes and variant attribute values
- ✅ Enhanced order system with variant tracking
- ✅ Fixed low stock alerts for variant-based inventory
- ✅ Added blog management system with image upload
- ✅ Implemented comment system with moderation
- ✅ Added product review system with star ratings
- ✅ Implemented newsletter subscription system
- ✅ Added brand management
- ✅ File upload endpoint for images
- ✅ Enhanced admin capabilities
- ✅ Added order deletion for cancelled orders
- ✅ Extended JWT session to 8 hours

### Developer

**Developed by:** Moses Mutiysa  
**Project:** Khalid Electronics E-Commerce Platform  
**Year:** 2026

## Core Architectural Features Built

1. **JWT Authentication & Strict Validation:** Uses `Bcrypt` for password hashing and `Flask-JWT-Extended` for role-based access. Custom Regex validators enforce strong passwords and correct email/Kenyan phone formats.
2. **Hierarchical Category Tree:** Uses an Adjacency List pattern (`parent_id`) allowing infinite nesting (e.g., Phones -> Apple -> iPhone 14 Series). Searching a parent category dynamically fetches products from all its children.
3. **Variant-Centric Product Model:** Products serve as templates with base specifications. All pricing, stock, and SKU data lives in ProductVariant records. Each variant can have unique color, storage, price, discount_price, and stock_quantity.
4. **Product Attributes System:** Dynamic ProductAttribute records define available attributes (Color, Storage, SIM Type, etc.) with their possible values. VariantAttributeValue links each variant to its specific attribute values.
5. **Faceted Filtering Engine:** The `specifications` column utilizes a flexible JSON structure. The backend intercepts dynamic query parameters and filters at both product and variant levels.
6. **Product Variants & Image Galleries:** Products support one-to-many relationships for image galleries (with mandatory SEO `alt_text`) and variants (unique SKUs, prices, and attributes like Color/Storage).
7. **Dynamic SEO & Reviews:** A public reviews system automatically calculates the `average_rating` and `review_count`, injecting a complete `AggregateRating` JSON-LD schema into the product response for Google Search.
8. **Cross-Selling Engine:** A self-referential many-to-many relationship links products to each other to power the "Frequently Bought Together" frontend section.
9. **Promotional Discount Engine:** A robust coupon system handling percentage/fixed discounts, expiration dates, usage limits, and minimum cart total validations.
10. **Atomic Order Processing:** Checkout flows use `db.session.flush()` and atomic commits to ensure inventory is safely deducted from specific variants without ghost orders if a transaction fails mid-way.

---

## Complete API Route Dictionary

### 1. Authentication (`/api/auth`)

- `POST /api/auth/register`
  - **Access:** Public
  - **Payload:** `{ name, email, password, role }`
  - **Action:** Validates regex rules, hashes password, creates user.
- `POST /api/auth/login`
  - **Access:** Public
  - **Payload:** `{ email, password }`
  - **Action:** Returns JWT `access_token` and user data.

### 2. Categories (`/api/categories`)

- `GET /api/categories`
  - **Access:** Public
  - **Action:** Returns all categories with their `parent_id` hierarchy.
- `GET /api/categories/<slug>`
  - **Access:** Public
  - **Action:** Returns category details and products in that category.
- `POST /api/categories`
  - **Access:** Protected (Admin)
  - **Payload:** `{ name, slug, description, parent_id, meta_title }`
- `PUT /api/categories/<int:id>`
  - **Access:** Protected (Admin)
  - **Payload:** Updated category fields.
- `DELETE /api/categories/<int:id>`
  - **Access:** Protected (Admin)
  - **Action:** Deletes category.
- `GET /api/admin/categories`
  - **Access:** Protected (Admin)
  - **Action:** Lists all categories for admin management.

### 3. Products & Catalog (`/api/products`)

- `GET /api/products`
  - **Access:** Public
  - **Query Params:** `?category=slug`, `?min_price=X`, `?max_price=Y`, `?spec_KEY=VALUE`, `?sort=price_asc|price_desc`
  - **Action:** The core faceted search engine. Traverses category trees and JSON specs.
- `GET /api/products/search`
  - **Access:** Public
  - **Query Params:** `?q=search_query`
  - **Action:** Full-text search across product names and descriptions.
- `GET /api/products/<slug>`
  - **Access:** Public
  - **Action:** Returns deep product data including images, variants, reviews, calculated SEO schema, and related products.
- `POST /api/products`
  - **Access:** Protected (Admin)
  - **Payload:** Product fields + arrays for `images` and `variants`.
- `PUT /api/products/<int:id>`
  - **Access:** Protected (Admin)
  - **Payload:** Updated product fields.
- `DELETE /api/products/<int:id>`
  - **Access:** Protected (Admin)
  - **Action:** Deletes product.
- `POST /api/products/<int:id>/reviews`
  - **Access:** Public
  - **Payload:** `{ customer_name, rating, comment }`
- `POST /api/products/<int:id>/related/<int:related_id>`
  - **Access:** Protected (Admin)
  - **Action:** Links two products together for cross-selling.
- `GET /api/admin/products`
  - **Access:** Protected (Admin)
  - **Action:** Lists all products for admin management.

### 4. Orders & Checkout (`/api/orders`)

- `POST /api/orders`
  - **Access:** Public (Fallback Checkout)
  - **Payload:** `{ customer_name, customer_email, customer_contact, customer_address, customer_city, customer_country, items: [{product_id, quantity}], checkout_method }`
  - **Action:** Calculates total from items, deducts stock safely, returns tracking ID and WhatsApp URL.
  - **Note:** `total_amount` is auto-calculated from items, no need to send it.
- `GET /api/orders/track/<tracking_id>`
  - **Access:** Public
  - **Action:** Returns order status, customer info, items, and timeline data.
- `GET /api/admin/orders`
  - **Access:** Protected (Admin)
  - **Query Params:** `?status=Pending|Confirmed|Shipped|Delivered|Cancelled`, `?search=query`, `?page=1`, `?per_page=10`
  - **Action:** Lists all orders with filtering, search, and pagination.
- `PUT /api/admin/orders/<id>/status`
  - **Access:** Protected (Admin)
  - **Payload:** `{ status }` - Must be one of: Pending, Confirmed, Shipped, Delivered, Cancelled
  - **Action:** Updates order status.
- `GET /api/admin/analytics/dashboard`
  - **Access:** Protected (Admin)
  - **Query Params:** `?days=30` (default: 7)
  - **Action:** Returns dashboard analytics including total sales, orders, orders per day, orders by status, and popular products.
- `GET /api/admin/customers/<email>/history`
  - **Access:** Protected (Admin)
  - **Action:** Returns purchase history for a specific customer.
- `DELETE /api/orders/<int:id>`
  - **Access:** Public
  - **Action:** Deletes an order (only allowed for cancelled orders).
  - **Validation:** Order must have status = "Cancelled"
  - **Response:** 200 on success, 400 if order is not cancelled

### 5. Coupons & Discounts (`/api/coupons`)

- `POST /api/admin/coupons`
  - **Access:** Protected (Admin)
  - **Payload:** `{ code, discount_type, discount_value, min_purchase_amount, usage_limit }`
- `POST /api/coupons/validate`
  - **Access:** Public
  - **Payload:** `{ code, cart_total }`
  - **Action:** Calculates math, validates limits, returns `discount_amount` and `new_total`.

### 6. Brands (`/api/brands`)

- `GET /api/brands`
  - **Access:** Public
  - **Action:** Returns all brands with product counts.
- `GET /api/brands/<slug>`
  - **Access:** Public
  - **Action:** Returns brand details and associated products.
- `POST /api/admin/brands`
  - **Access:** Protected (Admin)
  - **Payload:** `{ name, slug, description, logo_url }`
  - **Action:** Creates new brand.
- `PUT /api/admin/brands/<int:id>`
  - **Access:** Protected (Admin)
  - **Payload:** Updated brand fields.
  - **Action:** Updates brand.
- `DELETE /api/admin/brands/<int:id>`
  - **Access:** Protected (Admin)
  - **Action:** Deletes brand.

### 7. Blogs & Content (`/api/blogs`)

- `GET /api/blogs`
  - **Access:** Public
  - **Query Params:** `?status=published`, `?page=1`, `?per_page=10`
  - **Action:** Returns published blog posts with pagination.
- `GET /api/blogs/<slug>`
  - **Access:** Public
  - **Action:** Returns full blog post with approved comments.
- `GET /api/admin/blogs`
  - **Access:** Protected (Admin)
  - **Action:** Returns all blogs (including drafts) for admin management.
- `POST /api/admin/blogs`
  - **Access:** Protected (Admin)
  - **Payload:** `{ title, slug, content, excerpt, author, featured_image, meta_title, meta_description, status }`
  - **Action:** Creates new blog post.
- `PUT /api/admin/blogs/<int:id>`
  - **Access:** Protected (Admin)
  - **Payload:** Updated blog fields.
  - **Action:** Updates blog post.
- `DELETE /api/admin/blogs/<int:id>`
  - **Access:** Protected (Admin)
  - **Action:** Deletes blog post.

### 8. Comments (`/api/blogs/<blog_id>/comments`)

- `GET /api/blogs/<int:blog_id>/comments`
  - **Access:** Public
  - **Action:** Returns approved comments for a blog post.
- `POST /api/blogs/<int:blog_id>/comments`
  - **Access:** Public
  - **Payload:** `{ author_name, author_email, content }`
  - **Action:** Creates new comment (pending approval).
  - **Validation:** Email format, required fields.
- `DELETE /api/admin/comments/<int:id>`
  - **Access:** Protected (Admin)
  - **Action:** Deletes comment.
- `PUT /api/admin/comments/<int:id>/approve`
  - **Access:** Protected (Admin)
  - **Action:** Approves comment for public display.

### 9. Product Reviews (`/api/products/<product_id>/reviews`)

- `GET /api/products/<int:product_id>/reviews`
  - **Access:** Public
  - **Action:** Returns all reviews for a product.
  - **Response:** Includes individual reviews and aggregate rating.
- `POST /api/products/<int:product_id>/reviews`
  - **Access:** Public
  - **Payload:** `{ customer_name, rating, comment }`
  - **Action:** Creates new product review.
  - **Validation:** Rating must be 1-5, required fields.
  - **Side Effect:** Updates product's average rating and review count.
- `DELETE /api/admin/reviews/<int:id>`
  - **Access:** Protected (Admin)
  - **Action:** Deletes review.

### 10. Newsletter (`/api/newsletter`)

- `POST /api/newsletter/subscribe`
  - **Access:** Public
  - **Payload:** `{ email }`
  - **Action:** Subscribes email to newsletter.
  - **Validation:** Email format validation, duplicate prevention.
  - **Response:** 201 for new subscription, 200 if already subscribed.
- `POST /api/newsletter/unsubscribe`
  - **Access:** Public
  - **Payload:** `{ email }`
  - **Action:** Unsubscribes email from newsletter (sets is_active=False).
- `GET /api/newsletter/subscribers`
  - **Access:** Protected (Admin)
  - **Query Params:** `?active=true`
  - **Action:** Returns list of newsletter subscribers.

### 11. File Upload (`/api/upload`)

- `POST /api/upload`
  - **Access:** Public (for blog images, product images)
  - **Payload:** FormData with `file` field
  - **Action:** Uploads image file to server.
  - **Validation:**
    - File type: png, jpg, jpeg, gif, webp
    - Max size: 5MB
  - **Response:** `{ success: true, url: "/static/uploads/filename.jpg", filename: "unique_filename.jpg" }`
  - **Storage:** Files saved to `backend/static/uploads/`
- `POST /api/upload/image`
  - **Access:** Protected (Admin)
  - **Payload:** FormData with `image` field
  - **Action:** Uploads product image (admin only).
- `POST /api/upload/multiple`
  - **Access:** Protected (Admin)
  - **Payload:** FormData with `images` field (multiple files)
  - **Action:** Uploads multiple product images.

### 12. User Management (`/api/users`)

- `GET /api/admin/users`
  - **Access:** Protected (Admin)
  - **Action:** Lists all users.
- `PUT /api/admin/users/<int:id>`
  - **Access:** Protected (Admin)
  - **Payload:** `{ is_admin, is_active }`
  - **Action:** Updates user permissions.
- `DELETE /api/admin/users/<int:id>`
  - **Access:** Protected (Admin)
  - **Action:** Deletes user account.

### 13. Addresses (`/api/addresses`)

- `GET /api/addresses`
  - **Access:** Protected (User)
  - **Action:** Returns user's saved addresses.
- `POST /api/addresses`
  - **Access:** Protected (User)
  - **Payload:** `{ address_line1, address_line2, city, state, postal_code, country, is_default }`
  - **Action:** Creates new address.
- `PUT /api/addresses/<int:id>`
  - **Access:** Protected (User)
  - **Payload:** Updated address fields.
  - **Action:** Updates address.
- `DELETE /api/addresses/<int:id>`
  - **Access:** Protected (User)
  - **Action:** Deletes address.

---

## Variant-Centric Product System

### Architecture Overview

The platform uses a **variant-centric model** where products serve as templates and variants hold all sellable data.

### Product Model (Template)

```python
class Product(db.Model):
    # Base information
    name = db.Column(db.String(255))
    brand = db.Column(db.String(100))
    slug = db.Column(db.String(255), unique=True)

    # Descriptions and features
    short_description = db.Column(db.String(255))
    long_description = db.Column(db.Text)
    base_specifications = db.Column(db.JSON)  # Shared specs
    base_features = db.Column(db.Text)

    # NO stock, price, or SKU - these are variant-specific

    # Calculated properties
    def get_total_stock(self):
        return sum(v.stock_quantity for v in self.variants)

    def get_min_price(self):
        prices = [v.discount_price or v.price for v in self.variants]
        return min(prices) if prices else 0
```

### ProductVariant Model

```python
class ProductVariant(db.Model):
    # Identification
    sku = db.Column(db.String(100), unique=True)
    name = db.Column(db.String(100))  # e.g., "Black - 256GB"

    # Attributes
    color = db.Column(db.String(50))
    storage = db.Column(db.String(50))

    # Pricing
    price = db.Column(db.Numeric(10, 2))
    discount_price = db.Column(db.Numeric(10, 2), nullable=True)

    # Inventory
    stock_quantity = db.Column(db.Integer, default=0)

    # Variant-specific data
    specifications = db.Column(db.JSON)  # Override base specs
    features = db.Column(db.Text)
    sim_type = db.Column(db.String(50))
    connectivity_type = db.Column(db.String(50))
```

### ProductAttribute Model

```python
class ProductAttribute(db.Model):
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'))
    name = db.Column(db.String(100))  # e.g., "Color", "Storage"
    attribute_values = db.Column(db.JSON)  # e.g., ["Black", "White", "Blue"]
    display_order = db.Column(db.Integer)
```

### VariantAttributeValue Model

```python
class VariantAttributeValue(db.Model):
    variant_id = db.Column(db.Integer, db.ForeignKey('product_variants.id'))
    attribute_id = db.Column(db.Integer, db.ForeignKey('product_attributes.id'))
    value = db.Column(db.String(255))  # e.g., "Black", "256GB"
```

### Order System with Variants

#### OrderItem Model

```python
class OrderItem(db.Model):
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'))
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'))
    variant_id = db.Column(db.Integer, db.ForeignKey('product_variants.id'))
    variant_name = db.Column(db.String(255))  # Stored for history
    quantity = db.Column(db.Integer)
    price_at_purchase = db.Column(db.Numeric(10, 2))
```

### API Response Structure

#### Product List Response

```json
{
  "id": 1,
  "name": "iPhone 16 Pro Max",
  "slug": "iphone-16-pro-max",
  "min_price": 160000,
  "max_price": 235000,
  "total_stock": 21,
  "variants": [
    {
      "id": 1,
      "sku": "IP16PM-BLK-256",
      "name": "Black Titanium - 256GB",
      "color": "Black Titanium",
      "storage": "256GB",
      "price": 160000,
      "discount_price": null,
      "stock_quantity": 9,
      "attribute_values": {
        "Color": "Black Titanium",
        "Storage": "256GB"
      }
    }
  ],
  "product_attributes": [
    {
      "name": "Color",
      "values": ["Black Titanium", "White Titanium", "Natural Titanium"]
    },
    {
      "name": "Storage",
      "values": ["256GB", "512GB", "1TB"]
    }
  ]
}
```

### Stock Management

#### Creating Order

```python
# Get variant from order item
variant = ProductVariant.query.get(item['variant_id'])

# Deduct stock from specific variant
if variant.stock_quantity >= item['quantity']:
    variant.stock_quantity -= item['quantity']
else:
    return error("Insufficient stock")
```

#### Low Stock Alerts

```python
# Check both product-level and variant-level stock
low_stock = []

for product in products:
    # Product-level check
    if product.get_total_stock() <= 5:
        low_stock.append(product)

    # Variant-level check
    for variant in product.variants:
        if variant.stock_quantity <= 5:
            low_stock.append({
                "name": f"{product.name} ({variant.name})",
                "stock": variant.stock_quantity
            })
```

### Admin Workflow

1. **Create Product**: Base info, images, shared specifications
2. **Add Variants**: Each with unique SKU, color, storage, price, stock
3. **Auto-Generate Attributes**: System extracts unique colors/storage from variants
4. **Link Attribute Values**: Each variant linked to its specific attribute values

### Customer Workflow

1. **Browse Products**: See "From KES X" pricing based on min_price
2. **View Product**: See all storage options
3. **Select Storage**: See available colors for that storage
4. **Select Color**: See final price and stock for specific variant
5. **Add to Cart**: Variant ID and details stored
6. **Checkout**: Order created with variant_id in each OrderItem
7. **Stock Deduction**: Specific variant stock reduced

---

**Last Updated**: March 10, 2026
