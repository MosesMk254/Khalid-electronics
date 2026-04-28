from flask import Blueprint, Response
from models.product import Product
from models.category import Category
from models.blog import Blog
from datetime import datetime

sitemap_bp = Blueprint('sitemap', __name__)

@sitemap_bp.route('/sitemap.xml', methods=['GET'])
def generate_sitemap():
    """
    Dynamically generate sitemap.xml from database
    This ensures Google always gets the latest product URLs
    """
    try:
        # Query ALL products, categories, and blogs for dynamic sitemap
        products = Product.query.all()
        categories = Category.query.all()
        blogs = Blog.query.all()
        
        # Start XML
        xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
        xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        
        # Add homepage
        xml += '  <url>\n'
        xml += '    <loc>https://khalidelectronics.co.ke/</loc>\n'
        xml += '    <changefreq>daily</changefreq>\n'
        xml += '    <priority>1.0</priority>\n'
        xml += '  </url>\n'
        
        # Add main pages
        main_pages = [
            ('shop', '0.9'),
            ('about', '0.5'),
            ('contact', '0.6'),
            ('blog', '0.7'),
            ('cart', '0.3'),
            ('track-order', '0.4'),
        ]
        
        for page, priority in main_pages:
            xml += '  <url>\n'
            xml += f'    <loc>https://khalidelectronics.co.ke/{page}</loc>\n'
            xml += '    <changefreq>weekly</changefreq>\n'
            xml += f'    <priority>{priority}</priority>\n'
            xml += '  </url>\n'
        
        # Add all categories
        for category in categories:
            # Handle both slug and name attributes
            category_slug = getattr(category, 'slug', None) or getattr(category, 'name', 'category').lower().replace(' ', '-')
            xml += '  <url>\n'
            xml += f'    <loc>https://khalidelectronics.co.ke/category/{category_slug}</loc>\n'
            
            # Try to get updated_at, fall back to created_at, or skip if neither exists
            if hasattr(category, 'updated_at') and category.updated_at:
                xml += f'    <lastmod>{category.updated_at.strftime("%Y-%m-%d")}</lastmod>\n'
            elif hasattr(category, 'created_at') and category.created_at:
                xml += f'    <lastmod>{category.created_at.strftime("%Y-%m-%d")}</lastmod>\n'
            
            xml += '    <changefreq>weekly</changefreq>\n'
            xml += '    <priority>0.8</priority>\n'
            xml += '  </url>\n'
        
        # Add all products
        for product in products:
            # Handle both slug and name attributes
            product_slug = getattr(product, 'slug', None) or getattr(product, 'name', 'product').lower().replace(' ', '-')
            
            xml += '  <url>\n'
            xml += f'    <loc>https://khalidelectronics.co.ke/product/{product_slug}</loc>\n'
            
            # Try to get updated_at, fall back to created_at, or skip if neither exists
            if hasattr(product, 'updated_at') and product.updated_at:
                xml += f'    <lastmod>{product.updated_at.strftime("%Y-%m-%d")}</lastmod>\n'
            elif hasattr(product, 'created_at') and product.created_at:
                xml += f'    <lastmod>{product.created_at.strftime("%Y-%m-%d")}</lastmod>\n'
            
            xml += '    <changefreq>daily</changefreq>\n'
            xml += '    <priority>0.8</priority>\n'
            xml += '  </url>\n'
        
        # Add all blogs
        for blog in blogs:
            # Handle both slug and title attributes
            blog_slug = getattr(blog, 'slug', None) or getattr(blog, 'title', 'blog').lower().replace(' ', '-')
            
            xml += '  <url>\n'
            xml += f'    <loc>https://khalidelectronics.co.ke/blog/{blog_slug}</loc>\n'
            
            # Try to get updated_at, fall back to created_at
            if hasattr(blog, 'updated_at') and blog.updated_at:
                xml += f'    <lastmod>{blog.updated_at.strftime("%Y-%m-%d")}</lastmod>\n'
            elif hasattr(blog, 'created_at') and blog.created_at:
                xml += f'    <lastmod>{blog.created_at.strftime("%Y-%m-%d")}</lastmod>\n'
            
            xml += '    <changefreq>weekly</changefreq>\n'
            xml += '    <priority>0.7</priority>\n'
            xml += '  </url>\n'
        
        # Close XML
        xml += '</urlset>'
        
        # Return as XML with proper content type
        return Response(xml, mimetype='application/xml')
        
    except Exception as e:
        # Fallback error response with error details
        error_xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
        error_xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        error_xml += '  <url>\n'
        error_xml += '    <loc>https://khalidelectronics.co.ke/</loc>\n'
        error_xml += '  </url>\n'
        error_xml += f'  <!-- Error: {str(e)} -->\n'
        error_xml += '</urlset>'
        
        print(f"Sitemap generation error: {str(e)}")
        return Response(error_xml, mimetype='application/xml')


# OPTIONAL: Debug endpoint to check what's in the database
@sitemap_bp.route('/sitemap-debug', methods=['GET'])
def debug_sitemap():
    """
    Debug endpoint to see what products and categories exist
    Visit: /api/sitemap-debug
    """
    try:
        products = Product.query.all()
        categories = Category.query.all()
        blogs = Blog.query.all()
        
        debug_info = {
            'product_count': len(products),
            'category_count': len(categories),
            'blog_count': len(blogs),
            'sample_products': [
                {
                    'id': p.id,
                    'name': getattr(p, 'name', 'N/A'),
                    'slug': getattr(p, 'slug', 'N/A'),
                    'has_status': hasattr(p, 'status'),
                    'status': getattr(p, 'status', 'N/A') if hasattr(p, 'status') else 'No status field'
                }
                for p in products[:5]  # First 5 products
            ],
            'sample_categories': [
                {
                    'id': c.id,
                    'name': getattr(c, 'name', 'N/A'),
                    'slug': getattr(c, 'slug', 'N/A')
                }
                for c in categories[:5]  # First 5 categories
            ],
            'sample_blogs': [
                {
                    'id': b.id,
                    'title': getattr(b, 'title', 'N/A'),
                    'slug': getattr(b, 'slug', 'N/A')
                }
                for b in blogs[:5]  # First 5 blogs
            ]
        }
        
        from flask import jsonify
        return jsonify(debug_info)
        
    except Exception as e:
        from flask import jsonify
        return jsonify({'error': str(e)}), 500