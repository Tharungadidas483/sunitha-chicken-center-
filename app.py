from flask import Flask, jsonify, request, render_template
from database import get_db_connection, init_db
import os

app = Flask(__name__, template_folder='templates', static_folder='static')

# Initialize DB on start
init_db()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/products', methods=['GET'])
def get_products():
    try:
        conn = get_db_connection()
        products = conn.execute('SELECT * FROM products').fetchall()
        conn.close()
        
        products_list = []
        for p in products:
            products_list.append({
                'id': p['id'],
                'name': p['name'],
                'type': p['type'],
                'price_per_kg': p['price_per_kg'],
                'image_url': p['image_url'],
                'description': p['description']
            })
        return jsonify(products_list)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/orders', methods=['POST'])
def create_order():
    try:
        data = request.json
        if not data:
            return jsonify({'error': 'No data provided'}), 400
            
        customer_name = data.get('customer_name')
        customer_phone = data.get('customer_phone')
        customer_address = data.get('customer_address')
        product_type = data.get('product_type')
        quantity_kg = data.get('quantity_kg')
        
        if not all([customer_name, customer_phone, customer_address, product_type, quantity_kg]):
            return jsonify({'error': 'Missing required fields'}), 400
            
        try:
            quantity_kg = float(quantity_kg)
            if quantity_kg <= 0:
                return jsonify({'error': 'Quantity must be greater than 0'}), 400
        except ValueError:
            return jsonify({'error': 'Invalid quantity'}), 400
            
        conn = get_db_connection()
        
        # Get product price for security
        product = conn.execute('SELECT price_per_kg FROM products WHERE type = ?', (product_type,)).fetchone()
        if not product:
            conn.close()
            return jsonify({'error': 'Invalid product type'}), 400
            
        price_per_kg = product['price_per_kg']
        total_price = round(price_per_kg * quantity_kg, 2)
        
        # Insert order
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO orders (customer_name, customer_phone, customer_address, product_type, quantity_kg, total_price, status)
            VALUES (?, ?, ?, ?, ?, ?, 'Pending')
        ''', (customer_name, customer_phone, customer_address, product_type, quantity_kg, total_price))
        
        order_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        return jsonify({
            'success': True,
            'message': 'Order placed successfully!',
            'order_id': order_id,
            'total_price': total_price
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/orders', methods=['GET'])
def get_admin_orders():
    try:
        conn = get_db_connection()
        orders = conn.execute('SELECT * FROM orders ORDER BY created_at DESC').fetchall()
        conn.close()
        
        orders_list = []
        for o in orders:
            orders_list.append({
                'id': o['id'],
                'customer_name': o['customer_name'],
                'customer_phone': o['customer_phone'],
                'customer_address': o['customer_address'],
                'product_type': o['product_type'],
                'quantity_kg': o['quantity_kg'],
                'total_price': o['total_price'],
                'status': o['status'],
                'created_at': o['created_at']
            })
        return jsonify(orders_list)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/orders/<int:order_id>', methods=['PATCH'])
def update_order_status(order_id):
    try:
        data = request.json
        if not data or 'status' not in data:
            return jsonify({'error': 'No status provided'}), 400
            
        status = data.get('status')
        if status not in ['Pending', 'Completed', 'Cancelled', 'Delivered']:
            return jsonify({'error': 'Invalid status'}), 400
            
        conn = get_db_connection()
        # Verify order exists
        order = conn.execute('SELECT id FROM orders WHERE id = ?', (order_id,)).fetchone()
        if not order:
            conn.close()
            return jsonify({'error': 'Order not found'}), 404
            
        conn.execute('UPDATE orders SET status = ? WHERE id = ?', (status, order_id))
        conn.commit()
        conn.close()
        
        return jsonify({
            'success': True,
            'message': f'Order status updated to {status}'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Run server on port 5000
    app.run(host='0.0.0.0', port=5000, debug=True)
