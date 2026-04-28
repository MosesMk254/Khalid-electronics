from flask import Blueprint, request, jsonify
from extensions import db
from models.address import Address
from flask_jwt_extended import jwt_required, get_jwt_identity

# Prefix is handled by app.py (registered as '/addresses')
address_bp = Blueprint('addresses', __name__)

@address_bp.route('/', methods=['GET'], strict_slashes=False)
@jwt_required()
def get_user_addresses():
    """Get all addresses for the logged-in user"""
    current_user = get_jwt_identity()
    # Handle both dict and int identities
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    
    addresses = Address.query.filter_by(user_id=user_id).order_by(Address.is_default.desc(), Address.created_at.desc()).all()
    return jsonify([address.to_dict() for address in addresses]), 200

@address_bp.route('/', methods=['POST'], strict_slashes=False)
@jwt_required()
def create_address():
    """Create a new address for the logged-in user"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    data = request.get_json()
    
    if data.get('is_default', False):
        Address.query.filter_by(user_id=user_id, is_default=True).update({'is_default': False})
    
    new_address = Address(
        user_id=user_id,
        full_name=data.get('full_name'),
        phone=data.get('phone'),
        address_line1=data.get('address_line1'),
        address_line2=data.get('address_line2'),
        city=data.get('city'),
        state=data.get('state'),
        country=data.get('country', 'Kenya'),
        postal_code=data.get('postal_code'),
        is_default=data.get('is_default', False)
    )
    
    db.session.add(new_address)
    db.session.commit()
    
    return jsonify({
        "message": "Address created successfully",
        "address": new_address.to_dict()
    }), 201

@address_bp.route('/<int:id>', methods=['PUT'], strict_slashes=False)
@jwt_required()
def update_address(id):
    """Update an existing address"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    
    address = Address.query.filter_by(id=id, user_id=user_id).first_or_404()
    data = request.get_json()
    
    if data.get('is_default', False) and not address.is_default:
        Address.query.filter_by(user_id=user_id, is_default=True).update({'is_default': False})
    
    address.full_name = data.get('full_name', address.full_name)
    address.phone = data.get('phone', address.phone)
    address.address_line1 = data.get('address_line1', address.address_line1)
    address.address_line2 = data.get('address_line2', address.address_line2)
    address.city = data.get('city', address.city)
    address.state = data.get('state', address.state)
    address.country = data.get('country', address.country)
    address.postal_code = data.get('postal_code', address.postal_code)
    address.is_default = data.get('is_default', address.is_default)
    
    db.session.commit()
    
    return jsonify({
        "message": "Address updated successfully",
        "address": address.to_dict()
    }), 200

@address_bp.route('/<int:id>', methods=['DELETE'], strict_slashes=False)
@jwt_required()
def delete_address(id):
    """Delete an address"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    
    address = Address.query.filter_by(id=id, user_id=user_id).first_or_404()
    db.session.delete(address)
    db.session.commit()
    
    return jsonify({"message": "Address deleted successfully"}), 200

@address_bp.route('/<int:id>/set-default', methods=['PUT'], strict_slashes=False)
@jwt_required()
def set_default_address(id):
    """Set an address as the default"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    
    Address.query.filter_by(user_id=user_id, is_default=True).update({'is_default': False})
    
    address = Address.query.filter_by(id=id, user_id=user_id).first_or_404()
    address.is_default = True
    db.session.commit()
    
    return jsonify({
        "message": "Default address updated",
        "address": address.to_dict()
    }), 200