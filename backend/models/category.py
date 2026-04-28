from extensions import db

class Category(db.Model):
    __tablename__ = 'categories'
    
    id = db.Column(db.Integer, primary_key=True)
    
    parent_id = db.Column(db.Integer, db.ForeignKey('categories.id'), nullable=True)
    category_type = db.Column(db.String(50), nullable=True, default='Main')
    name = db.Column(db.String(100), nullable=False)
    slug = db.Column(db.String(100), unique=True, nullable=False)
    description = db.Column(db.Text)
    
    display_order = db.Column(db.Integer, default=0, nullable=False, index=True)
    
    banner_title = db.Column(db.String(100))
    banner_subtitle = db.Column(db.String(100))
    banner_image = db.Column(db.String(500))
    banner_bg_color = db.Column(db.String(50), default='from-blue-900 to-blue-700')
    
    meta_title = db.Column(db.String(255))
    meta_description = db.Column(db.String(500))
    json_ld_schema = db.Column(db.JSON)
    
    subcategories = db.relationship('Category', backref=db.backref('parent', remote_side=[id]), lazy='dynamic')
    products = db.relationship('Product', backref='category', lazy=True)

    def get_brands(self):
        """Get unique brands in this category"""
        brands = set()
        for product in self.products:
            if product.brand:
                brands.add(product.brand)
        return sorted(list(brands))
    
    def to_dict(self, include_brands=False):
        result = {
            "id": self.id,
            "parent_id": self.parent_id,
            "category_type": self.category_type,
            "name": self.name,
            "slug": self.slug,
            "description": self.description,
            "display_order": self.display_order, 
            "banner_title": self.banner_title,
            "banner_subtitle": self.banner_subtitle,
            "banner_image": self.banner_image,
            "banner_bg_color": self.banner_bg_color or 'from-blue-900 to-blue-700',
            "meta_title": self.meta_title,
            "meta_description": self.meta_description,
            "json_ld_schema": self.json_ld_schema,
            "products_count": len(self.products) if self.products else 0
        }
        if include_brands:
            result["brands"] = self.get_brands()
        return result