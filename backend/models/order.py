from extensions import db
from datetime import datetime
import uuid
import pytz

class Order(db.Model):
    __tablename__ = 'orders'
    
    id = db.Column(db.Integer, primary_key=True)
    tracking_id = db.Column(db.String(100), unique=True, nullable=False, default=lambda: f"KE-ORD-{uuid.uuid4().hex[:8].upper()}")
    
    customer_name = db.Column(db.String(255), nullable=False)
    customer_email = db.Column(db.String(255), nullable=True)
    customer_contact = db.Column(db.String(50), nullable=False) 
    customer_address = db.Column(db.Text, nullable=False)
    customer_city = db.Column(db.String(100), nullable=True)
    customer_country = db.Column(db.String(100), default='Kenya')
    
    total_amount = db.Column(db.Numeric(10, 2), nullable=False)
    shipping_cost = db.Column(db.Numeric(10, 2), default=0) 
    discount_amount = db.Column(db.Numeric(10, 2), default=0) 
    
    status = db.Column(db.Enum('Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'), default='Pending')
    checkout_method = db.Column(db.String(50), nullable=False, default='Online Order')  
    shipping_method = db.Column(db.String(100), nullable=True)  
    coupon_code = db.Column(db.String(50), nullable=True)  
    
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(pytz.timezone('Africa/Nairobi')))
    
    items = db.relationship('OrderItem', backref='order', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "tracking_id": self.tracking_id,
            "customer_name": self.customer_name,
            "customer_email": self.customer_email,
            "customer_contact": self.customer_contact,
            "customer_address": self.customer_address,
            "customer_city": self.customer_city,
            "customer_country": self.customer_country,
            "total_amount": str(self.total_amount),
            "shipping_cost": str(self.shipping_cost),  
            "discount_amount": str(self.discount_amount),  
            "shipping_method": self.shipping_method, 
            "coupon_code": self.coupon_code,  
            "status": self.status,
            "checkout_method": self.checkout_method,
            "created_at": self.created_at.isoformat(),
            "items": [item.to_dict() for item in self.items]
        }

class OrderItem(db.Model):
    __tablename__ = 'order_items'
    
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey('orders.id'), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    variant_id = db.Column(db.Integer, db.ForeignKey('product_variants.id'), nullable=True)
    variant_name = db.Column(db.String(255), nullable=True)
    quantity = db.Column(db.Integer, nullable=False)
    price_at_purchase = db.Column(db.Numeric(10, 2), nullable=False)

    def to_dict(self):
        from models.product import Product
        product = Product.query.get(self.product_id)
        product_name = product.name if product else "Unknown Product"
        
        if self.variant_name:
            product_name = f"{product_name} ({self.variant_name})"
        
        return {
            "product_id": self.product_id,
            "variant_id": self.variant_id,
            "product_name": product_name,
            "variant_name": self.variant_name,
            "quantity": self.quantity,
            "price_at_purchase": str(self.price_at_purchase),
            "subtotal": str(float(self.price_at_purchase) * self.quantity)
        }