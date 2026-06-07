import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'chicken_center.db')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Create Products Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            type TEXT NOT NULL UNIQUE,
            price_per_kg REAL NOT NULL,
            image_url TEXT,
            description TEXT
        )
    ''')

    # Create Orders Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            customer_address TEXT NOT NULL,
            product_type TEXT NOT NULL,
            quantity_kg REAL NOT NULL,
            total_price REAL NOT NULL,
            status TEXT NOT NULL DEFAULT 'Pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # Seed initial product data if empty
    cursor.execute('SELECT COUNT(*) FROM products')
    if cursor.fetchone()[0] == 0:
        products_data = [
            ('Fresh Chicken (With Skin)', 'skin', 240.00, '/static/images/chicken_skin.png', 'Perfectly cleaned fresh farm chicken with natural skin intact. Tender and juicy, ideal for traditional curries, roasts, and deep frying.'),
            ('Premium Chicken (Skinless)', 'skinless', 280.00, '/static/images/chicken_skinless.png', '100% skinless, lean, and clean chicken cuts. Extremely fresh and healthy, perfect for high-protein diets, curries, and tandoori.')
        ]
        cursor.executemany('''
            INSERT INTO products (name, type, price_per_kg, image_url, description)
            VALUES (?, ?, ?, ?, ?)
        ''', products_data)
        
    conn.commit()
    conn.close()
    print("Database initialized successfully.")

if __name__ == '__main__':
    init_db()
