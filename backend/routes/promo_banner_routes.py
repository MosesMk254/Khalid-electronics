from flask import Blueprint, request, jsonify
from extensions import db
from models.promo_banner import PromoBanner
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import User

# Prefix '/api/promo-banners' handled by app.py + cPanel
promo_banner_bp = Blueprint('promo_banners', __name__)

# URL: /api/promo-banners
@promo_banner_bp.route('/', methods=['GET'], strict_slashes=False)
def get_promo_banners():
    """Get all active promo banners ordered by display_order"""
    banners = PromoBanner.query.filter_by(is_active=True).order_by(PromoBanner.display_order).all()
    return jsonify([banner.to_dict() for banner in banners]), 200

# URL: /api/promo-banners/admin
@promo_banner_bp.route('/admin', methods=['GET'], strict_slashes=False)
@jwt_required()
def get_all_promo_banners():
    """Get all promo banners (admin only)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.filter_by(id=user_id).first()
    
    if not user or user.role != 'Owner':
        return jsonify({"error": "Unauthorized"}), 403
    
    banners = PromoBanner.query.order_by(PromoBanner.display_order).all()
    return jsonify([banner.to_dict() for banner in banners]), 200

# URL: /api/promo-banners/admin
@promo_banner_bp.route('/admin', methods=['POST'], strict_slashes=False)
@jwt_required()
def create_promo_banner():
    """Create a new promo banner (admin only)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.filter_by(id=user_id).first()
    
    if not user or user.role != 'Owner':
        return jsonify({"error": "Unauthorized"}), 403
    
    data = request.get_json()
    
    banner = PromoBanner(
        title=data['title'],
        message=data['message'],
        bg_color=data.get('bg_color', 'bg-accent-500'),
        text_color=data.get('text_color', 'text-white'),
        icon=data.get('icon'),
        is_active=data.get('is_active', True),
        display_order=data.get('display_order', 0)
    )
    
    db.session.add(banner)
    db.session.commit()
    
    return jsonify(banner.to_dict()), 201

# URL: /api/promo-banners/admin/<id>
@promo_banner_bp.route('/admin/<int:banner_id>', methods=['PUT'], strict_slashes=False)
@jwt_required()
def update_promo_banner(banner_id):
    """Update a promo banner (admin only)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.filter_by(id=user_id).first()
    
    if not user or user.role != 'Owner':
        return jsonify({"error": "Unauthorized"}), 403
    
    banner = PromoBanner.query.get_or_404(banner_id)
    data = request.get_json()
    
    banner.title = data.get('title', banner.title)
    banner.message = data.get('message', banner.message)
    banner.bg_color = data.get('bg_color', banner.bg_color)
    banner.text_color = data.get('text_color', banner.text_color)
    banner.icon = data.get('icon', banner.icon)
    banner.is_active = data.get('is_active', banner.is_active)
    banner.display_order = data.get('display_order', banner.display_order)
    
    db.session.commit()
    
    return jsonify(banner.to_dict()), 200

# URL: /api/promo-banners/admin/<id>
@promo_banner_bp.route('/admin/<int:banner_id>', methods=['DELETE'], strict_slashes=False)
@jwt_required()
def delete_promo_banner(banner_id):
    """Delete a promo banner (admin only)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.filter_by(id=user_id).first()
    
    if not user or user.role != 'Owner':
        return jsonify({"error": "Unauthorized"}), 403
    
    banner = PromoBanner.query.get_or_404(banner_id)
    db.session.delete(banner)
    db.session.commit()
    
    return jsonify({"message": "Promo banner deleted successfully"}), 200