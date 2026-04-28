from extensions import db
from datetime import datetime

class PromoBanner(db.Model):
    __tablename__ = 'promo_banners'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    bg_color = db.Column(db.String(50), default='bg-accent-500')
    text_color = db.Column(db.String(50), default='text-white')
    icon = db.Column(db.String(100)) 
    is_active = db.Column(db.Boolean, default=True)
    display_order = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'message': self.message,
            'bg_color': self.bg_color,
            'text_color': self.text_color,
            'icon': self.icon,
            'is_active': self.is_active,
            'display_order': self.display_order,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
