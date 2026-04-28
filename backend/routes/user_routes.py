from flask import Blueprint, request, jsonify
from extensions import db
from models.user import User
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_bcrypt import Bcrypt
import re

# We reuse the bcrypt instance from extensions if possible, 
# otherwise we use this local one
bcrypt = Bcrypt()

# The prefix is handled by app.py (registered as '/user')
user_bp = Blueprint('user', __name__)

@user_bp.route('/change-password', methods=['PUT'], strict_slashes=False)
@jwt_required()
def change_password():
    """Change user password"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    data = request.get_json()
    current_password = data.get('current_password')
    new_password = data.get('new_password')
    
    if not current_password or not new_password:
        return jsonify({"error": "Current and new password required"}), 400
    
    if not bcrypt.check_password_hash(user.password_hash, current_password):
        return jsonify({"error": "Current password is incorrect"}), 401
    
    if len(new_password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400
    
    user.password_hash = bcrypt.generate_password_hash(new_password).decode('utf-8')
    db.session.commit()
    
    return jsonify({"message": "Password changed successfully"}), 200

@user_bp.route('/change-email', methods=['PUT'], strict_slashes=False)
@jwt_required()
def change_email():
    """Change user email"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    data = request.get_json()
    new_email = data.get('new_email')
    password = data.get('password')
    
    if not new_email or not password:
        return jsonify({"error": "New email and password required"}), 400
    
    if not bcrypt.check_password_hash(user.password_hash, password):
        return jsonify({"error": "Password is incorrect"}), 401
    
    email_regex = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(email_regex, new_email):
        return jsonify({"error": "Invalid email format"}), 400
    
    existing_user = User.query.filter_by(email=new_email).first()
    if existing_user and existing_user.id != user.id:
        return jsonify({"error": "Email already in use"}), 400
    
    user.email = new_email
    db.session.commit()
    
    return jsonify({
        "message": "Email changed successfully",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }), 200

@user_bp.route('/profile', methods=['GET'], strict_slashes=False)
@jwt_required()
def get_profile():
    """Get user profile"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    return jsonify({
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "role": user.role,
        "created_at": user.created_at.isoformat()
    }), 200

@user_bp.route('/profile', methods=['PUT'], strict_slashes=False)
@jwt_required()
def update_profile():
    """Update user profile (name and phone)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    data = request.get_json()
    
    if 'name' in data and data['name'].strip():
        user.name = data['name'].strip()
    
    if 'phone' in data:
        user.phone = data['phone'].strip() if data['phone'] else None
    
    db.session.commit()
    
    return jsonify({
        "message": "Profile updated successfully",
        "user": user.to_dict()
    }), 200

@user_bp.route('/admin/all', methods=['GET'], strict_slashes=False)
@jwt_required()
def get_all_users():
    """Get all users (admin only)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.get(user_id)
    
    if not user or user.role not in ['Owner', 'Staff']:
        return jsonify({"error": "Unauthorized"}), 403
    
    users = User.query.all()
    return jsonify([u.to_dict() for u in users]), 200