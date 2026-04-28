from flask import Blueprint, request, jsonify
from extensions import db
from models.hero_slide import HeroSlide
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import User

# Prefix '/api/hero-slides' is handled by app.py + cPanel
hero_slide_bp = Blueprint('hero_slides', __name__)

# URL: /api/hero-slides
@hero_slide_bp.route('/', methods=['GET'], strict_slashes=False)
def get_hero_slides():
    """Get all active hero slides ordered by display_order"""
    slides = HeroSlide.query.filter_by(is_active=True).order_by(HeroSlide.display_order).all()
    return jsonify([slide.to_dict() for slide in slides]), 200

# URL: /api/hero-slides/admin
@hero_slide_bp.route('/admin', methods=['GET'], strict_slashes=False)
@jwt_required()
def get_all_hero_slides():
    """Get all hero slides (admin only)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.filter_by(id=user_id).first()
    
    if not user or user.role != 'Owner':
        return jsonify({"error": "Unauthorized"}), 403
    
    slides = HeroSlide.query.order_by(HeroSlide.display_order).all()
    return jsonify([slide.to_dict() for slide in slides]), 200

# URL: /api/hero-slides/admin
@hero_slide_bp.route('/admin', methods=['POST'], strict_slashes=False)
@jwt_required()
def create_hero_slide():
    """Create a new hero slide (admin only)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.filter_by(id=user_id).first()
    
    if not user or user.role != 'Owner':
        return jsonify({"error": "Unauthorized"}), 403
    
    data = request.get_json()
    
    slide = HeroSlide(
        title=data['title'],
        subtitle=data.get('subtitle'),
        description=data.get('description'),
        image_url=data['image_url'],
        button_text=data.get('button_text'),
        button_link=data.get('button_link'),
        is_active=data.get('is_active', True),
        display_order=data.get('display_order', 0)
    )
    
    db.session.add(slide)
    db.session.commit()
    
    return jsonify(slide.to_dict()), 201

# URL: /api/hero-slides/admin/<id>
@hero_slide_bp.route('/admin/<int:slide_id>', methods=['PUT'], strict_slashes=False)
@jwt_required()
def update_hero_slide(slide_id):
    """Update a hero slide (admin only)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.filter_by(id=user_id).first()
    
    if not user or user.role != 'Owner':
        return jsonify({"error": "Unauthorized"}), 403
    
    slide = HeroSlide.query.get_or_404(slide_id)
    data = request.get_json()
    
    slide.title = data.get('title', slide.title)
    slide.subtitle = data.get('subtitle', slide.subtitle)
    slide.description = data.get('description', slide.description)
    slide.image_url = data.get('image_url', slide.image_url)
    slide.button_text = data.get('button_text', slide.button_text)
    slide.button_link = data.get('button_link', slide.button_link)
    slide.is_active = data.get('is_active', slide.is_active)
    slide.display_order = data.get('display_order', slide.display_order)
    
    db.session.commit()
    
    return jsonify(slide.to_dict()), 200

# URL: /api/hero-slides/admin/<id>
@hero_slide_bp.route('/admin/<int:slide_id>', methods=['DELETE'], strict_slashes=False)
@jwt_required()
def delete_hero_slide(slide_id):
    """Delete a hero slide (admin only)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.filter_by(id=user_id).first()
    
    if not user or user.role != 'Owner':
        return jsonify({"error": "Unauthorized"}), 403
    
    slide = HeroSlide.query.get_or_404(slide_id)
    db.session.delete(slide)
    db.session.commit()
    
    return jsonify({"message": "Hero slide deleted successfully"}), 200