from flask import Blueprint, request, jsonify
from extensions import db
from models.review import Review
from models.product import Product

# Prefix '/api/reviews' handled by app.py + cPanel
review_bp = Blueprint('reviews', __name__)

# URL: /api/reviews/product/<id> (GET)
@review_bp.route('/product/<int:product_id>', methods=['GET'], strict_slashes=False)
def get_product_reviews(product_id):
    """Get all reviews for a product"""
    try:
        reviews = Review.query.filter_by(
            product_id=product_id
        ).order_by(Review.created_at.desc()).all()
        return jsonify([review.to_dict() for review in reviews]), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# URL: /api/reviews/product/<id> (POST)
@review_bp.route('/product/<int:product_id>', methods=['POST'], strict_slashes=False)
def create_review(product_id):
    """Create a new review for a product"""
    try:
        product = Product.query.get(product_id)
        if not product:
            return jsonify({"error": "Product not found"}), 404
        
        data = request.get_json()
        
        if not data.get('customer_name'):
            return jsonify({"error": "Customer name is required"}), 400
        if not data.get('rating'):
            return jsonify({"error": "Rating is required"}), 400
        
        rating = int(data.get('rating'))
        if rating < 1 or rating > 5:
            return jsonify({"error": "Rating must be between 1 and 5"}), 400
        
        new_review = Review(
            product_id=product_id,
            customer_name=data.get('customer_name'),
            rating=rating,
            comment=data.get('comment', '')
        )
        
        db.session.add(new_review)
        db.session.commit()
        
        return jsonify(new_review.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# URL: /api/reviews/<id> (DELETE)
@review_bp.route('/<int:review_id>', methods=['DELETE'], strict_slashes=False)
def delete_review(review_id):
    """Delete a review"""
    try:
        review = Review.query.get_or_404(review_id)
        db.session.delete(review)
        db.session.commit()
        return jsonify({"message": "Review deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500