from flask import Blueprint, request, jsonify
from extensions import db, bcrypt  # Import bcrypt from extensions
from models.user import User
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import re
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests

auth_bp = Blueprint('auth', __name__)

GOOGLE_CLIENT_ID = "733792858777-k1rtdj04n541ckvgvqfblvgmml5uoamn.apps.googleusercontent.com"

def is_valid_email(email):
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(email_pattern, email) is not None

def is_strong_password(password):
    if len(password) < 8:
        return False
    if not re.search(r'[A-Z]', password):
        return False
    if not re.search(r'[a-z]', password):
        return False
    if not re.search(r'\d', password):
        return False
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        return False
    return True

# URL will be: https://stagingapp.khalidelectronics.co.ke/api/auth/login
@auth_bp.route('/login', methods=['POST'], strict_slashes=False)
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    user = User.query.filter_by(email=email).first()
    
    if user and bcrypt.check_password_hash(user.password_hash, password):
        access_token = create_access_token(identity={'id': user.id, 'role': user.role})
        return jsonify(access_token=access_token, user=user.to_dict()), 200
        
    return jsonify({"error": "Invalid email or password"}), 401

# URL will be: https://stagingapp.khalidelectronics.co.ke/api/auth/register
@auth_bp.route('/register', methods=['POST'], strict_slashes=False)
def register():
    data = request.get_json()
    email = data.get('email', '')
    password = data.get('password', '')
    
    if not is_valid_email(email):
        return jsonify({"error": "Invalid email format"}), 400
        
    if not is_strong_password(password):
        return jsonify({
            "error": "Password must be at least 8 characters long, include an uppercase letter, a lowercase letter, a number, and a special character."
        }), 400
        
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "User with this email already exists"}), 400
        
    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    new_user = User(
        name=data.get('name'),
        email=email,
        phone=data.get('phone'),
        password_hash=hashed_password,
        role=data.get('role', 'Customer') 
    )
    
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({"message": "User registered successfully!", "user": new_user.to_dict()}), 201

# URL will be: https://stagingapp.khalidelectronics.co.ke/api/auth/google
@auth_bp.route('/google', methods=['POST'], strict_slashes=False)
def google_auth():
    data = request.get_json()
    token = data.get('token')
    
    if not token:
        return jsonify({"error": "No token provided"}), 400
    
    try:
        idinfo = id_token.verify_oauth2_token(
            token, 
            google_requests.Request(), 
            GOOGLE_CLIENT_ID
        )
        
        google_id = idinfo['sub']
        email = idinfo['email']
        name = idinfo.get('name', email.split('@')[0])
        
        user = User.query.filter_by(email=email).first()
        
        if not user:
            user = User(
                name=name,
                email=email,
                google_id=google_id,
                oauth_provider='google',
                role='Customer'
            )
            db.session.add(user)
            db.session.commit()
        elif not user.google_id:
            user.google_id = google_id
            user.oauth_provider = 'google'
            db.session.commit()
        
        access_token = create_access_token(identity={'id': user.id, 'role': user.role})
        
        return jsonify({
            "access_token": access_token,
            "user": user.to_dict(),
            "message": "Login successful"
        }), 200
        
    except ValueError:
        return jsonify({"error": "Invalid Google token"}), 401
    except Exception as e:
        return jsonify({"error": str(e)}), 500