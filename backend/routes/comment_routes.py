from flask import Blueprint, request, jsonify
from extensions import db
from models.comment import Comment
from models.blog import Blog

# Prefix '/api/comments' handled by app.py + cPanel
comment_bp = Blueprint('comments', __name__)

# URL: /api/comments/blog/<id> (GET)
@comment_bp.route('/blog/<int:blog_id>', methods=['GET'], strict_slashes=False)
def get_blog_comments(blog_id):
    """Get all approved comments for a blog post"""
    try:
        comments = Comment.query.filter_by(
            blog_id=blog_id, 
            is_approved=True
        ).order_by(Comment.created_at.desc()).all()
        return jsonify([comment.to_dict() for comment in comments]), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# URL: /api/comments/blog/<id> (POST)
@comment_bp.route('/blog/<int:blog_id>', methods=['POST'], strict_slashes=False)
def create_comment(blog_id):
    """Create a new comment on a blog post"""
    try:
        blog = Blog.query.get(blog_id)
        if not blog:
            return jsonify({"error": "Blog not found"}), 404
        
        data = request.get_json()
        
        if not data.get('author_name'):
            return jsonify({"error": "Author name is required"}), 400
        if not data.get('author_email'):
            return jsonify({"error": "Author email is required"}), 400
        if not data.get('content'):
            return jsonify({"error": "Comment content is required"}), 400
        
        new_comment = Comment(
            blog_id=blog_id,
            author_name=data.get('author_name'),
            author_email=data.get('author_email'),
            content=data.get('content'),
            is_approved=True  
        )
        
        db.session.add(new_comment)
        db.session.commit()
        
        return jsonify(new_comment.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# URL: /api/comments/<id> (DELETE)
@comment_bp.route('/<int:comment_id>', methods=['DELETE'], strict_slashes=False)
def delete_comment(comment_id):
    """Delete a comment"""
    try:
        comment = Comment.query.get_or_404(comment_id)
        db.session.delete(comment)
        db.session.commit()
        return jsonify({"message": "Comment deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500