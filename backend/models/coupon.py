from extensions import db
from datetime import datetime

class Coupon(db.Model):
    __tablename__ = 'coupons'
    
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(50), unique=True, nullable=False) 
    
    discount_type = db.Column(db.Enum('percentage', 'fixed'), nullable=False)
    discount_value = db.Column(db.Numeric(10, 2), nullable=False)
    
    min_purchase_amount = db.Column(db.Numeric(10, 2), default=0.00)
    expiration_date = db.Column(db.DateTime, nullable=True)
    
    usage_limit = db.Column(db.Integer, nullable=True) 
    times_used = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "code": self.code,
            "discount_type": self.discount_type,
            "discount_value": float(self.discount_value),
            "min_purchase_amount": float(self.min_purchase_amount) if self.min_purchase_amount else 0,
            "expiration_date": self.expiration_date.isoformat() if self.expiration_date else None,
            "usage_limit": self.usage_limit,
            "times_used": self.times_used,
            "is_active": self.is_active
        }