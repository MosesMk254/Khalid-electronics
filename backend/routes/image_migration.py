"""
Image Migration Route - Web-based image optimization
For cPanel hosting without terminal access

Access via browser: https://yourdomain.com/api/admin/migrate-images
"""

from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import User
from utils.image_optimizer import optimize_image, create_thumbnail
import os
import shutil
from pathlib import Path
from datetime import datetime

image_migration_bp = Blueprint('image_migration', __name__)

# Configuration
UPLOAD_FOLDER = os.path.join('static', 'uploads')
BACKUP_FOLDER = os.path.join('static', 'uploads_backup')
THUMBNAIL_FOLDER = os.path.join(UPLOAD_FOLDER, 'thumbnails')

# Optimization settings
MAX_WIDTH = 800
MAX_HEIGHT = 800
QUALITY = 85
THUMB_SIZE = (300, 300)
THUMB_QUALITY = 80

# Supported formats
SUPPORTED_FORMATS = {'.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'}


def get_file_size(filepath):
    """Get file size in bytes"""
    try:
        return os.path.getsize(filepath)
    except:
        return 0


def format_size(bytes_size):
    """Format bytes to human readable size"""
    for unit in ['B', 'KB', 'MB', 'GB']:
        if bytes_size < 1024.0:
            return f"{bytes_size:.2f} {unit}"
        bytes_size /= 1024.0
    return f"{bytes_size:.2f} TB"


def find_all_images(directory):
    """Find all image files in directory and subdirectories"""
    images = []
    
    if not os.path.exists(directory):
        return images
    
    for root, dirs, files in os.walk(directory):
        # Skip backup and thumbnail folders
        if 'backup' in root.lower() or 'thumbnail' in root.lower():
            continue
            
        for file in files:
            ext = os.path.splitext(file)[1].lower()
            if ext in SUPPORTED_FORMATS:
                images.append(os.path.join(root, file))
    
    return images


def backup_image(image_path, backup_folder):
    """Backup original image"""
    try:
        # Create backup path maintaining directory structure
        rel_path = os.path.relpath(image_path, UPLOAD_FOLDER)
        backup_path = os.path.join(backup_folder, rel_path)
        
        # Create backup directory if needed
        os.makedirs(os.path.dirname(backup_path), exist_ok=True)
        
        # Copy original to backup
        shutil.copy2(image_path, backup_path)
        return True
        
    except Exception as e:
        return False


@image_migration_bp.route('/admin/migrate-images/scan', methods=['GET'], strict_slashes=False)
@jwt_required()
def scan_images():
    """Scan for images that need optimization (admin only)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.filter_by(id=user_id).first()
    
    if not user or user.role != 'Owner':
        return jsonify({"error": "Unauthorized. Owner access required."}), 403
    
    try:
        # Find all images
        upload_path = os.path.join(current_app.root_path, UPLOAD_FOLDER)
        images = find_all_images(upload_path)
        
        # Calculate total size
        total_size = sum(get_file_size(img) for img in images)
        
        return jsonify({
            "success": True,
            "total_images": len(images),
            "total_size": format_size(total_size),
            "total_size_bytes": total_size,
            "images": [os.path.basename(img) for img in images[:10]],  # Show first 10
            "message": f"Found {len(images)} images totaling {format_size(total_size)}"
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Scan failed: {str(e)}"}), 500


@image_migration_bp.route('/admin/migrate-images/optimize', methods=['POST'], strict_slashes=False)
@jwt_required()
def optimize_images():
    """Optimize all existing images (admin only)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.filter_by(id=user_id).first()
    
    if not user or user.role != 'Owner':
        return jsonify({"error": "Unauthorized. Owner access required."}), 403
    
    try:
        upload_path = os.path.join(current_app.root_path, UPLOAD_FOLDER)
        backup_path = os.path.join(current_app.root_path, BACKUP_FOLDER)
        thumb_path = os.path.join(current_app.root_path, THUMBNAIL_FOLDER)
        
        # Create folders
        os.makedirs(backup_path, exist_ok=True)
        os.makedirs(thumb_path, exist_ok=True)
        
        # Find all images
        images = find_all_images(upload_path)
        
        if len(images) == 0:
            return jsonify({
                "success": True,
                "message": "No images found to optimize",
                "stats": {
                    "total_found": 0,
                    "optimized": 0,
                    "errors": 0,
                    "space_saved": "0 B"
                }
            }), 200
        
        # Statistics
        stats = {
            'total_found': len(images),
            'optimized': 0,
            'errors': 0,
            'space_saved': 0,
            'details': []
        }
        
        # Process each image
        for image_path in images:
            filename = os.path.basename(image_path)
            
            try:
                # Get original size
                original_size = get_file_size(image_path)
                
                # Backup original
                if not backup_image(image_path, backup_path):
                    stats['errors'] += 1
                    stats['details'].append({
                        'file': filename,
                        'status': 'error',
                        'message': 'Backup failed'
                    })
                    continue
                
                # Optimize image using the utility function
                # NOTE: preserve_format=True to keep transparency for PNG files
                with open(image_path, 'rb') as img_file:
                    optimized_data, img_format = optimize_image(img_file, max_width=MAX_WIDTH, max_height=MAX_HEIGHT, quality=QUALITY, preserve_format=True)
                
                if not optimized_data:
                    stats['errors'] += 1
                    stats['details'].append({
                        'file': filename,
                        'status': 'error',
                        'message': 'Optimization failed'
                    })
                    continue
                
                # Get original dimensions for reporting
                from PIL import Image
                from io import BytesIO
                img_temp = Image.open(image_path)
                original_dims = img_temp.size
                
                # Determine new extension based on format
                base_name = os.path.splitext(filename)[0]
                original_ext = os.path.splitext(filename)[1]
                new_ext = '.png' if img_format == 'PNG' else '.jpg'
                new_filename = f"{base_name}{new_ext}"
                new_image_path = os.path.join(os.path.dirname(image_path), new_filename)
                
                # Save optimized image with correct extension
                with open(new_image_path, 'wb') as f:
                    f.write(optimized_data.getvalue())
                
                # Delete old file if extension changed
                extension_changed = False
                if new_image_path != image_path and os.path.exists(image_path):
                    os.remove(image_path)
                    extension_changed = True
                    image_path = new_image_path
                    filename = new_filename
                
                # Get new dimensions
                img_new = Image.open(image_path)
                new_dims = img_new.size
                
                new_size = get_file_size(image_path)
                saved = original_size - new_size
                stats['space_saved'] += saved
                
                # Create thumbnail using utility function
                with open(image_path, 'rb') as img_file:
                    thumb_data, thumb_format = create_thumbnail(img_file, size=THUMB_SIZE, quality=THUMB_QUALITY)
                
                if thumb_data:
                    # Keep same filename structure for thumbnails
                    thumb_filename = f"thumb_{filename}"
                    thumb_file_path = os.path.join(thumb_path, thumb_filename)
                    
                    with open(thumb_file_path, 'wb') as f:
                        f.write(thumb_data.getvalue())
                
                stats['optimized'] += 1
                detail = {
                    'file': filename,
                    'status': 'success',
                    'original_size': format_size(original_size),
                    'new_size': format_size(new_size),
                    'saved': format_size(saved),
                    'dimensions': f"{original_dims} → {new_dims}",
                    'format': img_format
                }
                if extension_changed:
                    detail['extension_changed'] = f"{original_ext} → {new_ext}"
                stats['details'].append(detail)
                
            except Exception as e:
                stats['errors'] += 1
                stats['details'].append({
                    'file': filename,
                    'status': 'error',
                    'message': str(e)
                })
        
        return jsonify({
            "success": True,
            "message": f"Optimized {stats['optimized']} images successfully",
            "stats": {
                "total_found": stats['total_found'],
                "optimized": stats['optimized'],
                "errors": stats['errors'],
                "space_saved": format_size(stats['space_saved']),
                "space_saved_bytes": stats['space_saved']
            },
            "details": stats['details'][:20]  # Return first 20 details
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Optimization failed: {str(e)}"}), 500


@image_migration_bp.route('/admin/migrate-images/restore', methods=['POST'], strict_slashes=False)
@jwt_required()
def restore_from_backup():
    """Restore original images from backup (before re-optimizing)"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.filter_by(id=user_id).first()
    
    if not user or user.role != 'Owner':
        return jsonify({"error": "Unauthorized. Owner access required."}), 403
    
    try:
        upload_path = os.path.join(current_app.root_path, UPLOAD_FOLDER)
        backup_path = os.path.join(current_app.root_path, BACKUP_FOLDER)
        
        # Check if backup exists
        if not os.path.exists(backup_path):
            return jsonify({
                "error": "No backup folder found",
                "backup_path": backup_path,
                "exists": False
            }), 404
        
        # Find all files in backup (including subdirectories)
        backup_files = []
        for root, dirs, files in os.walk(backup_path):
            for file in files:
                file_path = os.path.join(root, file)
                ext = os.path.splitext(file)[1].lower()
                if ext in SUPPORTED_FORMATS:
                    backup_files.append(file_path)
        
        if len(backup_files) == 0:
            # List what's in backup for debugging
            backup_contents = []
            try:
                for item in os.listdir(backup_path):
                    item_path = os.path.join(backup_path, item)
                    if os.path.isdir(item_path):
                        backup_contents.append(f"DIR: {item}")
                    else:
                        backup_contents.append(f"FILE: {item}")
            except:
                backup_contents = ["Could not list contents"]
            
            return jsonify({
                "error": "No images found in backup folder",
                "backup_path": backup_path,
                "backup_exists": True,
                "backup_contents": backup_contents[:20]
            }), 404
        
        stats = {
            'total_found': len(backup_files),
            'restored': 0,
            'errors': 0,
            'details': []
        }
        
        # Restore each file
        for backup_file_path in backup_files:
            try:
                # Get relative path from backup folder
                rel_path = os.path.relpath(backup_file_path, backup_path)
                
                # Determine destination in uploads folder
                dest_path = os.path.join(upload_path, rel_path)
                
                # Create destination directory if needed
                dest_dir = os.path.dirname(dest_path)
                if dest_dir:
                    os.makedirs(dest_dir, exist_ok=True)
                
                # Copy backup to uploads (overwrite existing)
                shutil.copy2(backup_file_path, dest_path)
                
                stats['restored'] += 1
                stats['details'].append({
                    'file': os.path.basename(backup_file_path),
                    'status': 'restored'
                })
                
            except Exception as e:
                stats['errors'] += 1
                stats['details'].append({
                    'file': os.path.basename(backup_file_path),
                    'status': 'error',
                    'message': str(e)
                })
        
        return jsonify({
            "success": True,
            "message": f"Restored {stats['restored']} images from backup",
            "stats": stats,
            "sample_files": stats['details'][:10]
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Restore failed: {str(e)}"}), 500


@image_migration_bp.route('/admin/migrate-images/status', methods=['GET'], strict_slashes=False)
@jwt_required()
def migration_status():
    """Check migration status"""
    current_user = get_jwt_identity()
    user_id = current_user['id'] if isinstance(current_user, dict) else current_user
    user = User.query.filter_by(id=user_id).first()
    
    if not user or user.role != 'Owner':
        return jsonify({"error": "Unauthorized"}), 403
    
    try:
        upload_path = os.path.join(current_app.root_path, UPLOAD_FOLDER)
        backup_path = os.path.join(current_app.root_path, BACKUP_FOLDER)
        thumb_path = os.path.join(current_app.root_path, THUMBNAIL_FOLDER)
        
        has_backup = os.path.exists(backup_path)
        has_thumbnails = os.path.exists(thumb_path)
        
        backup_count = 0
        if has_backup:
            backup_count = len(find_all_images(backup_path))
        
        thumb_count = 0
        if has_thumbnails:
            thumb_count = len([f for f in os.listdir(thumb_path) if f.startswith('thumb_')])
        
        return jsonify({
            "success": True,
            "backup_exists": has_backup,
            "backup_count": backup_count,
            "thumbnails_exist": has_thumbnails,
            "thumbnail_count": thumb_count,
            "backup_path": BACKUP_FOLDER,
            "thumbnail_path": THUMBNAIL_FOLDER
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500
