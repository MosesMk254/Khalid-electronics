from flask import Blueprint, request, jsonify
from extensions import db
from models.blog import Blog
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime

# Prefix is handled by app.py (registered as '/blogs')
blog_bp = Blueprint('blogs', __name__)

@blog_bp.route('/', methods=['GET'], strict_slashes=False)
def get_blogs():
    """Get all published blogs"""
    status = request.args.get('status', 'published')
    
    if status == 'all':
        blogs = Blog.query.order_by(Blog.created_at.desc()).all()
    else:
        blogs = Blog.query.filter_by(status='published').order_by(Blog.published_at.desc()).all()
    
    return jsonify([blog.to_dict() for blog in blogs]), 200

@blog_bp.route('/admin', methods=['GET'], strict_slashes=False)
@jwt_required()
def get_admin_blogs():
    """Get all blogs for admin"""
    blogs = Blog.query.order_by(Blog.created_at.desc()).all()
    return jsonify([blog.to_dict() for blog in blogs]), 200

@blog_bp.route('/<slug>', methods=['GET'], strict_slashes=False)
def get_blog_by_slug(slug):
    """Get a single blog by slug"""
    blog = Blog.query.filter_by(slug=slug).first_or_404()
    return jsonify(blog.to_dict()), 200

@blog_bp.route('/admin', methods=['POST'], strict_slashes=False)
@jwt_required()
def create_blog():
    """Create a new blog post"""
    data = request.get_json()
    
    if not data.get('title') or not data.get('content'):
        return jsonify({"error": "Title and content are required"}), 400
    
    slug = data.get('slug')
    if not slug:
        slug = data['title'].lower().replace(' ', '-')
        slug = ''.join(c for c in slug if c.isalnum() or c == '-')
    
    if Blog.query.filter_by(slug=slug).first():
        return jsonify({"error": "A blog with this slug already exists"}), 400
    
    blog = Blog(
        title=data['title'],
        slug=slug,
        excerpt=data.get('excerpt', ''),
        content=data['content'],
        author=data.get('author', 'Admin'),
        featured_image=data.get('featured_image', ''),
        meta_title=data.get('meta_title', data['title']),
        meta_description=data.get('meta_description', data.get('excerpt', '')),
        status=data.get('status', 'draft')
    )
    
    if blog.status == 'published' and not blog.published_at:
        blog.published_at = datetime.utcnow()
    
    db.session.add(blog)
    db.session.commit()
    
    return jsonify(blog.to_dict()), 201

@blog_bp.route('/admin/<int:id>', methods=['PUT'], strict_slashes=False)
@jwt_required()
def update_blog(id):
    """Update a blog post"""
    blog = Blog.query.get_or_404(id)
    data = request.get_json()
    
    if 'title' in data:
        blog.title = data['title']
    
    if 'slug' in data and data['slug'] != blog.slug:
        if Blog.query.filter_by(slug=data['slug']).filter(Blog.id != id).first():
            return jsonify({"error": "A blog with this slug already exists"}), 400
        blog.slug = data['slug']
    
    if 'excerpt' in data:
        blog.excerpt = data['excerpt']
    
    if 'content' in data:
        blog.content = data['content']
    
    if 'author' in data:
        blog.author = data['author']
    
    if 'featured_image' in data:
        blog.featured_image = data['featured_image']
    
    if 'meta_title' in data:
        blog.meta_title = data['meta_title']
    
    if 'meta_description' in data:
        blog.meta_description = data['meta_description']
    
    if 'status' in data:
        old_status = blog.status
        blog.status = data['status']
        if blog.status == 'published' and old_status != 'published' and not blog.published_at:
            blog.published_at = datetime.utcnow()
    
    db.session.commit()
    return jsonify(blog.to_dict()), 200

@blog_bp.route('/admin/<int:id>', methods=['DELETE'], strict_slashes=False)
@jwt_required()
def delete_blog(id):
    """Delete a blog post"""
    blog = Blog.query.get_or_404(id)
    db.session.delete(blog)
    db.session.commit()
    return jsonify({"message": "Blog deleted successfully"}), 200