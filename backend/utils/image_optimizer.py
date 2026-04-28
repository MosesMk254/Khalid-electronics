"""
Image optimization utilities using Pillow
Optimizes uploaded images by resizing and compressing
"""

from PIL import Image
from io import BytesIO
import os


def optimize_image(image_file, max_width=800, max_height=800, quality=85, preserve_format=False):
    """
    Optimize uploaded image by resizing and compressing
    
    Args:
        image_file: File object or file path
        max_width: Maximum width in pixels (default: 800)
        max_height: Maximum height in pixels (default: 800)
        quality: JPEG quality 1-100 (default: 85)
        preserve_format: If True, keep PNG for transparent images (default: False for compatibility)
    
    Returns:
        Tuple of (BytesIO object with optimized image data, format string)
    """
    try:
        # Open the image
        img = Image.open(image_file)
        
        # Determine if image has transparency
        has_transparency = img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info)
        
        # Choose format based on transparency and preserve_format flag
        if has_transparency and preserve_format:
            # Keep PNG for transparent images (only for new uploads)
            if img.mode == 'P':
                img = img.convert('RGBA')
            elif img.mode == 'LA':
                img = img.convert('RGBA')
            
            # Resize image maintaining aspect ratio
            img.thumbnail((max_width, max_height), Image.Resampling.LANCZOS)
            
            # Save as PNG with optimization
            output = BytesIO()
            img.save(output, format='PNG', optimize=True)
            output.seek(0)
            
            return output, 'PNG'
        else:
            # Convert to RGB for JPEG (for compatibility with existing filenames)
            if img.mode in ('RGBA', 'P', 'LA'):
                rgb_img = Image.new('RGB', img.size, (255, 255, 255))
                if img.mode == 'P':
                    img = img.convert('RGBA')
                if img.mode in ('RGBA', 'LA'):
                    rgb_img.paste(img, mask=img.split()[-1])
                else:
                    rgb_img.paste(img)
                img = rgb_img
            
            # Resize image maintaining aspect ratio
            img.thumbnail((max_width, max_height), Image.Resampling.LANCZOS)
            
            # Save as JPEG with optimization
            output = BytesIO()
            img.save(output, format='JPEG', quality=quality, optimize=True)
            output.seek(0)
            
            return output, 'JPEG'
        
    except Exception as e:
        print(f"Error optimizing image: {e}")
        return None, None


def create_thumbnail(image_file, size=(300, 300), quality=80, preserve_format=False):
    """
    Create a thumbnail version of the image
    
    Args:
        image_file: File object or file path
        size: Tuple of (width, height) for thumbnail (default: 300x300)
        quality: JPEG quality 1-100 (default: 80)
        preserve_format: If True, keep PNG for transparent images (default: False for compatibility)
    
    Returns:
        Tuple of (BytesIO object with thumbnail data, format string)
    """
    try:
        img = Image.open(image_file)
        
        # Determine if image has transparency
        has_transparency = img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info)
        
        # Choose format based on transparency and preserve_format flag
        if has_transparency and preserve_format:
            # Keep PNG for transparent images
            if img.mode == 'P':
                img = img.convert('RGBA')
            elif img.mode == 'LA':
                img = img.convert('RGBA')
            
            # Create thumbnail
            img.thumbnail(size, Image.Resampling.LANCZOS)
            
            # Save as PNG
            output = BytesIO()
            img.save(output, format='PNG', optimize=True)
            output.seek(0)
            
            return output, 'PNG'
        else:
            # Convert to RGB for JPEG
            if img.mode in ('RGBA', 'P', 'LA'):
                rgb_img = Image.new('RGB', img.size, (255, 255, 255))
                if img.mode == 'P':
                    img = img.convert('RGBA')
                if img.mode in ('RGBA', 'LA'):
                    rgb_img.paste(img, mask=img.split()[-1])
                else:
                    rgb_img.paste(img)
                img = rgb_img
            
            # Create thumbnail
            img.thumbnail(size, Image.Resampling.LANCZOS)
            
            # Save as JPEG
            output = BytesIO()
            img.save(output, format='JPEG', quality=quality, optimize=True)
            output.seek(0)
            
            return output, 'JPEG'
        
    except Exception as e:
        print(f"Error creating thumbnail: {e}")
        return None, None


def get_image_dimensions(image_file):
    """
    Get dimensions of an image
    
    Args:
        image_file: File object or file path
    
    Returns:
        Tuple of (width, height) or None if error
    """
    try:
        img = Image.open(image_file)
        return img.size
    except Exception as e:
        print(f"Error getting image dimensions: {e}")
        return None
