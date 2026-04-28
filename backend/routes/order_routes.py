from flask import Blueprint, request, jsonify
from extensions import db
from models.order import Order, OrderItem
from models.product import Product, ProductVariant
from flask_jwt_extended import jwt_required
import urllib.parse
from sqlalchemy import func
from datetime import datetime, timedelta
# from flask_mail import Message
# from extensions import mail
import pytz
import os

# Temporary: Email functionality disabled until Flask-Mail is configured
try:
    from flask_mail import Message
    from extensions import mail
    EMAIL_ENABLED = True
except ImportError:
    EMAIL_ENABLED = False
    print("WARNING: Flask-Mail not configured. Email notifications are disabled.")

order_bp = Blueprint('orders', __name__)

def calculate_delivery_estimate(order_city, order_time):
    """
    Calculate delivery estimate based on location and order time.
    
    Args:
        order_city: Customer's city (e.g., 'nairobi', 'eldoret')
        order_time: Order creation datetime (Kenya time)
    
    Returns:
        String with delivery estimate
    """
    kenya_tz = pytz.timezone('Africa/Nairobi')
    
    if order_time.tzinfo is None:
        order_time = kenya_tz.localize(order_time)
    
    city_lower = order_city.lower() if order_city else ''
    
    if 'nairobi' in city_lower:
        order_hour = order_time.hour
        
        if order_hour < 14:
            delivery_start = order_time + timedelta(hours=2)
            delivery_end = order_time + timedelta(hours=4)
            
            return f"Same day delivery: {delivery_start.strftime('%I:%M %p')} - {delivery_end.strftime('%I:%M %p')} today"
        else:
            next_day = order_time + timedelta(days=1)
            delivery_start = next_day.replace(hour=9, minute=0)
            delivery_end = next_day.replace(hour=17, minute=0)
            
            return f"Next day delivery: {delivery_start.strftime('%b %d, %Y')} between 9:00 AM - 5:00 PM"
    else:
        delivery_start = order_time + timedelta(days=1)
        delivery_end = order_time + timedelta(days=2)
        
        return f"Delivery: {delivery_start.strftime('%b %d, %Y')} - {delivery_end.strftime('%b %d, %Y')}"


def get_delivery_date_range(order_city, order_time):
    """
    Get delivery date range for display (e.g., "Fri, Apr 17 - Sat, Apr 18")
    
    Args:
        order_city: Customer's city
        order_time: Order creation datetime (Kenya time)
    
    Returns:
        String with date range
    """
    kenya_tz = pytz.timezone('Africa/Nairobi')
    
    if order_time.tzinfo is None:
        order_time = kenya_tz.localize(order_time)
    
    city_lower = order_city.lower() if order_city else ''
    
    if 'nairobi' in city_lower:
        order_hour = order_time.hour
        
        if order_hour < 14:
            return f"{order_time.strftime('%a, %b %d')} (Today, 2-4 hours)"
        else:
            next_day = order_time + timedelta(days=1)
            return f"{next_day.strftime('%a, %b %d')} (Tomorrow)"
    else:
        delivery_start = order_time + timedelta(days=1)
        delivery_end = order_time + timedelta(days=2)
        return f"{delivery_start.strftime('%a, %b %d')} - {delivery_end.strftime('%a, %b %d')}"

def send_order_confirmation_email(order):
    """Send order confirmation email to customer"""
    if not EMAIL_ENABLED:
        print(f"Email disabled - would have sent confirmation to {order.customer_email}")
        return
        
    if not order.customer_email:
        return
    
    try:
        subtotal = sum(float(item.price_at_purchase) * item.quantity for item in order.items)
        
        kenya_tz = pytz.timezone('Africa/Nairobi')
        order_time = order.created_at
        if order_time.tzinfo is None:
            order_time = kenya_tz.localize(order_time)
        
        delivery_estimate = calculate_delivery_estimate(order.customer_city, order_time)
        delivery_date_range = get_delivery_date_range(order.customer_city, order_time)
        
        items_html = ""
        for item in order.items:
            from models.product import Product
            product = Product.query.get(item.product_id)
            product_name = product.name if product else "Unknown Product"
            if item.variant_name:
                product_name = f"{product_name} ({item.variant_name})"
            
            item_total = float(item.price_at_purchase) * item.quantity
            items_html += f"""
            <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">{product_name}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">{item.quantity}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">KES {item_total:,.2f}</td>
            </tr>
            """
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #e52e2e; color: white; padding: 20px; text-align: center; }}
                .content {{ background-color: #f9f9f9; padding: 20px; }}
                .order-details {{ background-color: white; padding: 15px; margin: 15px 0; border-radius: 5px; }}
                table {{ width: 100%; border-collapse: collapse; }}
                .total-row {{ font-weight: bold; font-size: 1.1em; }}
                .button {{ background-color: #e52e2e; color: white; padding: 12px 30px; text-decoration: none; display: inline-block; margin: 15px 0; border-radius: 5px; }}
                .footer {{ text-align: center; padding: 20px; color: #666; font-size: 0.9em; }}
                .delivery-box {{ background-color: #e8f5e9; padding: 15px; border-left: 4px solid #4caf50; margin: 15px 0; border-radius: 5px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Order Confirmation</h1>
                </div>
                
                <div class="content">
                    <h2>Thank you for your order, {order.customer_name}!</h2>
                    <p>We've received your order and you will be contacted soon for confirmation so that order can be dispatched.</p>
                    
                    <div class="order-details">
                        <h3>Order #{order.tracking_id}</h3>
                        <p><strong>Order Date:</strong> {order_time.strftime('%B %d, %Y at %I:%M %p EAT')}</p>
                        
                        <div class="delivery-box">
                            <h4 style="margin-top: 0; color: #2e7d32;">📦 Estimated Delivery</h4>
                            <p style="margin: 5px 0; font-size: 1.1em;"><strong>{delivery_estimate}</strong></p>
                        </div>
                        
                        <h4>Delivery Information:</h4>
                        <p>
                            {order.customer_name}<br>
                            {order.customer_address}<br>
                            {order.customer_city}, {order.customer_country}<br>
                            Phone: {order.customer_contact}
                        </p>
                        
                        <h4>Order Items:</h4>
                        <table>
                            <thead>
                                <tr style="background-color: #f0f0f0;">
                                    <th style="padding: 10px; text-align: left;">Item</th>
                                    <th style="padding: 10px; text-align: center;">Qty</th>
                                    <th style="padding: 10px; text-align: right;">Price</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items_html}
                            </tbody>
                        </table>
                        
                        <table style="margin-top: 20px;">
                            <tr>
                                <td style="padding: 5px;">Subtotal:</td>
                                <td style="padding: 5px; text-align: right;">KES {subtotal:,.2f}</td>
                            </tr>
                            {"<tr><td style='padding: 5px;'>Discount:</td><td style='padding: 5px; text-align: right; color: green;'>-KES " + f"{float(order.discount_amount):,.2f}</td></tr>" if order.discount_amount and float(order.discount_amount) > 0 else ""}
                            <tr>
                                <td style="padding: 5px;">Shipping:</td>
                                <td style="padding: 5px; text-align: right;">KES {float(order.shipping_cost):,.2f}</td>
                            </tr>
                            <tr class="total-row">
                                <td style="padding: 10px; border-top: 2px solid #333;">Total:</td>
                                <td style="padding: 10px; text-align: right; border-top: 2px solid #333;">KES {float(order.total_amount):,.2f}</td>
                            </tr>
                        </table>
                    </div>
                    
                    <div style="text-align: center;">
                        <a href="https://khalidelectronics.co.ke/track-order?tracking_id={order.tracking_id}" class="button">
                            Track Your Order
                        </a>
                    </div>
                    
                    <p>You can track your order status anytime using your tracking ID: <strong>{order.tracking_id}</strong></p>
                </div>
                
                <div class="footer">
                    <p>Questions? Contact us:</p>
                    <p>Phone: +254 708 807 474<br>
                    Email: support@khalidelectronics.co.ke<br>
                    Website: khalidelectronics.co.ke</p>
                    
                    <p style="margin-top: 20px; font-size: 0.8em; color: #999;">
                        This is an automated email. Please do not reply directly to this message.
                    </p>
                </div>
            </div>
        </body>
        </html>
        """
        
        msg = Message(
            subject=f'Order Confirmation #{order.tracking_id} - Khalid Electronics',
            recipients=[order.customer_email],
            html=html_body
        )
        
        mail.send(msg)
        print(f"Confirmation email sent to {order.customer_email}")
        
    except Exception as e:
        print(f"Failed to send confirmation email: {str(e)}")
        

def send_admin_order_notification(order):
    if not EMAIL_ENABLED:
        print(f"Email disabled - would have sent admin notification for order {order.tracking_id}")
        return
        
    admin_email = os.getenv('ADMIN_EMAIL', 'khalidelectronics2020@gmail.com')
    
    try:
        subtotal = sum(float(item.price_at_purchase) * item.quantity for item in order.items)
        
        items_html = ""
        for item in order.items:
            from models.product import Product
            product = Product.query.get(item.product_id)
            product_name = product.name if product else "Unknown Product"
            if item.variant_name:
                product_name = f"{product_name} ({item.variant_name})"
            
            item_total = float(item.price_at_purchase) * item.quantity
            items_html += f"""
            <tr style="background-color: #f9f9f9;">
                <td style="padding: 12px; border-bottom: 1px solid #ddd;">{product_name}</td>
                <td style="padding: 12px; border-bottom: 1px solid #ddd; text-align: center;">{item.quantity}</td>
                <td style="padding: 12px; border-bottom: 1px solid #ddd; text-align: right;">KES {item_total:,.2f}</td>
            </tr>
            """
        
        kenya_tz = pytz.timezone('Africa/Nairobi')
        order_time = order.created_at
        if order_time.tzinfo is None:
            order_time = kenya_tz.localize(order_time)
        
        delivery_estimate = calculate_delivery_estimate(order.customer_city, order_time)
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 700px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #e52e2e; color: white; padding: 25px; text-align: center; border-radius: 8px 8px 0 0; }}
                .alert-badge {{ background-color: #ff6b6b; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; margin-bottom: 10px; }}
                .content {{ background-color: #ffffff; padding: 30px; border: 2px solid #e52e2e; border-radius: 0 0 8px 8px; }}
                .order-details {{ background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #e52e2e; }}
                .customer-info {{ background-color: #fff3cd; padding: 15px; margin: 15px 0; border-radius: 5px; border-left: 4px solid #ffc107; }}
                table {{ width: 100%; border-collapse: collapse; margin: 15px 0; }}
                th {{ background-color: #e52e2e; color: white; padding: 12px; text-align: left; }}
                .total-row {{ font-weight: bold; font-size: 1.2em; background-color: #e8f5e9; }}
                .action-button {{ background-color: #28a745; color: white; padding: 15px 30px; text-decoration: none; display: inline-block; margin: 20px 0; border-radius: 5px; font-weight: bold; }}
                .urgent {{ color: #e52e2e; font-weight: bold; }}
                .info-label {{ font-weight: bold; color: #555; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="alert-badge">🔔 NEW ORDER ALERT</div>
                    <h1 style="margin: 10px 0;">New Order Received!</h1>
                    <p style="margin: 5px 0; font-size: 1.1em;">Order #{order.tracking_id}</p>
                </div>
                
                <div class="content">
                    <p class="urgent" style="font-size: 1.1em; margin-bottom: 20px;">
                        ⚡ Action Required: A new order has been placed and requires your attention.
                    </p>
                    
                    <div class="order-details">
                        <h2 style="margin-top: 0; color: #e52e2e;">📦 Order Information</h2>
                        <p><span class="info-label">Order ID:</span> {order.tracking_id}</p>
                        <p><span class="info-label">Order Date:</span> {order_time.strftime('%B %d, %Y at %I:%M %p EAT')}</p>
                        <p><span class="info-label">Delivery Estimate:</span> {delivery_estimate}</p>
                        <p><span class="info-label">Shipping Method:</span> {order.shipping_method}</p>
                        <p><span class="info-label">Status:</span> <span style="color: #ff9800; font-weight: bold;">PENDING</span></p>
                    </div>
                    
                    <div class="customer-info">
                        <h3 style="margin-top: 0; color: #856404;">👤 Customer Details</h3>
                        <p><span class="info-label">Name:</span> {order.customer_name}</p>
                        <p><span class="info-label">Phone:</span> <a href="tel:{order.customer_contact}">{order.customer_contact}</a></p>
                        <p><span class="info-label">Email:</span> <a href="mailto:{order.customer_email}">{order.customer_email}</a></p>
                        <p><span class="info-label">Location:</span> {order.customer_city}, {order.customer_country}</p>
                        
                        <h4 style="margin-top: 15px; margin-bottom: 5px;">📍 Delivery Address:</h4>
                        <p style="margin: 5px 0; padding: 10px; background-color: white; border-radius: 5px;">
                            {order.customer_address}<br>
                            {order.customer_city}, {order.customer_country}
                        </p>
                    </div>
                    
                    <h3 style="color: #e52e2e;">🛒 Order Items</h3>
                    <table>
                        <thead>
                            <tr>
                                <th style="text-align: left;">Product</th>
                                <th style="text-align: center;">Quantity</th>
                                <th style="text-align: right;">Price</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items_html}
                        </tbody>
                    </table>
                    
                    <table style="margin-top: 20px; background-color: #f8f9fa; border-radius: 5px;">
                        <tr>
                            <td style="padding: 10px;"><strong>Subtotal:</strong></td>
                            <td style="padding: 10px; text-align: right;">KES {subtotal:,.2f}</td>
                        </tr>
                        {"<tr><td style='padding: 10px;'><strong>Discount (" + order.coupon_code + "):</strong></td><td style='padding: 10px; text-align: right; color: green;'>-KES " + f"{float(order.discount_amount):,.2f}</td></tr>" if order.discount_amount and float(order.discount_amount) > 0 else ""}
                        <tr>
                            <td style="padding: 10px;"><strong>Shipping:</strong></td>
                            <td style="padding: 10px; text-align: right;">KES {float(order.shipping_cost):,.2f}</td>
                        </tr>
                        <tr class="total-row">
                            <td style="padding: 15px; border-top: 2px solid #333;"><strong>TOTAL AMOUNT:</strong></td>
                            <td style="padding: 15px; text-align: right; border-top: 2px solid #333; color: #e52e2e; font-size: 1.3em;">KES {float(order.total_amount):,.2f}</td>
                        </tr>
                    </table>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="https://khalidelectronics.co.ke/admin/orders" class="action-button">
                            View Order in Admin Panel
                        </a>
                    </div>
                    
                    <div style="background-color: #e3f2fd; padding: 15px; border-radius: 5px; border-left: 4px solid #2196f3; margin-top: 20px;">
                        <h4 style="margin-top: 0; color: #1976d2;">📋 Next Steps:</h4>
                        <ol style="margin: 10px 0; padding-left: 20px;">
                            <li>Verify product availability</li>
                            <li>Confirm order with customer via phone/email</li>
                            <li>Prepare items for shipping</li>
                            <li>Update order status in admin panel</li>
                            <li>Arrange delivery/pickup</li>
                        </ol>
                    </div>
                    
                    <div style="margin-top: 30px; padding: 15px; background-color: #fff3cd; border-radius: 5px; text-align: center;">
                        <p style="margin: 5px 0; color: #856404;">
                            <strong>⏰ Quick Response Required!</strong><br>
                            Please process this order within 2 hours to maintain customer satisfaction.
                        </p>
                    </div>
                </div>
                
                <div style="text-align: center; padding: 20px; color: #666; font-size: 0.9em;">
                    <p>This is an automated notification from Khalid Electronics Order Management System.</p>
                    <p style="margin-top: 10px;">
                        <a href="https://khalidelectronics.co.ke">khalidelectronics.co.ke</a> | 
                        <a href="tel:+254708807474">+254 708 807 474</a>
                    </p>
                </div>
            </div>
        </body>
        </html>
        """
        
        msg = Message(
            subject=f'🔔 NEW ORDER #{order.tracking_id} - Action Required',
            recipients=[admin_email],
            html=html_body
        )
        
        mail.send(msg)
        print(f"Admin notification email sent for order {order.tracking_id}")
        
    except Exception as e:
        print(f"Failed to send admin notification email: {str(e)}")
        
def send_order_shipped_email(order):
    """Send email when order status changes to Shipped"""
    if not EMAIL_ENABLED:
        print(f"Email disabled - would have sent shipped notification to {order.customer_email}")
        return
        
    if not order.customer_email:
        return
    
    try:
        items_html = ""
        for item in order.items:
            from models.product import Product
            product = Product.query.get(item.product_id)
            product_name = product.name if product else "Unknown Product"
            if item.variant_name:
                product_name = f"{product_name} ({item.variant_name})"
            
            items_html += f"""
            <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">{product_name}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">{item.quantity}</td>
            </tr>
            """
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #4caf50; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }}
                .content {{ background-color: #f9f9f9; padding: 20px; }}
                .status-badge {{ background-color: #4caf50; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; }}
                .order-details {{ background-color: white; padding: 15px; margin: 15px 0; border-radius: 5px; border-left: 4px solid #4caf50; }}
                table {{ width: 100%; border-collapse: collapse; margin: 15px 0; }}
                .footer {{ text-align: center; padding: 20px; color: #666; font-size: 0.9em; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>📦 Your Order Has Been Shipped!</h1>
                </div>
                
                <div class="content">
                    <p>Hi {order.customer_name},</p>
                    <p>Great news! Your order is on its way to you.</p>
                    
                    <div class="order-details">
                        <p><strong>Order ID:</strong> {order.tracking_id}</p>
                        <p><strong>Status:</strong> <span class="status-badge">SHIPPED</span></p>
                        <p><strong>Shipping Address:</strong><br>
                        {order.customer_address}<br>
                        {order.customer_city}, {order.customer_country}</p>
                    </div>
                    
                    <h3>Order Items:</h3>
                    <table>
                        <thead>
                            <tr style="background-color: #f0f0f0;">
                                <th style="padding: 10px; text-align: left;">Item</th>
                                <th style="padding: 10px; text-align: center;">Quantity</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items_html}
                        </tbody>
                    </table>
                    
                    <div style="background-color: #e8f5e9; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <p style="margin: 0;"><strong>📍 Track Your Order:</strong></p>
                        <p style="margin: 5px 0;">You can track your order status anytime using tracking ID: <strong>{order.tracking_id}</strong></p>
                        <a href="https://khalidelectronics.co.ke/track-order?tracking_id={order.tracking_id}" 
                           style="background-color: #4caf50; color: white; padding: 10px 20px; text-decoration: none; display: inline-block; margin-top: 10px; border-radius: 5px;">
                            Track Order
                        </a>
                    </div>
                    
                    <p>If you have any questions, feel free to contact us.</p>
                </div>
                
                <div class="footer">
                    <p>Thank you for shopping with Khalid Electronics!</p>
                    <p>Phone: +254 708 807 474 | Email: support@khalidelectronics.co.ke</p>
                    <p><a href="https://khalidelectronics.co.ke">khalidelectronics.co.ke</a></p>
                </div>
            </div>
        </body>
        </html>
        """
        
        msg = Message(
            subject=f'📦 Order #{order.tracking_id} Has Been Shipped!',
            recipients=[order.customer_email],
            html=html_body
        )
        
        mail.send(msg)
        print(f"Shipped notification sent to {order.customer_email}")
        
    except Exception as e:
        print(f"Failed to send shipped notification: {str(e)}")

def send_order_delivered_email(order):
    """Send email when order status changes to Delivered"""
    if not EMAIL_ENABLED:
        print(f"Email disabled - would have sent delivered notification to {order.customer_email}")
        return
        
    if not order.customer_email:
        return
    
    try:
        items_html = ""
        for item in order.items:
            from models.product import Product
            product = Product.query.get(item.product_id)
            product_name = product.name if product else "Unknown Product"
            if item.variant_name:
                product_name = f"{product_name} ({item.variant_name})"
            
            items_html += f"""
            <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">{product_name}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">{item.quantity}</td>
            </tr>
            """
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #2196f3; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }}
                .content {{ background-color: #f9f9f9; padding: 20px; }}
                .status-badge {{ background-color: #2196f3; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; }}
                .order-details {{ background-color: white; padding: 15px; margin: 15px 0; border-radius: 5px; border-left: 4px solid #2196f3; }}
                .feedback-box {{ background-color: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107; margin: 20px 0; }}
                table {{ width: 100%; border-collapse: collapse; margin: 15px 0; }}
                .footer {{ text-align: center; padding: 20px; color: #666; font-size: 0.9em; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🎉 Your Order Has Been Delivered!</h1>
                </div>
                
                <div class="content">
                    <p>Hi {order.customer_name},</p>
                    <p>Your order has been successfully delivered! We hope you enjoy your purchase.</p>
                    
                    <div class="order-details">
                        <p><strong>Order ID:</strong> {order.tracking_id}</p>
                        <p><strong>Status:</strong> <span class="status-badge">DELIVERED</span></p>
                        <p><strong>Delivered To:</strong><br>
                        {order.customer_address}<br>
                        {order.customer_city}, {order.customer_country}</p>
                    </div>
                    
                    <h3>Order Items:</h3>
                    <table>
                        <thead>
                            <tr style="background-color: #f0f0f0;">
                                <th style="padding: 10px; text-align: left;">Item</th>
                                <th style="padding: 10px; text-align: center;">Quantity</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items_html}
                        </tbody>
                    </table>
                    
                    <div style="background-color: #e8f5e9; padding: 20px; border-radius: 5px; border-left: 4px solid #4caf50; margin: 20px 0; text-align: center;">
                        <h3 style="margin-top: 0; color: #2e7d32;">🎉 Thank You for Shopping with Us!</h3>
                        <p style="margin: 10px 0; color: #1b5e20;">
                            We truly appreciate your business and trust in Khalid Electronics. 
                            It was our pleasure serving you!
                        </p>
                        <p style="margin: 10px 0; color: #2e7d32; font-weight: bold;">
                            We hope you enjoy your purchase! 💚
                        </p>
                    </div>
                    
                    <p>Thank you for choosing Khalid Electronics! We look forward to serving you again soon.</p>
                </div>
                
                <div class="footer">
                    <p>Thank you for shopping with Khalid Electronics!</p>
                    <p>Phone: +254 708 807 474 | Email: support@khalidelectronics.co.ke</p>
                    <p><a href="https://khalidelectronics.co.ke">khalidelectronics.co.ke</a></p>
                </div>
            </div>
        </body>
        </html>
        """
        
        msg = Message(
            subject=f'🎉 Order #{order.tracking_id} Delivered Successfully!',
            recipients=[order.customer_email],
            html=html_body
        )
        
        mail.send(msg)
        print(f"Delivered notification sent to {order.customer_email}")
        
    except Exception as e:
        print(f"Failed to send delivered notification: {str(e)}")


def send_order_cancelled_email(order):
    """Send email when customer cancels order"""
    if not EMAIL_ENABLED:
        print(f"Email disabled - would have sent cancellation notification to {order.customer_email}")
        return
        
    if not order.customer_email:
        return
    
    try:
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #f44336; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }}
                .content {{ background-color: #f9f9f9; padding: 20px; }}
                .order-details {{ background-color: white; padding: 15px; margin: 15px 0; border-radius: 5px; border-left: 4px solid #f44336; }}
                .feedback-box {{ background-color: #e3f2fd; padding: 15px; border-radius: 5px; border-left: 4px solid #2196f3; margin: 20px 0; }}
                .footer {{ text-align: center; padding: 20px; color: #666; font-size: 0.9em; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Order Cancellation Confirmed</h1>
                </div>
                
                <div class="content">
                    <p>Hi {order.customer_name},</p>
                    <p>Your order has been cancelled as requested.</p>
                    
                    <div class="order-details">
                        <p><strong>Order ID:</strong> {order.tracking_id}</p>
                        <p><strong>Status:</strong> <span style="color: #f44336; font-weight: bold;">CANCELLED</span></p>
                        <p><strong>Total Amount:</strong> KES {float(order.total_amount):,.2f}</p>
                    </div>
                    
                    <div class="feedback-box">
                        <h3 style="margin-top: 0; color: #1976d2;">📋 Help Us Improve</h3>
                        <p>We'd love to know why you cancelled your order. Your feedback helps us serve you better:</p>
                        <ul style="margin: 10px 0; padding-left: 20px;">
                            <li>Was there an issue with the product?</li>
                            <li>Did you find a better price elsewhere?</li>
                            <li>Changed your mind?</li>
                            <li>Delivery time concerns?</li>
                            <li>Other reasons?</li>
                        </ul>
                        <p>Please reply to this email or contact us to share your feedback.</p>
                    </div>
                    
                    <p>If you cancelled by mistake or would like to place a new order, we're here to help!</p>
                    
                    <div style="text-align: center; margin: 20px 0;">
                        <a href="https://khalidelectronics.co.ke" 
                           style="background-color: #e52e2e; color: white; padding: 12px 30px; text-decoration: none; display: inline-block; border-radius: 5px; font-weight: bold;">
                            Continue Shopping
                        </a>
                    </div>
                </div>
                
                <div class="footer">
                    <p>We hope to serve you again soon!</p>
                    <p>Phone: +254 708 807 474 | Email: support@khalidelectronics.co.ke</p>
                    <p><a href="https://khalidelectronics.co.ke">khalidelectronics.co.ke</a></p>
                </div>
            </div>
        </body>
        </html>
        """
        
        msg = Message(
            subject=f'Order #{order.tracking_id} Cancellation Confirmed',
            recipients=[order.customer_email],
            html=html_body
        )
        
        mail.send(msg)
        print(f"Cancellation notification sent to {order.customer_email}")
        
    except Exception as e:
        print(f"Failed to send cancellation notification: {str(e)}")
        
        
def send_admin_cancellation_alert(order):
    """Send email to admin when customer cancels order"""
    if not EMAIL_ENABLED:
        print(f"Email disabled - would have sent admin cancellation alert for order {order.tracking_id}")
        return
        
    admin_email = os.getenv('ADMIN_EMAIL', 'khalidelectronics2020@gmail.com')
    
    try:
        items_html = ""
        for item in order.items:
            from models.product import Product
            product = Product.query.get(item.product_id)
            product_name = product.name if product else "Unknown Product"
            if item.variant_name:
                product_name = f"{product_name} ({item.variant_name})"
            
            item_total = float(item.price_at_purchase) * item.quantity
            items_html += f"""
            <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">{product_name}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">{item.quantity}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">KES {item_total:,.2f}</td>
            </tr>
            """
        
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 700px; margin: 0 auto; padding: 20px; }}
                .header {{ background-color: #f44336; color: white; padding: 25px; text-align: center; border-radius: 8px 8px 0 0; }}
                .alert-badge {{ background-color: #d32f2f; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; margin-bottom: 10px; }}
                .content {{ background-color: #ffffff; padding: 30px; border: 2px solid #f44336; border-radius: 0 0 8px 8px; }}
                .order-details {{ background-color: #ffebee; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #f44336; }}
                .customer-info {{ background-color: #fff3cd; padding: 15px; margin: 15px 0; border-radius: 5px; border-left: 4px solid #ffc107; }}
                table {{ width: 100%; border-collapse: collapse; margin: 15px 0; }}
                th {{ background-color: #f44336; color: white; padding: 12px; text-align: left; }}
                .info-label {{ font-weight: bold; color: #555; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="alert-badge">⚠️ ORDER CANCELLED</div>
                    <h1 style="margin: 10px 0;">Customer Cancelled Order</h1>
                    <p style="margin: 5px 0; font-size: 1.1em;">Order #{order.tracking_id}</p>
                </div>
                
                <div class="content">
                    <p style="font-size: 1.1em; color: #d32f2f; font-weight: bold;">
                        A customer has cancelled their order. Review details below.
                    </p>
                    
                    <div class="order-details">
                        <h2 style="margin-top: 0; color: #d32f2f;">📦 Order Information</h2>
                        <p><span class="info-label">Order ID:</span> {order.tracking_id}</p>
                        <p><span class="info-label">Order Date:</span> {order.created_at.strftime('%B %d, %Y at %I:%M %p')}</p>
                        <p><span class="info-label">Cancellation Status:</span> <span style="color: #f44336; font-weight: bold;">CANCELLED</span></p>
                    </div>
                    
                    <div class="customer-info">
                        <h3 style="margin-top: 0; color: #856404;">👤 Customer Details</h3>
                        <p><span class="info-label">Name:</span> {order.customer_name}</p>
                        <p><span class="info-label">Phone:</span> <a href="tel:{order.customer_contact}">{order.customer_contact}</a></p>
                        <p><span class="info-label">Email:</span> <a href="mailto:{order.customer_email}">{order.customer_email}</a></p>
                        <p><span class="info-label">Location:</span> {order.customer_city}, {order.customer_country}</p>
                    </div>
                    
                    <h3 style="color: #f44336;">🛒 Cancelled Order Items</h3>
                    <table>
                        <thead>
                            <tr>
                                <th style="text-align: left;">Product</th>
                                <th style="text-align: center;">Quantity</th>
                                <th style="text-align: right;">Price</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items_html}
                        </tbody>
                    </table>
                    
                    <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin-top: 20px;">
                        <p style="margin: 0;"><strong>Total Order Value:</strong> <span style="color: #f44336; font-size: 1.2em;">KES {float(order.total_amount):,.2f}</span></p>
                    </div>
                    
                    <div style="background-color: #e3f2fd; padding: 15px; border-radius: 5px; border-left: 4px solid #2196f3; margin-top: 20px;">
                        <h4 style="margin-top: 0; color: #1976d2;">📋 Recommended Actions:</h4>
                        <ul style="margin: 10px 0; padding-left: 20px;">
                            <li>Review cancellation reason (if customer provided feedback)</li>
                            <li>Update inventory if items were reserved</li>
                            <li>Process any refunds if payment was made</li>
                            <li>Consider reaching out to understand cancellation reason</li>
                            <li>Update order records in admin panel</li>
                        </ul>
                    </div>
                </div>
                
                <div style="text-align: center; padding: 20px; color: #666; font-size: 0.9em;">
                    <p>This is an automated notification from Khalid Electronics Order Management System.</p>
                    <p style="margin-top: 10px;">
                        <a href="https://khalidelectronics.co.ke/admin/orders">View in Admin Panel</a>
                    </p>
                </div>
            </div>
        </body>
        </html>
        """
        
        msg = Message(
            subject=f'⚠️ Order Cancelled - #{order.tracking_id}',
            recipients=[admin_email],
            html=html_body
        )
        
        mail.send(msg)
        print(f"Admin cancellation alert sent for order {order.tracking_id}")
        
    except Exception as e:
        print(f"Failed to send admin cancellation alert: {str(e)}")

def generate_whatsapp_message(order):
    khalid_phone = "254708807474"
    message_lines = [
        f"🛒 *NEW ORDER - {order.tracking_id}*",
        "",
        "📋 *Order Details:*",
    ]
    
    for item in order.items:
        from models.product import Product
        product = Product.query.get(item.product_id)
        product_name = product.name if product else "Unknown Product"
        if item.variant_name:
            product_name = f"{product_name} ({item.variant_name})"
        item_price = float(item.price_at_purchase)
        message_lines.append(f"• {product_name} x{item.quantity} - KES {item_price * item.quantity:,.0f}")
    
    subtotal = sum(float(item.price_at_purchase) * item.quantity for item in order.items)
    
    message_lines.extend([
        "",
        f"Subtotal: KES {subtotal:,.0f}",
    ])
    
    if order.discount_amount and float(order.discount_amount) > 0:
        message_lines.append(f"Discount ({order.coupon_code}): -KES {float(order.discount_amount):,.0f}")
    
    message_lines.extend([
        f"Shipping: KES {float(order.shipping_cost):,.0f}",
        f"💰 *Total: KES {float(order.total_amount):,.0f}*",
        "",
        "👤 *Customer Information:*",
        f"Name: {order.customer_name}",
        f"Phone: {order.customer_contact}",
    ])
    
    if order.customer_email:
        message_lines.append(f"Email: {order.customer_email}")
    
    message_lines.extend([
        "",
        "📍 *Delivery Address:*",
        f"{order.customer_address}",
    ])
    
    if order.customer_city:
        message_lines.append(f"{order.customer_city}, {order.customer_country}")
    
    message_lines.extend([
        "",
        f"🚚 Shipping Method: {order.shipping_method}",
        f"🕐 Order Time: {order.created_at.strftime('%Y-%m-%d %H:%M')}",
        "",
        "Please confirm this order to proceed with delivery. ✅"
    ])
    
    message = "\n".join(message_lines)
    encoded_message = urllib.parse.quote(message)
    return f"https://wa.me/{khalid_phone}?text={encoded_message}"


def generate_cancellation_whatsapp_message(order, old_status):
    """Generate WhatsApp message for order cancellation"""
    khalid_phone = "254708807474"
    message_lines = [
        f"❌ *ORDER CANCELLED - {order.tracking_id}*",
        "",
        f"Previous Status: {old_status}",
        f"New Status: Cancelled",
        "",
        "👤 *Customer:*",
        f"Name: {order.customer_name}",
        f"Phone: {order.customer_contact}",
        f"Email: {order.customer_email or 'N/A'}",
        "",
        f"💰 Order Value: KES {float(order.total_amount):,.0f}",
        "",
        "⚠️ Please review this cancellation and update inventory if needed."
    ]
    
    message = "\n".join(message_lines)
    encoded_message = urllib.parse.quote(message)
    return f"https://wa.me/{khalid_phone}?text={encoded_message}"


@order_bp.route('/', methods=['POST'], strict_slashes=False)
def create_order():
    data = request.get_json()
    cart_items = data.get('items', [])
    
    if not cart_items:
        return jsonify({"error": "No items in order"}), 400
    
    try:
        subtotal = 0
        for item in cart_items:
            product = Product.query.get(item['product_id'])
            if not product:
                return jsonify({"error": f"Product ID {item['product_id']} not found"}), 404
            
            variant = ProductVariant.query.get(item['variant_id']) if item.get('variant_id') else None
            if variant:
                price = variant.discount_price if variant.discount_price else variant.price
            else:
                price = product.get_min_price() or (product.variants[0].price if product.variants else 0)
            
            subtotal += float(price) * item['quantity']
        
        shipping_cost = float(data.get('shipping_cost', 0))
        discount_amount = float(data.get('discount_amount', 0))
        
        total_amount = float(data.get('total_amount', subtotal + shipping_cost - discount_amount))
        
        new_order = Order(
            customer_name=data.get('customer_name'),
            customer_email=data.get('customer_email'),
            customer_contact=data.get('customer_contact'),
            customer_address=data.get('customer_address'),
            customer_city=data.get('customer_city'),
            customer_country=data.get('customer_country', 'Kenya'),
            total_amount=total_amount,
            shipping_cost=shipping_cost,  
            discount_amount=discount_amount, 
            shipping_method=data.get('shipping_method'), 
            coupon_code=data.get('coupon_code'), 
            checkout_method=data.get('checkout_method', 'Online Order')
        )
        
        db.session.add(new_order)
        db.session.flush()
        
        for item in cart_items:
            product = Product.query.get(item['product_id'])
            variant = ProductVariant.query.get(item['variant_id']) if item.get('variant_id') else None
            
            if variant:
                price = variant.discount_price if variant.discount_price else variant.price
                if variant.stock_quantity < item['quantity']:
                    db.session.rollback()
                    return jsonify({"error": f"Insufficient stock for {product.name}"}), 400
                variant.stock_quantity -= item['quantity']
                v_name = variant.name
            else:
                price = product.get_min_price() or (product.variants[0].price if product.variants else 0)
                if hasattr(product, 'stock_quantity'):
                    if product.stock_quantity < item['quantity']:
                        db.session.rollback()
                        return jsonify({"error": f"Insufficient stock for {product.name}"}), 400
                    product.stock_quantity -= item['quantity']
                v_name = None
                
            order_item = OrderItem(
                order_id=new_order.id,
                product_id=product.id,
                variant_id=variant.id if variant else None,
                variant_name=v_name,
                quantity=item['quantity'],
                price_at_purchase=price
            )
            db.session.add(order_item)
            product.total_sales = (product.total_sales or 0) + item['quantity']
        
        db.session.commit()
        
        send_order_confirmation_email(new_order)
        send_admin_order_notification(new_order)
        
        whatsapp_url = generate_whatsapp_message(new_order)
        
        return jsonify({
            "message": "Order placed", 
            "tracking_id": new_order.tracking_id, 
            "order": new_order.to_dict(), 
            "whatsapp_url": whatsapp_url
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@order_bp.route('/', methods=['GET'], strict_slashes=False)
def get_user_orders():
    email = request.args.get('email')
    if not email:
        return jsonify({"error": "Email parameter required"}), 400
    orders = Order.query.filter_by(customer_email=email).order_by(Order.created_at.desc()).all()
    return jsonify([order.to_dict() for order in orders]), 200

@order_bp.route('/track/<tracking_id>', methods=['GET'], strict_slashes=False)
def track_order(tracking_id):
    order = Order.query.filter_by(tracking_id=tracking_id).first_or_404()
    return jsonify({"tracking_id": order.tracking_id, "status": order.status, "created_at": order.created_at.isoformat()})

@order_bp.route('/<tracking_id>/cancel', methods=['PUT'], strict_slashes=False)
def cancel_order(tracking_id):
    """Cancel order and send email notifications"""
    order = Order.query.filter_by(tracking_id=tracking_id).first_or_404()
    if order.status not in ['Pending', 'Confirmed']:
        return jsonify({"error": f"Cannot cancel order with status '{order.status}'"}), 400
    
    old_status = order.status
    order.status = 'Cancelled'
    
    for item in order.items:
        if item.variant_id:
            variant = ProductVariant.query.get(item.variant_id)
            if variant:
                variant.stock_quantity += item.quantity
        else:
            product = Product.query.get(item.product_id)
            if product and hasattr(product, 'stock_quantity'):
                product.stock_quantity += item.quantity
    
    db.session.commit()
    
    send_order_cancelled_email(order)
    send_admin_cancellation_alert(order)
    
    whatsapp_url = generate_cancellation_whatsapp_message(order, old_status)
    return jsonify({"message": "Order cancelled", "order": order.to_dict(), "whatsapp_url": whatsapp_url}), 200

@order_bp.route('/<int:id>', methods=['DELETE'], strict_slashes=False)
@jwt_required()
def delete_order(id):
    """Delete order and send email notifications"""
    order = Order.query.get_or_404(id)
    if order.status != 'Cancelled':
        return jsonify({"error": "Only cancelled orders can be deleted"}), 400
    try:
        send_order_cancelled_email(order)
        send_admin_cancellation_alert(order)
        
        OrderItem.query.filter_by(order_id=order.id).delete()
        db.session.delete(order)
        db.session.commit()
        return jsonify({"message": "Order deleted"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@order_bp.route('/<int:order_id>/status', methods=['PUT'], strict_slashes=False)
@jwt_required()
def update_order_status(order_id):
    """Update order status and send notification emails"""
    try:
        order = Order.query.get(order_id)
        if not order:
            return jsonify({"error": "Order not found"}), 404
        
        data = request.get_json()
        new_status = data.get('status')
        
        if not new_status:
            return jsonify({"error": "Status is required"}), 400
        
        old_status = order.status
        order.status = new_status
        db.session.commit()
        
        if new_status == 'Shipped' and old_status != 'Shipped':
            send_order_shipped_email(order)
        elif new_status == 'Delivered' and old_status != 'Delivered':
            send_order_delivered_email(order)
        elif new_status == 'Cancelled' and old_status != 'Cancelled':
            send_order_cancelled_email(order)
            send_admin_cancellation_alert(order)
        
        return jsonify({
            "message": "Order status updated successfully",
            "order": order.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@order_bp.route('/admin/all', methods=['GET'], strict_slashes=False)
@jwt_required()
def get_all_orders():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    status_filter = request.args.get('status')
    search = request.args.get('search', '')
    query = Order.query
    if status_filter:
        query = query.filter_by(status=status_filter)
    if search:
        query = query.filter(db.or_(Order.tracking_id.ilike(f'%{search}%'), Order.customer_name.ilike(f'%{search}%'), Order.customer_contact.ilike(f'%{search}%'), Order.customer_email.ilike(f'%{search}%')))
    query = query.order_by(Order.created_at.desc())
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)
    return jsonify({'orders': [order.to_dict() for order in paginated.items], 'total': paginated.total, 'pages': paginated.pages, 'current_page': page}), 200
