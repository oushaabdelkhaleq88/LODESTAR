from flask import Flask, request, jsonify
import sqlite3

app = Flask(__name__)
DATABASE = "users.db"

# --- Helper function to connect to DB ---
def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

# --- Initialize database ---
def init_db():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            route TEXT
        )
    ''')
    conn.commit()
    conn.close()

# --- Routes ---
@app.route('/users', methods=['GET'])
def get_users():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users")
    users = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(users)

@app.route('/users', methods=['POST'])
def add_user():
    data = request.get_json()
    name = data.get("name")
    email = data.get("email")
    route = data.get("route")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO users (name, email, route) VALUES (?, ?, ?)", 
                   (name, email, route))
    conn.commit()
    conn.close()
    return jsonify({"message": "User added successfully"}), 201

@app.route('/users/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    data = request.get_json()
    route = data.get("route")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE users SET route=? WHERE id=?", (route, user_id))
    conn.commit()
    conn.close()
    return jsonify({"message": "User updated successfully"})

@app.route('/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM users WHERE id=?", (user_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "User deleted successfully"})

if __name__ == '__main__':
    init_db()
    app.run(debug=True)