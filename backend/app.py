import os
from flask import Flask, jsonify, request, Response
from extensions import db, bcrypt,mail
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
from dotenv import load_dotenv

basedir = os.path.abspath(os.path.dirname(__file__))
load_dotenv(os.path.join(basedir, '.env'))

from routes.auth_routes import auth_bp
from routes.category_routes import category_bp
from routes.brand_routes import brand_bp
from routes.product_routes import product_bp
from routes.attribute_routes import attribute_bp
from routes.order_routes import order_bp
from routes.coupon_routes import coupon_bp
from routes.user_routes import user_bp
from routes.upload_routes import upload_bp 
from routes.address_routes import address_bp
from routes.blog_routes import blog_bp
from routes.comment_routes import comment_bp
from routes.review_routes import review_bp
from routes.newsletter_routes import newsletter_bp
from routes.hero_slide_routes import hero_slide_bp
from routes.promo_banner_routes import promo_banner_bp
from routes.sitemap_routes import sitemap_bp
from routes.image_migration import image_migration_bp
from routes.database_image_fix import database_fix_bp

jwt = JWTManager()

def create_app():
    app = Flask(__name__, static_folder='static', static_url_path='/static')
    
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY')
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY')
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = int(os.getenv('JWT_ACCESS_TOKEN_EXPIRES', 28800))
    app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {"pool_recycle": 280, "pool_pre_ping": True}
    
    app.config['MAIL_SERVER'] = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
    app.config['MAIL_PORT'] = int(os.getenv('MAIL_PORT', 587))
    app.config['MAIL_USE_TLS'] = os.getenv('MAIL_USE_TLS', 'True') == 'True'
    app.config['MAIL_USERNAME'] = os.getenv('MAIL_USERNAME')
    app.config['MAIL_PASSWORD'] = os.getenv('MAIL_PASSWORD')
    app.config['MAIL_DEFAULT_SENDER'] = os.getenv('MAIL_DEFAULT_SENDER', 'orders@khalidelectronics.co.ke')
    
    allowed_origins = [
        "http://localhost:5173",
        "https://khalidelectronics.co.ke",
        "http://khalidelectronics.co.ke"
    ]
    
    env_origins = os.getenv('CORS_ORIGINS')
    if env_origins:
        allowed_origins.extend([o.strip() for o in env_origins.split(',') if o.strip()])

    CORS(app, resources={
        r"/*": {
            "origins": allowed_origins,
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
            "supports_credentials": True,
            "expose_headers": ["Content-Type", "Authorization"]
        }
    })
    
    db.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)
    mail.init_app(app)
    Migrate(app, db)

    @app.before_request
    def handle_preflight():
        if request.method == "OPTIONS":
            res = Response()
            origin = request.headers.get('Origin')
            if origin in allowed_origins:
                res.headers['Access-Control-Allow-Origin'] = origin
            else:
                res.headers['Access-Control-Allow-Origin'] = allowed_origins[0]
            
            res.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
            res.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, Accept'
            res.headers['Access-Control-Allow-Credentials'] = 'true'
            return res
    
    blueprints = [
        (auth_bp, '/auth'),
        (category_bp, '/categories'),
        (brand_bp, '/brands'),
        (product_bp, '/products'),
        (attribute_bp, '/attributes'),
        (order_bp, '/orders'),
        (coupon_bp, '/coupons'),
        (user_bp, '/user'),
        (upload_bp, '/upload'),
        (address_bp, '/addresses'),
        (blog_bp, '/blogs'),
        (comment_bp, '/comments'),
        (review_bp, '/reviews'),
        (newsletter_bp, '/newsletter'),
        (hero_slide_bp, '/hero-slides'),
        (promo_banner_bp, '/promo-banners'),
        (image_migration_bp, ''),  
        (database_fix_bp, '/api'),
        (sitemap_bp, '')
    ]
    
    for bp, prefix in blueprints:
        app.register_blueprint(bp, url_prefix=prefix)
    
    @app.route('/health')
    def health_check():
        return jsonify({"status": "healthy", "database": "connected"}), 200

    @app.route('/api/health')
    def api_health():
        return jsonify({"status": "healthy", "scope": "api_subpath"}), 200
    
    return app

application = create_app()

if __name__ == '__main__':
    application.run(debug=True)