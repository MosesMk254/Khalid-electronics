from flask import Blueprint, request, jsonify
from extensions import db
from models.product import Product
from models.product_attribute import ProductAttribute, VariantAttributeValue
from flask_jwt_extended import jwt_required
import itertools

attribute_bp = Blueprint('attributes', __name__)

@attribute_bp.route('/api/products/<int:product_id>/attributes', methods=['GET'])
def get_product_attributes(product_id):
    """Get all attributes for a product"""
    product = Product.query.get_or_404(product_id)
    return jsonify([attr.to_dict() for attr in product.product_attributes]), 200

@attribute_bp.route('/api/products/<int:product_id>/attributes', methods=['POST'])
@jwt_required()
def create_product_attribute(product_id):
    """Create a new attribute for a product"""
    product = Product.query.get_or_404(product_id)
    data = request.get_json()
    
    if not data.get('name') or not data.get('values'):
        return jsonify({"error": "Attribute name and values are required"}), 400
    
    if not isinstance(data.get('values'), list) or len(data.get('values')) == 0:
        return jsonify({"error": "Attribute values must be a non-empty array"}), 400
    
    new_attribute = ProductAttribute(
        product_id=product_id,
        name=data.get('name'),
        values=data.get('values'),
        display_order=data.get('display_order', 0)
    )
    
    db.session.add(new_attribute)
    db.session.commit()
    
    return jsonify(new_attribute.to_dict()), 201

@attribute_bp.route('/api/products/<int:product_id>/attributes/<int:attribute_id>', methods=['PUT'])
@jwt_required()
def update_product_attribute(product_id, attribute_id):
    """Update an existing attribute"""
    attribute = ProductAttribute.query.filter_by(
        id=attribute_id,
        product_id=product_id
    ).first_or_404()
    
    data = request.get_json()
    
    if 'name' in data:
        attribute.name = data['name']
    if 'values' in data:
        if not isinstance(data['values'], list) or len(data['values']) == 0:
            return jsonify({"error": "Attribute values must be a non-empty array"}), 400
        attribute.values = data['values']
    if 'display_order' in data:
        attribute.display_order = data['display_order']
    
    db.session.commit()
    return jsonify(attribute.to_dict()), 200

@attribute_bp.route('/api/products/<int:product_id>/attributes/<int:attribute_id>', methods=['DELETE'])
@jwt_required()
def delete_product_attribute(product_id, attribute_id):
    """Delete an attribute and its associated variant values"""
    attribute = ProductAttribute.query.filter_by(
        id=attribute_id,
        product_id=product_id
    ).first_or_404()
    
    db.session.delete(attribute)
    db.session.commit()
    
    return jsonify({"message": "Attribute deleted successfully"}), 200

@attribute_bp.route('/api/products/<int:product_id>/generate-variants', methods=['POST'])
@jwt_required()
def generate_variants_from_attributes(product_id):
    product = Product.query.get_or_404(product_id)
    
    attributes = ProductAttribute.query.filter_by(product_id=product_id).order_by(
        ProductAttribute.display_order
    ).all()
    
    if not attributes:
        return jsonify({"error": "No attributes defined for this product"}), 400
    
    attribute_names = [attr.name for attr in attributes]
    attribute_value_lists = [attr.values for attr in attributes]
    
    combinations = list(itertools.product(*attribute_value_lists))
    
    generated_variants = []
    for combo in combinations:
        variant_name = " - ".join(combo)
        
        attr_values = {}
        for i, attr_name in enumerate(attribute_names):
            attr_values[attr_name] = combo[i]
        
        generated_variants.append({
            "name": variant_name,
            "attribute_values": attr_values,
            "suggested_sku": generate_sku_suggestion(product.name, attr_values)
        })
    
    return jsonify({
        "generated_variants": generated_variants,
        "count": len(generated_variants),
        "attributes_used": attribute_names
    }), 200

def generate_sku_suggestion(product_name, attribute_values):
    """
    Generate a suggested SKU from product name and attribute values.
    Example: "iPhone 15 Pro" + {"Color": "Black", "Storage": "256GB"} 
    -> "IP15P-BLK-256"
    """
    words = product_name.split()
    initials = ''.join([w[0].upper() for w in words[:3]])  
    
    abbrevs = []
    for key, value in attribute_values.items():
        if key == "Color":
            abbrevs.append(value[:3].upper())
        elif key == "Storage":
            abbrevs.append(''.join(filter(str.isalnum, value)).upper())
        elif key == "RAM":
            abbrevs.append(''.join(filter(str.isalnum, value)).upper())
        else:
            abbrevs.append(value[:3].upper().replace(" ", ""))
    
    return f"{initials}-{'-'.join(abbrevs)}"

@attribute_bp.route('/api/products/<int:product_id>/variants/bulk-create', methods=['POST'])
@jwt_required()
def bulk_create_variants(product_id):
    """
    Bulk create variants with their attribute values.
    Expects an array of variant data with attribute_values.
    """
    from models.product import ProductVariant
    
    product = Product.query.get_or_404(product_id)
    data = request.get_json()
    
    variants_data = data.get('variants', [])
    if not variants_data:
        return jsonify({"error": "No variants provided"}), 400
    
    created_variants = []
    
    for variant_data in variants_data:
        if not variant_data.get('sku') or not variant_data.get('price'):
            continue
        
        new_variant = ProductVariant(
            product_id=product_id,
            sku=variant_data.get('sku'),
            name=variant_data.get('name', 'Standard'),
            color=variant_data.get('color'),
            storage=variant_data.get('storage'),
            price=variant_data.get('price'),
            discount_price=variant_data.get('discount_price'),
            stock_quantity=variant_data.get('stock_quantity', 0),
            specifications=variant_data.get('specifications'),
            features=variant_data.get('features'),
            sim_type=variant_data.get('sim_type'),
            connectivity_type=variant_data.get('connectivity_type'),
            attributes=variant_data.get('attributes')
        )
        db.session.add(new_variant)
        db.session.flush()  
        
        attribute_values = variant_data.get('attribute_values', {})
        for attr_name, attr_value in attribute_values.items():
            attribute = ProductAttribute.query.filter_by(
                product_id=product_id,
                name=attr_name
            ).first()
            
            if attribute:
                variant_attr_value = VariantAttributeValue(
                    variant_id=new_variant.id,
                    attribute_id=attribute.id,
                    value=attr_value
                )
                db.session.add(variant_attr_value)
        
        created_variants.append(new_variant.to_dict())
    
    db.session.commit()
    
    return jsonify({
        "message": f"Successfully created {len(created_variants)} variants",
        "variants": created_variants
    }), 201

@attribute_bp.route('/api/products/<int:product_id>/variants/check-availability', methods=['POST'])
def check_variant_availability(product_id):
    """
    Check which variant combinations are available (in stock).
    Used by frontend to disable out-of-stock options.
    
    Request: {"attribute_values": {"Color": "Black", "Storage": "256GB"}}
    Response: {"available": true, "stock_quantity": 10, "variant_id": 123}
    """
    from models.product import ProductVariant
    
    product = Product.query.get_or_404(product_id)
    data = request.get_json()
    
    requested_attrs = data.get('attribute_values', {})
    
    if not requested_attrs:
        return jsonify({"error": "No attribute values provided"}), 400
    
    variants = ProductVariant.query.filter_by(product_id=product_id).all()
    
    for variant in variants:
        variant_attrs = {}
        for av in variant.attribute_values:
            attr = ProductAttribute.query.get(av.attribute_id)
            if attr:
                variant_attrs[attr.name] = av.value
        
        if all(variant_attrs.get(k) == v for k, v in requested_attrs.items()):
            return jsonify({
                "available": variant.stock_quantity > 0,
                "stock_quantity": variant.stock_quantity,
                "variant_id": variant.id,
                "variant": variant.to_dict()
            }), 200
    
    return jsonify({
        "available": False,
        "message": "No variant found with the specified attributes"
    }), 404
