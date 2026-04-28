from flask import Blueprint, request, jsonify
from extensions import db
from models.coupon import Coupon
from flask_jwt_extended import jwt_required
from datetime import datetime

coupon_bp = Blueprint('coupons', __name__)

@coupon_bp.route('/api/admin/coupons', methods=['POST'])
@jwt_required()
def create_coupon():
    """Admin route to generate new promo codes"""
    data = request.get_json()
    code = data.get('code', '').upper()
    
    if Coupon.query.filter_by(code=code).first():
        return jsonify({"error": "Coupon code already exists"}), 400
        
    exp_date_str = data.get('expiration_date')
    exp_date = datetime.fromisoformat(exp_date_str) if exp_date_str else None

    new_coupon = Coupon(
        code=code,
        discount_type=data.get('discount_type', 'percentage'),
        discount_value=data.get('discount_value'),
        min_purchase_amount=data.get('min_purchase_amount', 0),
        expiration_date=exp_date,
        usage_limit=data.get('usage_limit'),
        is_active=data.get('is_active', True)
    )
    
    db.session.add(new_coupon)
    db.session.commit()
    
    return jsonify({"message": "Coupon created successfully!", "coupon": new_coupon.to_dict()}), 201

@coupon_bp.route('/api/coupons/validate', methods=['POST'])
def validate_coupon():
    """Public route called during checkout to apply discounts"""
    data = request.get_json()
    code = data.get('code', '').upper()
    cart_total = data.get('cart_total', 0)
    
    coupon = Coupon.query.filter_by(code=code).first()
    
    if not coupon:
        return jsonify({"valid": False, "error": "Invalid coupon code"}), 404
        
    if not coupon.is_active:
        return jsonify({"valid": False, "error": "This coupon is no longer active"}), 400
        
    if coupon.expiration_date and coupon.expiration_date < datetime.utcnow():
        return jsonify({"valid": False, "error": "This coupon has expired"}), 400
        
    if coupon.usage_limit and coupon.times_used >= coupon.usage_limit:
        return jsonify({"valid": False, "error": "This coupon has reached its usage limit"}), 400
        
    if cart_total < float(coupon.min_purchase_amount):
        return jsonify({"valid": False, "error": f"Minimum purchase amount of KES {coupon.min_purchase_amount} required"}), 400
        
    discount_amount = 0
    if coupon.discount_type == 'percentage':
        discount_amount = (float(coupon.discount_value) / 100) * cart_total
    else:
        discount_amount = float(coupon.discount_value)
        
    discount_amount = min(discount_amount, cart_total)
    
    return jsonify({
        "valid": True,
        "code": coupon.code,
        "discount_type": coupon.discount_type,
        "discount_value": float(coupon.discount_value),
        "discount_amount": discount_amount,
        "new_total": cart_total - discount_amount
    }), 200