"""
Database Image URL Fix - Update .jpg URLs to .png for transparent images
This fixes database references after migration preserves transparency
"""

from flask import Blueprint, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
import os

# Try to import all models - make them optional to prevent import errors
try:
    from models.user import User
    HAS_USER = True
except ImportError:
    HAS_USER = False

try:
    from models.product import Product
    HAS_PRODUCT = True
except ImportError:
    HAS_PRODUCT = False

try:
    from models.blog import Blog
    HAS_BLOG = True
except ImportError:
    HAS_BLOG = False

try:
    from models.category import Category
    HAS_CATEGORY = True
except ImportError:
    HAS_CATEGORY = False

try:
    from models.hero_slide import HeroSlide
    HAS_HERO_SLIDE = True
except ImportError:
    HAS_HERO_SLIDE = False

try:
    from models.promo_banner import PromoBanner
    HAS_PROMO_BANNER = True
except ImportError:
    HAS_PROMO_BANNER = False

database_fix_bp = Blueprint('database_fix', __name__)


@database_fix_bp.route('/admin/test-fix', methods=['GET'], strict_slashes=False)
def test_endpoint():
    """Test endpoint to verify blueprint is registered"""
    return jsonify({"status": "ok", "message": "Database fix blueprint is working!"}), 200


@database_fix_bp.route('/admin/fix-image-urls', methods=['POST'], strict_slashes=False)
@jwt_required()
def fix_image_urls():
    """
    Update database URLs from .jpg to .png for files that were converted to PNG
    Run this AFTER migration that preserves transparency
    """
    current_user = get_jwt_identity()
    
    # Check authorization if User model exists
    if HAS_USER:
        user_id = current_user['id'] if isinstance(current_user, dict) else current_user
        user = User.query.filter_by(id=user_id).first()
        
        if not user or user.role != 'Owner':
            return jsonify({"error": "Unauthorized. Owner access required."}), 403
    
    try:
        stats = {
            'products_checked': 0,
            'products_updated': 0,
            'images_updated': 0,
            'blogs_updated': 0,
            'categories_updated': 0,
            'hero_slides_updated': 0,
            'promo_banners_updated': 0,
            'details': []
        }
        
        upload_path = os.path.join(current_app.root_path, 'static', 'uploads')
        
        # Fix Product images (if model exists)
        if HAS_PRODUCT:
            products = Product.query.all()
            for product in products:
                stats['products_checked'] += 1
                updated = False
                
                # Fix main images array
                if product.images:
                    new_images = []
                    for img_url in product.images:
                        if img_url and '.jpg' in img_url:
                            # Check if PNG version exists
                            jpg_path = img_url.replace('/static/', '')
                            png_path = jpg_path.replace('.jpg', '.png')
                            full_png_path = os.path.join(current_app.root_path, png_path)
                            
                            if os.path.exists(full_png_path):
                                new_url = img_url.replace('.jpg', '.png')
                                new_images.append(new_url)
                                stats['images_updated'] += 1
                                updated = True
                            else:
                                new_images.append(img_url)
                        else:
                            new_images.append(img_url)
                    
                    if updated:
                        product.images = new_images
                
                # Fix featured_image
                if product.featured_image and '.jpg' in product.featured_image:
                    jpg_path = product.featured_image.replace('/static/', '')
                    png_path = jpg_path.replace('.jpg', '.png')
                    full_png_path = os.path.join(current_app.root_path, png_path)
                    
                    if os.path.exists(full_png_path):
                        product.featured_image = product.featured_image.replace('.jpg', '.png')
                        stats['images_updated'] += 1
                        updated = True
                
                if updated:
                    stats['products_updated'] += 1
                    stats['details'].append({
                        'type': 'product',
                        'id': product.id,
                        'name': product.name
                    })
        
        # Fix Blog featured images (if model exists)
        if HAS_BLOG:
            blogs = Blog.query.all()
            for blog in blogs:
                if blog.featured_image and '.jpg' in blog.featured_image:
                    jpg_path = blog.featured_image.replace('/static/', '')
                    png_path = jpg_path.replace('.jpg', '.png')
                    full_png_path = os.path.join(current_app.root_path, png_path)
                    
                    if os.path.exists(full_png_path):
                        blog.featured_image = blog.featured_image.replace('.jpg', '.png')
                        stats['blogs_updated'] += 1
        
        # Fix Category banner images (if model exists)
        if HAS_CATEGORY:
            categories = Category.query.all()
            for category in categories:
                if category.banner_image and '.jpg' in category.banner_image:
                    jpg_path = category.banner_image.replace('/static/', '')
                    png_path = jpg_path.replace('.jpg', '.png')
                    full_png_path = os.path.join(current_app.root_path, png_path)
                    
                    if os.path.exists(full_png_path):
                        category.banner_image = category.banner_image.replace('.jpg', '.png')
                        stats['categories_updated'] += 1
        
        # Fix Hero Slide images (if model exists)
        if HAS_HERO_SLIDE:
            hero_slides = HeroSlide.query.all()
            for slide in hero_slides:
                if slide.image_url and '.jpg' in slide.image_url:
                    jpg_path = slide.image_url.replace('/static/', '')
                    png_path = jpg_path.replace('.jpg', '.png')
                    full_png_path = os.path.join(current_app.root_path, png_path)
                    
                    if os.path.exists(full_png_path):
                        slide.image_url = slide.image_url.replace('.jpg', '.png')
                        stats['hero_slides_updated'] += 1
        
        # Fix Promo Banner images (if model exists)
        if HAS_PROMO_BANNER:
            promo_banners = PromoBanner.query.all()
            for banner in promo_banners:
                if banner.image_url and '.jpg' in banner.image_url:
                    jpg_path = banner.image_url.replace('/static/', '')
                    png_path = jpg_path.replace('.jpg', '.png')
                    full_png_path = os.path.join(current_app.root_path, png_path)
                    
                    if os.path.exists(full_png_path):
                        banner.image_url = banner.image_url.replace('.jpg', '.png')
                        stats['promo_banners_updated'] += 1
        
        # Commit all changes
        db.session.commit()
        
        return jsonify({
            "success": True,
            "message": f"Updated {stats['images_updated']} image URLs in database",
            "stats": stats,
            "sample_updates": stats['details'][:10]
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Database update failed: {str(e)}"}), 500
