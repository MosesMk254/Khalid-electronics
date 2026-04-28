from flask import Blueprint, request, jsonify, current_app, url_for
from werkzeug.utils import secure_filename
from flask_jwt_extended import jwt_required
from utils.image_optimizer import optimize_image, create_thumbnail
import os
import uuid
from datetime import datetime

upload_bp = Blueprint('upload', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@upload_bp.route('/', methods=['POST'], strict_slashes=False)
@jwt_required()
def upload_file():
    """General file upload with optimization"""
    if 'file' not in request.files:
        return jsonify({"error": "No file provided"}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({"error": "No file selected"}), 400
    
    if not allowed_file(file.filename):
        return jsonify({"error": "Invalid file type"}), 400
    
    try:
        # Create upload folders
        upload_folder = os.path.join(current_app.root_path, 'static', 'uploads')
        thumb_folder = os.path.join(upload_folder, 'thumbnails')
        os.makedirs(upload_folder, exist_ok=True)
        os.makedirs(thumb_folder, exist_ok=True)
        
        # Generate unique base filename
        base_filename = f"{uuid.uuid4().hex}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
        # Optimize image (800x800, 85% quality, preserve transparency)
        optimized, img_format = optimize_image(file, max_width=800, max_height=800, quality=85, preserve_format=True)
        
        if not optimized:
            return jsonify({"error": "Failed to optimize image"}), 500
        
        # Use correct extension based on format
        ext = '.png' if img_format == 'PNG' else '.jpg'
        unique_filename = f"{base_filename}{ext}"
        
        # Save optimized image
        filepath = os.path.join(upload_folder, unique_filename)
        with open(filepath, 'wb') as f:
            f.write(optimized.read())
        
        # Create thumbnail (300x300, 80% quality, preserve transparency)
        file.seek(0)  # Reset file pointer
        thumbnail, thumb_format = create_thumbnail(file, size=(300, 300), quality=80, preserve_format=True)
        
        if thumbnail:
            thumb_ext = '.png' if thumb_format == 'PNG' else '.jpg'
            thumb_filename = f"thumb_{base_filename}{thumb_ext}"
            thumb_path = os.path.join(thumb_folder, thumb_filename)
            with open(thumb_path, 'wb') as f:
                f.write(thumbnail.read())
        
        # Generate URLs
        image_url = url_for('static', filename=f'uploads/{unique_filename}')
        thumb_url = url_for('static', filename=f'uploads/thumbnails/thumb_{unique_filename}') if thumbnail else image_url
        
        return jsonify({
            "success": True,
            "url": image_url,
            "thumbnail_url": thumb_url,
            "filename": unique_filename
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Upload failed: {str(e)}"}), 500

@upload_bp.route('/image', methods=['POST'])
@jwt_required()
def upload_image():
    """
    Upload product image with optimization.
    Maps to: POST /upload/image
    """
    if 'image' not in request.files:
        return jsonify({"error": "No image file provided"}), 400
    
    file = request.files['image']
    
    if file.filename == '':
        return jsonify({"error": "No file selected"}), 400
    
    if not allowed_file(file.filename):
        return jsonify({"error": "Invalid file type. Allowed: png, jpg, jpeg, gif, webp"}), 400
    
    try:
        # Create upload folders
        upload_folder = os.path.join(current_app.root_path, 'static', 'uploads', 'products')
        thumb_folder = os.path.join(upload_folder, 'thumbnails')
        os.makedirs(upload_folder, exist_ok=True)
        os.makedirs(thumb_folder, exist_ok=True)
        
        # Generate unique base filename
        base_filename = f"{uuid.uuid4().hex}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
        # Optimize image (800x800, 85% quality, preserve transparency)
        optimized, img_format = optimize_image(file, max_width=800, max_height=800, quality=85, preserve_format=True)
        
        if not optimized:
            return jsonify({"error": "Failed to optimize image"}), 500
        
        # Use correct extension based on format
        ext = '.png' if img_format == 'PNG' else '.jpg'
        unique_filename = f"{base_filename}{ext}"
        
        # Save optimized image
        filepath = os.path.join(upload_folder, unique_filename)
        with open(filepath, 'wb') as f:
            f.write(optimized.read())
        
        # Create thumbnail (300x300, 80% quality, preserve transparency)
        file.seek(0)
        thumbnail, thumb_format = create_thumbnail(file, size=(300, 300), quality=80, preserve_format=True)
        
        if thumbnail:
            thumb_ext = '.png' if thumb_format == 'PNG' else '.jpg'
            thumb_filename = f"thumb_{base_filename}{thumb_ext}"
            thumb_path = os.path.join(thumb_folder, thumb_filename)
            with open(thumb_path, 'wb') as f:
                f.write(thumbnail.read())
        
        # Generate URLs
        image_url = f"/static/uploads/products/{unique_filename}"
        thumb_url = f"/static/uploads/products/thumbnails/thumb_{unique_filename}" if thumbnail else image_url
        
        return jsonify({
            "success": True,
            "image_url": image_url,
            "thumbnail_url": thumb_url,
            "filename": unique_filename
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Upload failed: {str(e)}"}), 500

@upload_bp.route('/multiple', methods=['POST'])
@jwt_required()
def upload_multiple_images():
    """
    Upload multiple product images with optimization.
    Maps to: POST /upload/multiple
    """
    if 'images' not in request.files:
        return jsonify({"error": "No images provided"}), 400
    
    files = request.files.getlist('images')
    
    if not files or len(files) == 0:
        return jsonify({"error": "No files selected"}), 400
    
    uploaded_images = []
    errors = []
    
    try:
        # Create upload folders
        upload_folder = os.path.join(current_app.root_path, 'static', 'uploads', 'products')
        thumb_folder = os.path.join(upload_folder, 'thumbnails')
        os.makedirs(upload_folder, exist_ok=True)
        os.makedirs(thumb_folder, exist_ok=True)
        
        for file in files:
            if file.filename == '':
                continue
                
            if not allowed_file(file.filename):
                errors.append(f"{file.filename}: Invalid file type")
                continue
            
            try:
                # Generate unique base filename
                base_filename = f"{uuid.uuid4().hex}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
                
                # Optimize image (800x800, 85% quality, preserve transparency)
                optimized, img_format = optimize_image(file, max_width=800, max_height=800, quality=85, preserve_format=True)
                
                if not optimized:
                    errors.append(f"{file.filename}: Failed to optimize")
                    continue
                
                # Use correct extension based on format
                ext = '.png' if img_format == 'PNG' else '.jpg'
                unique_filename = f"{base_filename}{ext}"
                
                # Save optimized image
                filepath = os.path.join(upload_folder, unique_filename)
                with open(filepath, 'wb') as f:
                    f.write(optimized.read())
                
                # Create thumbnail (300x300, 80% quality, preserve transparency)
                file.seek(0)
                thumbnail, thumb_format = create_thumbnail(file, size=(300, 300), quality=80, preserve_format=True)
                
                if thumbnail:
                    thumb_ext = '.png' if thumb_format == 'PNG' else '.jpg'
                    thumb_filename = f"thumb_{base_filename}{thumb_ext}"
                    thumb_path = os.path.join(thumb_folder, thumb_filename)
                    with open(thumb_path, 'wb') as f:
                        f.write(thumbnail.read())
                
                # Generate URLs
                image_url = f"/static/uploads/products/{unique_filename}"
                thumb_url = f"/static/uploads/products/thumbnails/thumb_{unique_filename}" if thumbnail else image_url
                
                uploaded_images.append({
                    "image_url": image_url,
                    "thumbnail_url": thumb_url,
                    "filename": unique_filename
                })
                
            except Exception as e:
                errors.append(f"{file.filename}: {str(e)}")
        
        return jsonify({
            "success": True,
            "images": uploaded_images,
            "errors": errors if errors else None
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Upload failed: {str(e)}"}), 500
