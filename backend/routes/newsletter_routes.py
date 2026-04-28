from flask import Blueprint, request, jsonify
from extensions import db
from models.newsletter import Newsletter
import re

newsletter_bp = Blueprint('newsletter', __name__)

def is_valid_email(email):
    """Validate email format"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

# URL: /api/newsletter/subscribe
@newsletter_bp.route('/subscribe', methods=['POST'], strict_slashes=False)
def subscribe():
    """Subscribe to newsletter"""
    try:
        data = request.get_json()
        email = data.get('email', '').strip().lower()
        
        if not email:
            return jsonify({"error": "Email is required"}), 400
        
        if not is_valid_email(email):
            return jsonify({"error": "Invalid email format"}), 400
        
        existing = Newsletter.query.filter_by(email=email).first()
        if existing:
            if existing.is_active:
                return jsonify({"message": "You are already subscribed to our newsletter"}), 200
            else:
                existing.is_active = True
                db.session.commit()
                return jsonify({"message": "Welcome back! Your subscription has been reactivated"}), 200
        
        new_subscriber = Newsletter(email=email)
        db.session.add(new_subscriber)
        db.session.commit()
        
        return jsonify({
            "message": "Thank you for subscribing! You'll receive our latest updates and exclusive offers.",
            "subscriber": new_subscriber.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# URL: /api/newsletter/unsubscribe
@newsletter_bp.route('/unsubscribe', methods=['POST'], strict_slashes=False)
def unsubscribe():
    """Unsubscribe from newsletter"""
    try:
        data = request.get_json()
        email = data.get('email', '').strip().lower()
        
        if not email:
            return jsonify({"error": "Email is required"}), 400
        
        subscriber = Newsletter.query.filter_by(email=email).first()
        if not subscriber:
            return jsonify({"error": "Email not found in our subscription list"}), 404
        
        subscriber.is_active = False
        db.session.commit()
        
        return jsonify({"message": "You have been unsubscribed successfully"}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# URL: /api/newsletter/subscribers
@newsletter_bp.route('/subscribers', methods=['GET'], strict_slashes=False)
def get_subscribers():
    """Get all active subscribers"""
    try:
        subscribers = Newsletter.query.filter_by(is_active=True).all()
        return jsonify([sub.to_dict() for sub in subscribers]), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500