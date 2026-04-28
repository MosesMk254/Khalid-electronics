from extensions import db
from datetime import datetime

class ProductAttribute(db.Model):
    """
    Product attributes that drive variant generation.
    Examples: Color, Storage, RAM, Connectivity Type, etc.
    """
    __tablename__ = 'product_attributes'
    
    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    
    name = db.Column(db.String(100), nullable=False)
    
    attribute_values = db.Column(db.JSON, nullable=False)
    
    display_order = db.Column(db.Integer, default=0)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            "id": self.id,
            "product_id": self.product_id,
            "name": self.name,
            "values": self.attribute_values,
            "display_order": self.display_order
        }

class VariantAttributeValue(db.Model):
    """
    Links variants to their specific attribute values.
    Example: Variant "iPhone 15 Pro Black 256GB" has:
    - Color: Black
    - Storage: 256GB
    """
    __tablename__ = 'variant_attribute_values'
    
    id = db.Column(db.Integer, primary_key=True)
    variant_id = db.Column(db.Integer, db.ForeignKey('product_variants.id'), nullable=False)
    attribute_id = db.Column(db.Integer, db.ForeignKey('product_attributes.id'), nullable=False)
    
    value = db.Column(db.String(100), nullable=False)
    
    def to_dict(self):
        return {
            "id": self.id,
            "variant_id": self.variant_id,
            "attribute_id": self.attribute_id,
            "value": self.value
        }
