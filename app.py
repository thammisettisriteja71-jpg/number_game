from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__)

# Initialize database
def init_db():
    conn = sqlite3.connect("results.db")
    c = conn.cursor()
    c.execute("""
        CREATE TABLE IF NOT EXISTS results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            number INTEGER
        )
    """)
    conn.commit()
    conn.close()

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/save_result", methods=["POST"])
def save_result():
    data = request.get_json()
    name = data.get("name")
    number = data.get("number")

    conn = sqlite3.connect("results.db")
    c = conn.cursor()
    c.execute("INSERT INTO results (name, number) VALUES (?, ?)", (name, number))
    conn.commit()
    conn.close()

    return jsonify({"status": "saved", "name": name, "number": number})

if __name__ == "__main__":
    init_db()
    import os
    port = int(os.environ.get("PORT", 10000))
    app.run(host="0.0.0.0", port=port, debug=True)

