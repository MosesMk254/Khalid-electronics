import os
from flask import Blueprint, request, jsonify, current_app, url_for
from werkzeug.utils import secure_filename
from extensions import db
from models.product import Product, ProductImage, ProductVariant
from models.review import Review
from models.category import Category
from models.product_attribute import ProductAttribute, VariantAttributeValue
from sqlalchemy import func
from flask_jwt_extended import jwt_required
from utils.image_optimizer import optimize_image, create_thumbnail

product_bp = Blueprint('products', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@product_bp.route('/upload/image', methods=['POST'], strict_slashes=False)
@jwt_required()
def upload_image():
    if 'image' not in request.files:
        return jsonify({"error": "No image file provided in the request"}), 400
    
    file = request.files['image']
    
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        
        # Create upload folders
        upload_folder = os.path.join(current_app.root_path, 'static', 'uploads')
        thumb_folder = os.path.join(upload_folder, 'thumbnails')
        os.makedirs(upload_folder, exist_ok=True)
        os.makedirs(thumb_folder, exist_ok=True)
        
        # Optimize main image (800x800, 85% quality, preserve transparency)
        optimized, img_format = optimize_image(file, max_width=800, max_height=800, quality=85, preserve_format=True)
        
        if not optimized:
            return jsonify({"error": "Failed to optimize image"}), 500
        
        # Use correct extension based on format
        base_name = os.path.splitext(filename)[0]
        ext = '.png' if img_format == 'PNG' else '.jpg'
        optimized_filename = f"{base_name}{ext}"
        
        # Save optimized image
        file_path = os.path.join(upload_folder, optimized_filename)
        with open(file_path, 'wb') as f:
            f.write(optimized.read())
        
        # Create and save thumbnail (300x300, 80% quality, preserve transparency)
        file.seek(0)  # Reset file pointer
        thumbnail, thumb_format = create_thumbnail(file, size=(300, 300), quality=80, preserve_format=True)
        
        if thumbnail:
            thumb_ext = '.png' if thumb_format == 'PNG' else '.jpg'
            thumb_filename = f"thumb_{base_name}{thumb_ext}"
            thumb_path = os.path.join(thumb_folder, thumb_filename)
            with open(thumb_path, 'wb') as f:
                f.write(thumbnail.read())
        
        # Generate URLs
        image_url = url_for('static', filename=f'uploads/{optimized_filename}')
        thumb_url = url_for('static', filename=f'uploads/thumbnails/{thumb_filename}') if thumbnail else image_url
        
        return jsonify({
            "success": True, 
            "image_url": image_url,
            "thumbnail_url": thumb_url,
            "message": "Image uploaded and optimized successfully"
        }), 200
        
    return jsonify({"error": "File type not allowed. Use PNG, JPG, JPEG, GIF, or WEBP"}), 400

@product_bp.route('/search', methods=['GET'], strict_slashes=False)
def search_products():
    search_query = request.args.get('q', '').strip()
    if not search_query:
        return jsonify([]), 200
    
    products = Product.query.filter(
        db.or_(
            Product.name.ilike(f'%{search_query}%'),
            Product.short_description.ilike(f'%{search_query}%'),
            Product.long_description.ilike(f'%{search_query}%')
        )
    ).all()
    
    return jsonify([{
        'id': p.id,
        'name': p.name,
        'slug': p.slug,
        'min_price': str(p.get_min_price()),
        'image': p.images[0].image_url if p.images else None,
        'short_description': p.short_description
    } for p in products]), 200

@product_bp.route('/', methods=['GET'], strict_slashes=False)
def get_products():
    query = Product.query
    badge_filter = request.args.get('badge')
    category_slug = request.args.get('category')

    if category_slug:
        category = Category.query.filter_by(slug=category_slug).first()
        if category:
            def get_all_category_ids(cat):
                cat_ids = [cat.id]
                for sub in cat.subcategories:
                    cat_ids.extend(get_all_category_ids(sub))
                return cat_ids
            valid_category_ids = get_all_category_ids(category)
            query = query.filter(Product.category_id.in_(valid_category_ids))
        else:
            return jsonify([]), 200
        
    min_price = request.args.get('min_price')
    max_price = request.args.get('max_price')
        
    for key, value in request.args.items():
        if key.startswith('spec_'):
            actual_spec_key = key.replace('spec_', '')
            query = query.filter(func.json_extract(Product.base_specifications, f'$.{actual_spec_key}') == value)
            
    products = query.order_by(Product.created_at.desc()).all()
    
    if min_price or max_price:
        filtered_products = []
        for p in products:
            p_min_price = p.get_min_price()
            if min_price and p_min_price < float(min_price): continue
            if max_price and p_min_price > float(max_price): continue
            filtered_products.append(p)
        products = filtered_products
    
    if badge_filter:
        products = [p for p in products if badge_filter in p.get_badges()]
    
    sort_by = request.args.get('sort')
    if sort_by == 'price_asc':
        products = sorted(products, key=lambda p: p.get_min_price())
    elif sort_by == 'price_desc':
        products = sorted(products, key=lambda p: p.get_min_price(), reverse=True)
    
    return jsonify([p.to_dict() for p in products]), 200

@product_bp.route('/<slug>', methods=['GET'], strict_slashes=False)
def get_product_by_slug(slug):
    product = Product.query.filter_by(slug=slug).first_or_404()
    return jsonify(product.to_dict()), 200

@product_bp.route('/admin/all', methods=['GET'], strict_slashes=False)
@jwt_required()
def get_admin_products():
    products = Product.query.order_by(Product.created_at.desc()).all()
    return jsonify([p.to_dict() for p in products]), 200

@product_bp.route('/', methods=['POST'], strict_slashes=False)
@jwt_required()
def create_product():
    data = request.get_json()
    if not data.get('slug') or not data.get('meta_title'):
        return jsonify({"error": "SEO data is required"}), 400
    if Product.query.filter_by(slug=data.get('slug')).first():
        return jsonify({"error": "Slug must be unique"}), 400
    if not data.get('variants'):
        return jsonify({"error": "At least one variant required"}), 400
        
    new_product = Product(
        name=data.get('name'),
        slug=data.get('slug'),
        brand=data.get('brand'),
        category_id=data.get('category_id'),
        short_description=data.get('description', '')[:255],
        long_description=data.get('description', ''),
        base_specifications=data.get('base_specifications', {}),
        base_features=data.get('base_features'),
        warranty=data.get('warranty'),
        meta_title=data.get('meta_title'),
        meta_description=data.get('meta_description')
    )
    db.session.add(new_product)
    db.session.flush() 
    
    for img_data in data.get('images', []):
        new_img = ProductImage(product_id=new_product.id, **img_data)
        db.session.add(new_img)
        
    attribute_map = {}  
    for attr_data in data.get('product_attributes', []):
        new_attr = ProductAttribute(product_id=new_product.id, name=attr_data.get('name'), 
                                    attribute_values=attr_data.get('values', []))
        db.session.add(new_attr)
        db.session.flush()
        attribute_map[attr_data.get('name')] = new_attr.id
    
    for var_data in data.get('variants', []):
        attr_values_data = var_data.pop('attribute_values', {})
        new_var = ProductVariant(product_id=new_product.id, **var_data)
        db.session.add(new_var)
        db.session.flush()
        for attr_name, attr_value in attr_values_data.items():
            if attr_name in attribute_map:
                vav = VariantAttributeValue(variant_id=new_var.id, attribute_id=attribute_map[attr_name], value=attr_value)
                db.session.add(vav)
        
    db.session.commit()
    return jsonify(new_product.to_dict()), 201

@product_bp.route('/<int:id>', methods=['PUT'], strict_slashes=False)
@jwt_required()
def update_product(id):
    product = Product.query.get_or_404(id)
    data = request.get_json()
    
    if 'description' in data:
        product.short_description = data['description'][:255]
        product.long_description = data['description']
    
    skip_fields = ['images', 'variants', 'reviews', 'category', 'id', 'product_attributes']
    for key, value in data.items():
        if key not in skip_fields and hasattr(product, key):
            setattr(product, key, value)
    
    if 'images' in data:
        ProductImage.query.filter_by(product_id=product.id).delete()
        for img_data in data['images']:
            db.session.add(ProductImage(product_id=product.id, **img_data))

    if 'product_attributes' in data:
        existing_attrs = {attr.name: attr for attr in product.product_attributes}
        incoming_names = [a.get('name') for a in data['product_attributes']]
        for name, attr in existing_attrs.items():
            if name not in incoming_names: db.session.delete(attr)
        for attr_data in data['product_attributes']:
            name = attr_data.get('name')
            if name in existing_attrs:
                existing_attrs[name].attribute_values = attr_data.get('values', [])
            else:
                db.session.add(ProductAttribute(product_id=product.id, name=name, attribute_values=attr_data.get('values', [])))
        db.session.flush()

    if 'variants' in data:
        existing_v_by_id = {v.id: v for v in product.variants}
        existing_v_by_sku = {v.sku: v for v in product.variants}
        incoming_ids = [v.get('id') for v in data['variants'] if v.get('id')]

        for v_id, variant in existing_v_by_id.items():
            if v_id not in incoming_ids: db.session.delete(variant)
        db.session.flush()

        for var_data in data['variants']:
            v_id = var_data.pop('id', None)
            sku = var_data.get('sku')
            attr_values_data = var_data.pop('attribute_values', {})
            
            target_var = existing_v_by_id.get(v_id) or existing_v_by_sku.get(sku)

            if target_var:
                for key, val in var_data.items():
                    if hasattr(target_var, key): setattr(target_var, key, val)
            else:
                target_var = ProductVariant(product_id=product.id, **var_data)
                db.session.add(target_var)
            
            db.session.flush() 
            if attr_values_data:
                VariantAttributeValue.query.filter_by(variant_id=target_var.id).delete()
                for attr_name, attr_value in attr_values_data.items():
                    prod_attr = ProductAttribute.query.filter_by(product_id=product.id, name=attr_name).first()
                    if prod_attr:
                        db.session.add(VariantAttributeValue(variant_id=target_var.id, attribute_id=prod_attr.id, value=attr_value))

    db.session.commit()
    return jsonify(product.to_dict()), 200

@product_bp.route('/<int:id>', methods=['DELETE'], strict_slashes=False)
@jwt_required()
def delete_product(id):
    product = Product.query.get_or_404(id)
    try:
        Review.query.filter_by(product_id=id).delete()
        ProductImage.query.filter_by(product_id=id).delete()
        
        for variant in product.variants:
            VariantAttributeValue.query.filter_by(variant_id=variant.id).delete()
        ProductVariant.query.filter_by(product_id=id).delete()
        ProductAttribute.query.filter_by(product_id=id).delete()

        db.session.delete(product)
        db.session.commit()
        return jsonify({"message": "Product deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@product_bp.route('/<int:id>/reviews', methods=['POST'], strict_slashes=False)
def add_product_review(id):
    product = Product.query.get_or_404(id)
    data = request.get_json()
    new_review = Review(product_id=product.id, rating=data.get('rating'), 
                        customer_name=data.get('customer_name', 'Anonymous'), 
                        comment=data.get('comment', ''))
    db.session.add(new_review)
    db.session.commit()
    return jsonify(new_review.to_dict()), 201
