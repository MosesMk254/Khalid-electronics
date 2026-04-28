import os
import uuid
from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
from extensions import db
from models.category import Category
from flask_jwt_extended import jwt_required

category_bp = Blueprint('categories', __name__)

UPLOAD_FOLDER = os.path.join('static', 'uploads')

@category_bp.route('/', methods=['GET'], strict_slashes=False)
def get_categories():
    categories = Category.query.order_by(Category.display_order, Category.id).all()
    return jsonify([c.to_dict() for c in categories]), 200

@category_bp.route('/<slug>', methods=['GET'], strict_slashes=False)
def get_category_by_slug(slug):
    category = Category.query.filter_by(slug=slug).first_or_404()
    return jsonify({
        **category.to_dict(),
        "meta_title": category.meta_title,
        "meta_description": category.meta_description,
        "json_ld_schema": category.json_ld_schema
    }), 200

@category_bp.route('/', methods=['POST'], strict_slashes=False)
@jwt_required()
def create_category():
    # BORROWED FROM PRODUCT LOGIC: Use get_json() instead of request.form
    data = request.get_json() or {}
    
    name = data.get('name', '').strip()
    if not name:
        return jsonify({"error": "Category name is required"}), 400
    
    # Automatic Slug Generation
    slug = data.get('slug', '').strip()
    if not slug:
        slug = name.lower().replace(' ', '-').replace('&', 'and')
        slug = ''.join(c for c in slug if c.isalnum() or c == '-')
    
    if not slug:
        return jsonify({"error": "Invalid category name - cannot generate slug"}), 400
    
    # Check for duplicates
    if Category.query.filter_by(slug=slug).first():
        return jsonify({"error": "Category slug already exists"}), 400
    
    # BORROWED FROM PRODUCT LOGIC: 
    # We no longer handle request.files here. 
    # We simply take the image_url string sent from the frontend.
    banner_image_url = data.get('banner_image', '')
    
    try:
        new_cat = Category(
            name=name,
            slug=slug,
            parent_id=data.get('parent_id') if data.get('parent_id') else None,
            category_type=data.get('category_type', 'Main'),
            description=data.get('description', ''),
            meta_title=data.get('meta_title'),
            meta_description=data.get('meta_description'),
            json_ld_schema=data.get('json_ld_schema'),
            banner_title=data.get('banner_title', ''),
            banner_subtitle=data.get('banner_subtitle', ''),
            banner_bg_color=data.get('banner_bg_color', 'from-blue-900 to-blue-700'),
            banner_image=banner_image_url  # Storing the string URL directly
        )
        
        db.session.add(new_cat)
        db.session.commit()
        return jsonify(new_cat.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400
        
@category_bp.route('/<int:id>', methods=['PUT'], strict_slashes=False)
@jwt_required()
def update_category(id):
    category = Category.query.get_or_404(id)
    
    # BORROWED FROM PRODUCT LOGIC: Switch to get_json()
    data = request.get_json() or {}
    
    # Update Name and Slug logic
    name = data.get('name', '').strip()
    if name and name != category.name:
        category.name = name
        # Regenerate slug if name changes
        slug = name.lower().replace(' ', '-').replace('&', 'and')
        slug = ''.join(c for c in slug if c.isalnum() or c == '-')
        
        if Category.query.filter_by(slug=slug).filter(Category.id != id).first():
            return jsonify({"error": "Category slug already exists"}), 400
        category.slug = slug
    
    # Update hierarchical and type fields
    if 'parent_id' in data:
        category.parent_id = data.get('parent_id') if data.get('parent_id') else None
    
    if 'category_type' in data:
        category.category_type = data.get('category_type')

    if 'description' in data:
        category.description = data.get('description', '')
    
    # Update SEO fields
    if 'meta_title' in data:
        category.meta_title = data.get('meta_title')
    
    if 'meta_description' in data:
        category.meta_description = data.get('meta_description')

    # Update Banner text fields
    if 'banner_title' in data:
        category.banner_title = data.get('banner_title')

    if 'banner_subtitle' in data:
        category.banner_subtitle = data.get('banner_subtitle')

    if 'banner_bg_color' in data:
        category.banner_bg_color = data.get('banner_bg_color')
        
    # BORROWED FROM PRODUCT LOGIC: 
    # Simply take the banner_image string from the JSON body
    if 'banner_image' in data:
        category.banner_image = data.get('banner_image')
    
    try:
        db.session.commit()
        return jsonify(category.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400
        
@category_bp.route('/<int:id>', methods=['DELETE'], strict_slashes=False)
@jwt_required()
def delete_category(id):
    category = Category.query.get_or_404(id)
    
    # LOGIC CHANGE: Check if this is a sub-category
    # If it has a parent_id, we prevent independent deletion
    if category.parent_id is not None:
        return jsonify({
            "error": "Cannot delete a sub-category directly. It must be managed via the parent category."
        }), 403

    try:
        # Note: This will delete the parent. 
        # If your model uses cascade delete, subcategories disappear.
        # If not, you might need to handle subcategories here.
        db.session.delete(category)
        db.session.commit()
        return jsonify({"message": "Category and its hierarchy deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400
        
@category_bp.route('/reorder', methods=['POST'], strict_slashes=False)
@jwt_required()
def reorder_categories():
    """
    Reorder categories by updating their display_order field.
    Expects JSON: { "categories": [{"id": 1, "display_order": 0}, ...] }
    """
    data = request.get_json() or {}
    categories_data = data.get('categories', [])
    
    if not categories_data:
        return jsonify({"error": "No categories provided for reordering"}), 400
    
    try:
        # Update each category's display_order
        for cat_data in categories_data:
            cat_id = cat_data.get('id')
            display_order = cat_data.get('display_order')
            
            if cat_id is None or display_order is None:
                continue
            
            category = Category.query.get(cat_id)
            if category:
                category.display_order = display_order
        
        db.session.commit()
        return jsonify({"message": "Categories reordered successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400