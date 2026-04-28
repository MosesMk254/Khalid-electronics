from extensions import db
from datetime import datetime
from models.review import Review
from models.product_attribute import ProductAttribute, VariantAttributeValue

class ProductImage(db.Model):
    __tablename__ = 'product_images'
    
    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    
    image_url = db.Column(db.String(500), nullable=False)
    alt_text = db.Column(db.String(255), nullable=False) 
    is_primary = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return {
            "id": self.id,
            "image_url": self.image_url,
            "alt_text": self.alt_text,
            "is_primary": self.is_primary
        }

class ProductVariant(db.Model):
    __tablename__ = 'product_variants'
    
    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    
    sku = db.Column(db.String(100), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False) 
    color = db.Column(db.String(50), nullable=True)  
    storage = db.Column(db.String(50), nullable=True) 
    price = db.Column(db.Numeric(10, 2), nullable=False)
    discount_price = db.Column(db.Numeric(10, 2), nullable=True)
    stock_quantity = db.Column(db.Integer, nullable=False, default=0)
    
    
    specifications = db.Column(db.JSON, nullable=True)  
    features = db.Column(db.Text, nullable=True)  
    
    
    sim_type = db.Column(db.String(50), nullable=True)  
    connectivity_type = db.Column(db.String(50), nullable=True)  
    
    attributes = db.Column(db.JSON)  
    
    
    attribute_values = db.relationship('VariantAttributeValue', backref='variant', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        attr_values = {}
        for av in self.attribute_values:
            attr = ProductAttribute.query.get(av.attribute_id)
            if attr:
                attr_values[attr.name] = av.value
        
        return {
            "id": self.id,
            "sku": self.sku,
            "name": self.name,
            "color": self.color,
            "storage": self.storage,
            "price": float(self.price),
            "discount_price": float(self.discount_price) if self.discount_price else None,
            "stock_quantity": self.stock_quantity,
            "specifications": self.specifications,
            "features": self.features,
            "sim_type": self.sim_type,
            "connectivity_type": self.connectivity_type,
            "attributes": self.attributes,
            "attribute_values": attr_values  
        }

product_links = db.Table('product_links',
    db.Column('product_id', db.Integer, db.ForeignKey('products.id'), primary_key=True),
    db.Column('related_product_id', db.Integer, db.ForeignKey('products.id'), primary_key=True)
)

class Product(db.Model):
    __tablename__ = 'products'
    
    id = db.Column(db.Integer, primary_key=True)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'), nullable=True)
    
    name = db.Column(db.String(255), nullable=False)
    brand = db.Column(db.String(100))
    
    short_description = db.Column(db.String(255))
    long_description = db.Column(db.Text)
    
    base_specifications = db.Column(db.JSON, nullable=True)
    
    base_features = db.Column(db.Text, nullable=True)
   
    warranty = db.Column(db.String(255), nullable=True)  
    
    slug = db.Column(db.String(255), unique=True, nullable=False)
    meta_title = db.Column(db.String(255))
    meta_description = db.Column(db.String(500))
    canonical_url = db.Column(db.String(255))
    json_ld_schema = db.Column(db.JSON)
    robots_policy = db.Column(db.String(100), default='index, follow')
    
    # Product status tracking
    is_featured = db.Column(db.Boolean, default=False)
    featured_badge = db.Column(db.String(20), nullable=True)  # 'new', 'bestseller', 'toprated', or None
    total_sales = db.Column(db.Integer, default=0)  # Track number of units sold
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    images = db.relationship('ProductImage', backref='product', lazy=True, cascade="all, delete-orphan")
    variants = db.relationship('ProductVariant', backref='product', lazy=True, cascade="all, delete-orphan")
    product_attributes = db.relationship('ProductAttribute', backref='product', lazy=True, cascade="all, delete-orphan")

    reviews = db.relationship('Review', backref='product', lazy=True, cascade="all, delete-orphan")

    related_products = db.relationship(
        'Product', 
        secondary=product_links,
        primaryjoin=(id == product_links.c.product_id),
        secondaryjoin=(id == product_links.c.related_product_id),
        backref=db.backref('linked_to', lazy='dynamic'), 
        lazy='dynamic'
    )

    def get_total_stock(self):
        """Calculate total stock: sum of all variant stocks only"""
        return sum(variant.stock_quantity for variant in self.variants) if self.variants else 0
    
    def get_min_price(self):
        """Get the minimum price from all variants (for 'From KES X' display)"""
        if not self.variants:
            return 0
        prices = [v.discount_price if v.discount_price else v.price for v in self.variants]
        return min(prices) if prices else 0
    
    def get_max_price(self):
        """Get the maximum price from all variants"""
        if not self.variants:
            return 0
        prices = [v.discount_price if v.discount_price else v.price for v in self.variants]
        return max(prices) if prices else 0
    
    def get_badges(self):
        """Calculate product badges dynamically"""
        badges = []
        
        if self.featured_badge:
            badges.append(self.featured_badge)
            return badges
        
        from datetime import datetime, timedelta
        
        if self.created_at and (datetime.utcnow() - self.created_at).days <= 30:
            badges.append('new')
        
        if self.total_sales and self.total_sales >= 10:
            badges.append('bestseller')
        
        reviews_list = [review.to_dict() for review in self.reviews]
        if reviews_list:
            avg_rating = sum(r['rating'] for r in reviews_list) / len(reviews_list)
            if avg_rating >= 4.5:
                badges.append('toprated')
        
        return badges
    
    def get_availability_status(self):
        """Get Google-compliant availability status"""
        total_stock = self.get_total_stock()
        if total_stock > 0:
            return "https://schema.org/InStock"
        else:
            return "https://schema.org/OutOfStock"
    
    def get_price_currency(self):
        """Return currency code for Google Product Schema"""
        return "KES"
    
    def to_google_schema(self):
        """Generate Google Product Schema (JSON-LD) for SEO"""
        min_price = self.get_min_price()
        
        schema = {
            "@context": "https://schema.org/",
            "@type": "Product",
            "name": self.name,
            "description": self.short_description or self.long_description,
            "image": [img.image_url for img in self.images] if self.images else [],
            "sku": self.variants[0].sku if self.variants else str(self.id),
            "offers": {
                "@type": "Offer",
                "url": f"https://khalidelectronics.co.ke/product/{self.slug}",
                "priceCurrency": "KES",
                "price": str(min_price),
                "availability": self.get_availability_status(),
                "itemCondition": "https://schema.org/NewCondition"
            }
        }
        
        # Add brand if available
        if self.brand:
            schema["brand"] = {
                "@type": "Brand",
                "name": self.brand
            }
        
        # Add ratings if available
        reviews_list = [review.to_dict() for review in self.reviews]
        if reviews_list:
            review_count = len(reviews_list)
            avg_rating = sum(r['rating'] for r in reviews_list) / review_count
            schema["aggregateRating"] = {
                "@type": "AggregateRating",
                "ratingValue": str(round(avg_rating, 1)),
                "reviewCount": str(review_count)
            }
        
        return schema

    def to_dict(self):
        reviews_list = [review.to_dict() for review in self.reviews]
        
        review_count = len(reviews_list)
        avg_rating = sum(r['rating'] for r in reviews_list) / review_count if review_count > 0 else 0
        
        dynamic_schema = self.json_ld_schema or {}
        if review_count > 0:
            dynamic_schema['aggregateRating'] = {
                "@type": "AggregateRating",
                "ratingValue": str(round(avg_rating, 1)),
                "reviewCount": str(review_count)
            }

        from models.category import Category
        category = Category.query.get(self.category_id) if self.category_id else None
        
        category_display = "N/A"
        if category:
            if category.parent_id:
                parent = Category.query.get(category.parent_id)
                category_display = f"{parent.name} / {category.name}"
            else:
                category_display = category.name
        
        return {
            "id": self.id,
            "category_id": self.category_id,
            "category_display": category_display,
            "category": {"id": category.id, "name": category.name, "slug": category.slug} if category else None,
            "name": self.name,
            "brand": self.brand,
            "min_price": float(self.get_min_price()),
            "max_price": float(self.get_max_price()),
            "total_stock": self.get_total_stock(),
            "availability": "InStock" if self.get_total_stock() > 0 else "OutOfStock",
            "price_currency": self.get_price_currency(),
            "short_description": self.short_description,
            "long_description": self.long_description,
            "base_specifications": self.base_specifications,
            "base_features": self.base_features,
            "warranty": self.warranty,
            "slug": self.slug,
            "meta_title": self.meta_title,
            "meta_description": self.meta_description,
            "json_ld_schema": self.to_google_schema(),
            "rating": round(avg_rating, 1),
            "badges": self.get_badges(),
            "is_featured": self.is_featured,
            "total_sales": self.total_sales or 0,
            "images": [img.to_dict() for img in self.images],
            "variants": [var.to_dict() for var in self.variants],
            "product_attributes": [attr.to_dict() for attr in self.product_attributes],
            "reviews": reviews_list,
            "related_products": [
                {
                    "id": rp.id, 
                    "name": rp.name, 
                    "slug": rp.slug, 
                    "min_price": float(rp.get_min_price())
                } for rp in self.related_products
            ]
        }