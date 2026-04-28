from extensions import db

class Brand(db.Model):
    __tablename__ = 'brands'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    slug = db.Column(db.String(100), unique=True, nullable=False)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'), nullable=True)
    description = db.Column(db.Text)
    logo_url = db.Column(db.String(500))

    def to_dict(self):
        from models.category import Category
        category = Category.query.get(self.category_id) if self.category_id else None
        
        return {
            "id": self.id,
            "name": self.name,
            "slug": self.slug,
            "category_id": self.category_id,
            "category": {"id": category.id, "name": category.name} if category else None,
            "description": self.description,
            "logo_url": self.logo_url
        }
