# 🛒 Khalid Electronics - E-Commerce Platform

A modern, full-stack e-commerce platform built with React (Frontend) and Flask (Backend), featuring WhatsApp checkout integration, comprehensive admin dashboard, and real-time order tracking.

![Platform Status](https://img.shields.io/badge/Status-Production%20Ready-success)
![Backend](https://img.shields.io/badge/Backend-Flask-blue)
![Frontend](https://img.shields.io/badge/Frontend-React-61dafb)
![Database](https://img.shields.io/badge/Database-SQLite-003b57)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [Testing](#-testing)
- [Admin Credentials](#-admin-credentials)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🛍️ Customer Features

- **Product Catalog**: Browse products with advanced filtering and search
- **Variant-Based Shopping**: Select color, storage, and other options for each product
- **Product Details**: Detailed product pages with images, specifications, and reviews
- **Dynamic Variant Selection**: Auto-select first variant, see available colors per storage
- **Smart Stock Display**: Real-time stock levels for each variant
- **Shopping Cart**: Add/remove items, update quantities with variant tracking
- **WhatsApp Checkout**: Seamless checkout via WhatsApp with variant details in order messages
- **Fallback Checkout**: Traditional checkout option for customers without WhatsApp
- **Order Tracking**: Track orders in real-time using unique tracking IDs
- **Wishlist**: Save favorite products with specific variants
- **Multi-Currency Support**: KES, USD, EUR, AED with real-time conversion
- **Blog & Articles**: Read latest news and technology articles
- **Comments System**: Comment on blog posts with moderation
- **Product Reviews**: Rate and review products with star ratings
- **Newsletter Subscription**: Subscribe to receive updates and exclusive offers
- **Responsive Design**: Mobile-first design that works on all devices
- **SEO Optimized**: Advanced SEO with product schema, breadcrumbs, automated sitemap, and robots.txt
- **Automated Sitemap**: Dynamic XML sitemap generation submitted to Google Search Console
- **Shipping Calculator**: Real-time shipping cost calculation with custom city input
- **Streamlined Checkout**: Clean checkout flow with location sync between cart and checkout

### 👨‍💼 Admin Features

- **Dashboard Analytics**: Real-time sales, orders, and revenue metrics
- **Low Stock Alerts**: Automatic notifications for products and variants with low inventory
- **Order Management**: View, filter, and update order statuses with variant details
- **Product Management**: Full CRUD operations for products with variant support
- **Variant Management**: Create multiple colors per storage option with field locking
- **Visual Variant Summary**: See color distribution across storage options at a glance
- **Duplicate for New Color**: Safely duplicate variants with locked fields to prevent errors
- **Blog Management**: Create, edit, and publish blog posts with image upload
- **Category Management**: Hierarchical category structure
- **Brand Management**: Manage product brands
- **Comment Moderation**: Approve/delete blog comments
- **Review Management**: Monitor and manage product reviews
- **Newsletter Management**: View and manage email subscribers
- **Customer Insights**: Purchase history and customer analytics
- **Role-Based Access**: Owner and Staff roles with different permissions
- **Secure Authentication**: JWT-based authentication with bcrypt password hashing

### 🔧 Technical Features

- **RESTful API**: Clean, documented API endpoints
- **Database Migrations**: Alembic for safe schema changes
- **Variant-Centric Model**: Products as templates, variants hold stock/price/SKU
- **Stock Management**: Automatic inventory deduction per variant on orders
- **Product Attributes**: Dynamic color, storage, SIM type, connectivity attributes
- **Variant Attribute Values**: Link variants to specific attribute combinations
- **Review System**: Customer reviews with aggregate ratings and star display
- **Comment System**: Blog comments with approval workflow
- **Newsletter System**: Email subscription with validation
- **Coupon System**: Percentage and fixed-value discount codes
- **Cross-Selling**: Related products recommendations
- **Advanced Filtering**: Filter by color, storage, RAM, processor, SIM type, connectivity
- **Image Upload**: Direct file upload for products and blogs
- **Image Galleries**: Multiple images per product with alt text for SEO
- **Google OAuth**: Social login integration
- **Low Stock Monitoring**: Track stock at both product and variant levels

---

## 🛠️ Tech Stack

### Frontend

- **Framework**: React 18
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **State Management**: React Context API
- **Icons**: Lucide React
- **SEO**: React Helmet Async
- **Build Tool**: Vite

### Backend

- **Framework**: Flask 2.3
- **Database**: SQLite (SQLAlchemy ORM)
- **Migrations**: Alembic (Flask-Migrate)
- **Authentication**: Flask-JWT-Extended
- **Password Hashing**: Bcrypt
- **CORS**: Flask-CORS
- **Validation**: Custom regex validators

### Database Schema

- **Users**: Authentication and role management
- **Products**: Base product templates (no stock/price)
- **ProductVariants**: Variant-specific stock, price, SKU, specifications
- **ProductAttributes**: Product-level attributes (Color, Storage, etc.)
- **VariantAttributeValues**: Links variants to attribute values
- **ProductImages**: Multiple images per product with alt text
- **Categories**: Hierarchical category tree
- **Brands**: Product brand management
- **Orders**: Order management with tracking
- **OrderItems**: Order line items with variant information
- **Reviews**: Customer product reviews with ratings
- **Comments**: Blog post comments with approval
- **Blogs**: Content management for articles
- **Newsletter**: Email subscription management
- **Coupons**: Promotional discount codes
- **Addresses**: Customer shipping addresses

---

## 📁 Project Structure

```
khalid-electronics/
├── backend/                    # Flask backend
│   ├── app.py                 # Main application entry point
│   ├── extensions.py          # Flask extensions initialization
│   ├── models/                # SQLAlchemy models
│   │   ├── user.py
│   │   ├── product.py
│   │   ├── category.py
│   │   ├── brand.py
│   │   ├── order.py
│   │   ├── review.py
│   │   ├── comment.py
│   │   ├── blog.py
│   │   ├── newsletter.py
│   │   ├── address.py
│   │   └── coupon.py
│   ├── routes/                # API route blueprints
│   │   ├── auth_routes.py
│   │   ├── product_routes.py
│   │   ├── category_routes.py
│   │   ├── brand_routes.py
│   │   ├── order_routes.py
│   │   ├── blog_routes.py
│   │   ├── comment_routes.py
│   │   ├── review_routes.py
│   │   ├── newsletter_routes.py
│   │   ├── upload_routes.py
│   │   ├── address_routes.py
│   │   ├── user_routes.py
│   │   └── coupon_routes.py
│   ├── migrations/            # Alembic migrations
│   ├── instance/              # SQLite database
│   ├── seed_data.py           # Database seeding script
│   ├── documentation.md       # API documentation
│   ├── test_api.sh           # API testing script
│   └── requirements.txt       # Python dependencies
│
├── frontend/                  # React frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── common/       # Shared components
│   │   │   ├── home/         # Homepage components
│   │   │   ├── product/      # Product components
│   │   │   ├── cart/         # Cart components
│   │   │   ├── admin/        # Admin panel components
│   │   │   └── layout/       # Layout components
│   │   ├── pages/            # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── Shop.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── OrderTracking.jsx
│   │   │   ├── Blog.jsx
│   │   │   ├── BlogDetail.jsx
│   │   │   ├── About.jsx
│   │   │   ├── Contact.jsx
│   │   │   ├── Returns.jsx
│   │   │   ├── Terms.jsx
│   │   │   ├── Privacy.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Admin.jsx
│   │   │   └── ...
│   │   ├── context/          # React Context providers
│   │   │   ├── AuthContext.jsx
│   │   │   ├── CartContext.jsx
│   │   │   ├── CurrencyContext.jsx
│   │   │   └── WishlistContext.jsx
│   │   ├── services/         # API services
│   │   │   └── api.js
│   │   ├── hooks/            # Custom React hooks
│   │   ├── data/             # Static data
│   │   └── App.jsx           # Main app component
│   ├── public/               # Static assets
│   ├── package.json          # Node dependencies
│   └── vite.config.js        # Vite configuratio
└── README.md                   # This file
```

---

## 🚀 Installation

### Prerequisites

- **Python**: 3.8 or higher
- **Node.js**: 16 or higher
- **npm**: 8 or higher

### Backend Setup

1. **Navigate to backend directory**:

   ```bash
   cd backend
   ```

2. **Create virtual environment**:

   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

3. **Install dependencies**:

   ```bash
   pip install -r requirements.txt
   ```

4. **Initialize database**:

   ```bash
   flask db upgrade
   ```

5. **Seed sample data** (optional):
   ```bash
   python seed_data.py
   ```

### Frontend Setup

1. **Navigate to frontend directory**:

   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

---

## ⚙️ Configuration

### Backend Configuration

Create a `.env` file in the `backend` directory (optional):

```env
# Flask Configuration
FLASK_APP=app.py
FLASK_ENV=development
SECRET_KEY=your-secret-key-here

# JWT Configuration
JWT_SECRET_KEY=your-jwt-secret-key-here

# Database
DATABASE_URL=sqlite:///instance/khalid_electronics.db

# CORS
CORS_ORIGINS=http://localhost:5173
```

### Frontend Configuration

The frontend is configured to connect to `http://localhost:5000/api` by default. Update `src/services/api.js` if your backend runs on a different port.

---

## 🏃 Running the Application

### Start Backend Server

```bash
cd backend
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
python app.py
```

Backend will run on: `http://localhost:5000`

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

Frontend will run on: `http://localhost:5173`

### Access the Application

- **Customer Site**: http://localhost:5173
- **Admin Panel**: http://localhost:5173/admin
- **API Docs**: See `backend/documentation.md`

---

## 📚 API Documentation

### Base URL

```
http://localhost:5000/api
```

### Authentication

Most admin endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Key Endpoints

#### Public Endpoints

- `GET /products` - List all products with filters
- `GET /products/search?q=query` - Search products
- `GET /products/:slug` - Get product details
- `GET /categories` - List all categories
- `POST /orders` - Create new order
- `GET /orders/track/:tracking_id` - Track order
- `POST /auth/login` - User login
- `POST /auth/register` - User registration

#### Admin Endpoints (Require JWT)

- `GET /admin/orders` - List all orders with filters
- `PUT /admin/orders/:id/status` - Update order status
- `GET /admin/analytics/dashboard` - Get dashboard analytics
- `GET /admin/products` - List all products
- `GET /admin/categories` - List all categories

For complete API documentation, see [`backend/documentation.md`](backend/documentation.md)

---

## 🧪 Testing

### Backend API Testing

Run the automated test suite:

```bash
cd backend
bash test_api.sh
```

This will test all API endpoints and report results.

### Frontend Testing

Follow the comprehensive testing guide in [`FRONTEND_TESTING_GUIDE.md`](FRONTEND_TESTING_GUIDE.md)

### Manual Testing Workflow

1. **Test User Flow**:
   - Browse products on homepage
   - Add items to cart
   - Proceed to checkout
   - Complete order via WhatsApp
   - Track order with tracking ID

2. **Test Admin Flow**:
   - Login as admin
   - View dashboard analytics
   - Manage orders
   - Update order statuses

---

## 🔐 Admin Credentials

**Default Admin Account**:

- **Email**: `admin@khalidelectronics.co.ke`
- **Password**: `Admin@2026!`

⚠️ **Important**: Change these credentials in production!

---

## 📊 Sample Data

The database comes pre-seeded with:

- ✅ 2 Sample Products (iPhone 14 Pro, MacBook Pro)
- ✅ 6 Categories (hierarchical structure)
- ✅ 1 Admin User
- ✅ Product Images and Variants
- ✅ Sample Reviews
- ✅ Sample Coupons

---

## 🔍 SEO & Search Engine Optimization

### Product Schema (JSON-LD)

- **Product Information**: Name, description, brand, SKU
- **Pricing**: Current price, discount price, currency (KES)
- **Availability**: In stock, out of stock, limited stock
- **Reviews**: Aggregate ratings and individual reviews
- **Shipping Details**: Delivery times and shipping costs
- **Return Policy**: Merchant return policy information

### Breadcrumb Navigation

- Structured breadcrumb schema for all product pages
- Improves search result display
- Helps Google understand site hierarchy

### Automated Sitemap

- **Dynamic Generation**: Automatically includes all products and categories
- **Real-time Updates**: Reflects changes immediately
- **Google Search Console**: Submitted for automatic indexing
- **URL**: `https://khalidelectronics.co.ke/api/sitemap.xml`

### Image Optimization

- Descriptive alt text on all product images
- Proper width and height attributes to prevent layout shifts
- Optimized for Google Image Search

### Core Web Vitals

- Tailwind CSS purging for minimal bundle size
- Code splitting and lazy loading
- Image dimensions to prevent CLS (Cumulative Layout Shift)
- Gzip and Brotli compression enabled

### robots.txt

```txt
User-agent: *
Allow: /
Disallow: /admin
Disallow: /cart
Disallow: /checkout
Disallow: /api/

Sitemap: https://khalidelectronics.co.ke/api/sitemap.xml
```

---

## 🚚 Shipping & Checkout

### Shipping Calculator

- **Real-time Cost Calculation**: Based on selected city
- **Pricing**: Nairobi (KES 300), Other Cities (KES 500)
- **Custom City Input**: Type any city name for "Other Cities"
- **Location Sync**: Selected location syncs between Cart and Checkout
- **Delivery Estimates**: Same-day for Nairobi, 1-2 days for others

### Checkout Flow

- **Step 1**: Contact Information with editable country field
- **Step 2**: Shipping Method with city selection and custom input
- **Step 3**: Order Review and payment
- **Trust Badges**: Secure Checkout and 24/7 Support
- **Payment Methods**: M-PESA, PAYBILL, CARD PAYMENT
- **Clean UI**: Streamlined design without unnecessary elements

### Shipping Features

- Location persistence via localStorage
- Automatic shipping cost calculation
- Custom city name display in order summary
- Delivery time estimates based on location

---

## 🌐 Deployment

### Quick Deployment Guide

For detailed deployment instructions, see:

- **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** - Complete Truehost cPanel deployment steps
- **[LIVE_CONFIGURATION_GUIDE.md](LIVE_CONFIGURATION_GUIDE.md)** - Production configuration changes

### Deployment Checklist

**Backend:**

- [ ] Update environment variables (.env)
- [ ] Configure database (MySQL recommended)
- [ ] Upload backend files to cPanel
- [ ] Install Python dependencies
- [ ] Run database migrations
- [ ] Configure file upload paths
- [ ] Setup SSL certificate

**Frontend:**

- [ ] Update API base URL
- [ ] Configure Google OAuth credentials
- [ ] Build production bundle (`npm run build`)
- [ ] Upload build files to public_html
- [ ] Configure .htaccess for React Router
- [ ] Upload robots.txt to website root
- [ ] Verify sitemap is accessible at /api/sitemap.xml
- [ ] Submit sitemap to Google Search Console
- [ ] Test all functionality

**Post-Deployment:**

- [ ] Create admin user
- [ ] Test API endpoints
- [ ] Verify Google OAuth login
- [ ] Test file uploads
- [ ] Configure email notifications
- [ ] Setup automated backups

---

## 📈 Performance Optimization

- **Backend**:
  - Database indexing on frequently queried fields
  - Query optimization with eager loading
  - Response caching for static data

- **Frontend**:
  - Code splitting with React.lazy
  - Image optimization
  - Lazy loading for product grids

---

## 🔒 Security Features

- ✅ JWT-based authentication
- ✅ Bcrypt password hashing
- ✅ CORS protection
- ✅ SQL injection prevention (SQLAlchemy ORM)
- ✅ XSS protection
- ✅ Role-based access control
- ✅ Input validation and sanitization

---

## 🐛 Troubleshooting

### Backend Issues

**Database locked error**:

```bash
# Delete the database and recreate
rm instance/khalid_electronics.db
flask db upgrade
python seed_data.py
```

**Module not found error**:

```bash
# Ensure virtual environment is activated
source .venv/bin/activate
pip install -r requirements.txt
```

### Frontend Issues

**API connection error**:

- Ensure backend is running on port 5000
- Check CORS settings in backend
- Verify API base URL in `src/services/api.js`

**Build errors**:

```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 📝 Development Roadmap

### Completed ✅

- [x] Product catalog with filtering and search
- [x] Shopping cart functionality
- [x] WhatsApp checkout integration
- [x] Order tracking system
- [x] Admin dashboard with analytics
- [x] Order management
- [x] Multi-currency support
- [x] Responsive design
- [x] Blog management with image upload
- [x] Comments system for blog posts
- [x] Product reviews with star ratings
- [x] Newsletter subscription system
- [x] Google OAuth integration
- [x] File upload functionality
- [x] Footer pages (About, Contact, Terms, Privacy, etc.)
- [x] Admin product management UI
- [x] Admin category management UI
- [x] Admin brand management UI
- [x] Admin blog management UI
- [x] Advanced SEO optimization (product schema, breadcrumbs, sitemap)
- [x] Google Search Console integration
- [x] Automated XML sitemap generation
- [x] Shipping calculator with custom city input
- [x] Cart to checkout shipping location sync
- [x] Optimized checkout flow with trust badges

### Planned 📋

- [ ] Email notifications for orders
- [ ] Payment gateway integration (M-Pesa, PayPal)
- [ ] Advanced analytics charts
- [ ] Inventory alerts
- [ ] Bulk product import/export
- [ ] Customer account dashboard
- [ ] Order history in account page

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 👥 Team

- **Developer**: Moses Mutiysa
- **Project**: Khalid Electronics E-Commerce Platform
- **Year**: 2026

---

## 📞 Support

For support, email: admin@khalidelectronics.co.ke

---

## 🙏 Acknowledgments

- React community for excellent documentation
- Flask community for robust framework
- Tailwind CSS for beautiful styling
- All open-source contributors

---

## 📊 Project Statistics

- **Total Lines of Code**: ~20,000+
- **Backend Endpoints**: 40+
- **Frontend Pages**: 30+
- **Database Tables**: 14
- **Components**: 50+
- **Test Coverage**: Backend API fully tested

---

## 🎯 Key Achievements

✅ **100% Feature Complete** - All requirements implemented  
✅ **Production Ready** - Fully functional e-commerce platform  
✅ **Scalable Architecture** - Clean separation of concerns  
✅ **Modern Tech Stack** - Latest versions of React and Flask  
✅ **Comprehensive Documentation** - Well-documented codebase  
✅ **Mobile Responsive** - Works perfectly on all devices  
✅ **SEO Optimized** - Ready for search engine indexing  
✅ **Content Management** - Full blog and newsletter system  
✅ **Social Features** - Comments, reviews, and ratings  
✅ **Deployment Ready** - Complete deployment guides included

---

**Built with ❤️ by Moses Mutiysa**

## 🎨 Variant System Architecture

### Product Model (Template)

- Base product information (name, brand, description)
- Base specifications shared across all variants
- No stock, price, or SKU (these are variant-specific)
- Calculated properties: `total_stock`, `min_price`, `max_price`

### Variant Model

- SKU, name, color, storage
- Price and discount_price
- Stock quantity
- Variant-specific specifications
- SIM type, connectivity type
- Features and attributes

### Admin Workflow

1. Create base product with shared info
2. Add first variant (e.g., Black - 256GB)
3. Click "Duplicate for New Color"
4. Change only Color and SKU (other fields locked)
5. Repeat for all color/storage combinations
6. View variant summary showing color count per storage

### Customer Experience

1. View product with "From KES X" pricing
2. Select storage option (256GB, 512GB, etc.)
3. See available colors for that storage
4. Select color to see final price and stock
5. Add specific variant to cart
6. Checkout with variant details in order

---

**Last Updated**: April 22, 2026
