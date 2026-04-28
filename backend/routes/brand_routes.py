from flask import Blueprint, request, jsonify
from extensions import db
from models.brand import Brand
from flask_jwt_extended import jwt_required

brand_bp = Blueprint('brands', __name__)

# URL: /api/brands
@brand_bp.route('/', methods=['GET'], strict_slashes=False)
def get_brands():
    brands = Brand.query.all()
    return jsonify([b.to_dict() for b in brands]), 200

# URL: /api/brands/<id>
@brand_bp.route('/<int:id>', methods=['GET'], strict_slashes=False)
def get_brand(id):
    brand = Brand.query.get_or_404(id)
    return jsonify(brand.to_dict()), 200

# URL: /api/brands/slug/<slug>
@brand_bp.route('/slug/<slug>', methods=['GET'], strict_slashes=False)
def get_brand_by_slug(slug):
    brand = Brand.query.filter_by(slug=slug).first_or_404()
    return jsonify(brand.to_dict()), 200

# URL: /api/brands (POST)
@brand_bp.route('/', methods=['POST'], strict_slashes=False)
@jwt_required()
def create_brand():
    data = request.get_json()
    
    name = data.get('name', '').strip()
    if not name:
        return jsonify({"error": "Brand name is required"}), 400
    
    slug = data.get('slug', '').strip()
    if not slug:
        slug = name.lower().replace(' ', '-').replace('&', 'and')
        slug = ''.join(c for c in slug if c.isalnum() or c == '-')
    
    if not slug:
        return jsonify({"error": "Invalid brand name - cannot generate slug"}), 400
    
    if Brand.query.filter_by(slug=slug).first():
        return jsonify({"error": "Brand slug already exists"}), 400
    
    if Brand.query.filter_by(name=name).first():
        return jsonify({"error": "Brand name already exists"}), 400
    
    try:
        new_brand = Brand(
            name=name,
            slug=slug,
            category_id=data.get('category_id') if data.get('category_id') else None,
            description=data.get('description', ''),
            logo_url=data.get('logo_url')
        )
        
        db.session.add(new_brand)
        db.session.commit()
        return jsonify(new_brand.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400

# URL: /api/brands/<id> (PUT)
@brand_bp.route('/<int:id>', methods=['PUT'], strict_slashes=False)
@jwt_required()
def update_brand(id):
    brand = Brand.query.get_or_404(id)
    data = request.get_json()
    
    name = data.get('name', '').strip()
    if name and name != brand.name:
        if Brand.query.filter_by(name=name).first():
            return jsonify({"error": "Brand name already exists"}), 400
        brand.name = name
        slug = name.lower().replace(' ', '-').replace('&', 'and')
        slug = ''.join(c for c in slug if c.isalnum() or c == '-')
        brand.slug = slug
    
    if 'description' in data:
        brand.description = data.get('description', '')
    
    if 'logo_url' in data:
        brand.logo_url = data.get('logo_url')
    
    if 'category_id' in data:
        brand.category_id = data.get('category_id') if data.get('category_id') else None
    
    try:
        db.session.commit()
        return jsonify(brand.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400

# URL: /api/brands/<id> (DELETE)
@brand_bp.route('/<int:id>', methods=['DELETE'], strict_slashes=False)
@jwt_required()
def delete_brand(id):
    brand = Brand.query.get_or_404(id)
    
    try:
        db.session.delete(brand)
        db.session.commit()
        return jsonify({"message": "Brand deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400