import os
import sqlite3
import uuid
import io
import csv
from datetime import datetime, timedelta
from flask import Flask, request, jsonify, make_response
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

from seed import init_and_seed_db

import urllib.request
import json

class TursoRow(dict):
    def __getitem__(self, key):
        if isinstance(key, int):
            return list(self.values())[key]
        return super().__getitem__(key)

class TursoCursor:
    def __init__(self, db_url, token):
        endpoint = db_url.replace("libsql://", "https://").rstrip('/')
        if not endpoint.endswith('/v2/pipeline'):
            endpoint += '/v2/pipeline'
        self.url = endpoint
        self.token = token
        self.rowcount = 0
        self.last_rows = []

    def _execute_sql(self, sql, args=None):
        stmt = {"sql": sql}
        if args:
            formatted_args = []
            for a in args:
                if a is None:
                    formatted_args.append({"type": "null"})
                elif isinstance(a, bool):
                    formatted_args.append({"type": "integer", "value": "1" if a else "0"})
                elif isinstance(a, int):
                    formatted_args.append({"type": "integer", "value": str(a)})
                elif isinstance(a, float):
                    formatted_args.append({"type": "float", "value": a})
                else:
                    formatted_args.append({"type": "text", "value": str(a)})
            stmt["args"] = formatted_args

        payload = {
            "requests": [
                {"type": "execute", "stmt": stmt},
                {"type": "close"}
            ]
        }
        
        req = urllib.request.Request(
            self.url,
            data=json.dumps(payload).encode('utf-8'),
            headers={
                'Authorization': f'Bearer {self.token}',
                'Content-Type': 'application/json'
            }
        )
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            
        res_item = data['results'][0]
        if res_item.get('type') == 'error':
            raise Exception(res_item.get('error', {}).get('message', 'Turso Database Query Error'))

        res = res_item['response']['result']
        cols = [c['name'] for c in res.get('cols', [])]
        rows = []
        for r in res.get('rows', []):
            row_vals = []
            for item in r:
                val = item.get('value')
                if item.get('type') == 'integer' and val is not None:
                    val = int(val)
                elif item.get('type') == 'float' and val is not None:
                    val = float(val)
                row_vals.append(val)
            rows.append(TursoRow(zip(cols, row_vals)))
            
        self.rowcount = res.get('affected_row_count', len(rows))
        return rows

    def execute(self, sql, args=None):
        self.last_rows = self._execute_sql(sql, args or [])
        return self

    def executescript(self, script_sql):
        statements = [s.strip() for s in script_sql.split(';') if s.strip()]
        for stmt in statements:
            try:
                self._execute_sql(stmt)
            except Exception as e:
                pass
        return self

    def fetchall(self):
        return self.last_rows

    def fetchone(self):
        return self.last_rows[0] if self.last_rows else None

class TursoConn:
    def __init__(self, db_url, token):
        self.db_url = db_url
        self.token = token

    def cursor(self):
        return TursoCursor(self.db_url, self.token)

    def execute(self, sql, args=None):
        cur = TursoCursor(self.db_url, self.token)
        return cur.execute(sql, args)

    def executescript(self, script):
        cur = TursoCursor(self.db_url, self.token)
        return cur.executescript(script)

    def commit(self):
        pass

    def close(self):
        pass

IS_VERCEL = os.environ.get('VERCEL') == '1' or 'VERCEL_REGION' in os.environ

if IS_VERCEL:
    DB_PATH = '/tmp/aitgf.db'
else:
    DB_PATH = os.path.join(os.path.dirname(__file__), 'aitgf.db')

TURSO_DB_URL = os.environ.get('TURSO_DATABASE_URL')
TURSO_TOKEN = os.environ.get('TURSO_AUTH_TOKEN')

def get_db_connection():
    if TURSO_DB_URL and TURSO_TOKEN:
        conn = TursoConn(TURSO_DB_URL, TURSO_TOKEN)
        try:
            row = conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='messages'").fetchone()
            if not row:
                init_and_seed_db(conn=conn)
        except Exception as e:
            print("Auto-seeding Turso DB due to missing table...", e)
            try:
                init_and_seed_db(conn=conn)
            except Exception as seed_err:
                print("Error seeding Turso:", seed_err)
        return conn

    if not os.path.exists(DB_PATH):
        init_and_seed_db(DB_PATH)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def calculate_aits(clarity, authenticity, actionability):
    raw_score = clarity + authenticity + actionability
    aits = round(((raw_score - 3) / 6.0) * 9.0 + 1.0, 1)
    return aits

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "app": "AITGF Prototype API"})

@app.route('/api/messages', methods=['GET'])
def get_messages():
    dept = request.args.get('department')
    cat = request.args.get('category')
    
    conn = get_db_connection()
    query = """
        SELECT m.*, 
               COALESCE(AVG(r.aits_score), 0.0) as avg_aits,
               COUNT(r.rating_id) as total_ratings
        FROM messages m
        LEFT JOIN ratings r ON m.message_id = r.message_id
        WHERE m.status = 'Published'
    """
    params = []
    if dept:
        query += " AND m.department = ?"
        params.append(dept)
    if cat:
        query += " AND m.category = ?"
        params.append(cat)
        
    query += " GROUP BY m.message_id ORDER BY m.published_at DESC"
    
    rows = conn.execute(query, params).fetchall()
    
    result = []
    for row in rows:
        item = dict(row)
        item['avg_aits'] = round(item['avg_aits'], 1)
        # Status tier: >= 7.0 green, 5.0-6.9 amber, < 5.0 red (if rated)
        if item['total_ratings'] == 0:
            item['status_label'] = 'Unrated'
            item['status_color'] = 'gray'
        elif item['avg_aits'] >= 7.0:
            item['status_label'] = 'Trusted'
            item['status_color'] = 'green'
        elif item['avg_aits'] >= 5.0:
            item['status_label'] = 'Moderate'
            item['status_color'] = 'amber'
        else:
            item['status_label'] = 'At Risk'
            item['status_color'] = 'red'
            
        result.append(item)
        
    conn.close()
    return jsonify(result)

@app.route('/api/messages/<message_id>', methods=['GET'])
def get_message_detail(message_id):
    conn = get_db_connection()
    msg = conn.execute("""
        SELECT m.*, 
               COALESCE(AVG(r.aits_score), 0.0) as avg_aits,
               COUNT(r.rating_id) as total_ratings
        FROM messages m
        LEFT JOIN ratings r ON m.message_id = r.message_id
        WHERE m.message_id = ?
        GROUP BY m.message_id
    """, (message_id,)).fetchone()
    
    if not msg:
        conn.close()
        return jsonify({"error": "Message not found"}), 404
        
    message_dict = dict(msg)
    message_dict['avg_aits'] = round(message_dict['avg_aits'], 1)
    
    ratings_rows = conn.execute("""
        SELECT * FROM ratings WHERE message_id = ? ORDER BY rated_at DESC
    """, (message_id,)).fetchall()
    
    ratings = [dict(r) for r in ratings_rows]
    message_dict['ratings'] = ratings
    
    conn.close()
    return jsonify(message_dict)

@app.route('/api/messages', methods=['POST'])
def create_message():
    data = request.get_json() or {}
    required_fields = ['title', 'body', 'department', 'category', 'hop_tier', 'ai_role', 'priority']
    for f in required_fields:
        if not data.get(f):
            return jsonify({"error": f"Missing required field: {f}"}), 400
            
    msg_id = "msg-" + str(uuid.uuid4())[:8]
    pub_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    status = data.get('status', 'Published')
    
    conn = get_db_connection()
    conn.execute("""
        INSERT INTO messages (message_id, title, body, department, category, hop_tier, ai_role, priority, published_at, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        msg_id, data['title'], data['body'], data['department'], data['category'],
        data['hop_tier'], data['ai_role'], data['priority'], pub_at, status
    ))
    conn.commit()
    conn.close()
    
    return jsonify({
        "message_id": msg_id,
        "title": data['title'],
        "published_at": pub_at,
        "status": status,
        "message": "Message created successfully"
    }), 201

@app.route('/api/ratings', methods=['POST'])
def submit_rating():
    data = request.get_json() or {}
    message_id = data.get('message_id')
    clarity = data.get('clarity')
    authenticity = data.get('authenticity')
    actionability = data.get('actionability')
    reactions = data.get('reactions', '')
    
    if not message_id or None in (clarity, authenticity, actionability):
        return jsonify({"error": "Missing rating dimensions or message_id"}), 400
        
    aits = calculate_aits(int(clarity), int(authenticity), int(actionability))
    rating_id = "rat-" + str(uuid.uuid4())[:8]
    rated_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    conn = get_db_connection()
    conn.execute("""
        INSERT INTO ratings (rating_id, message_id, clarity, authenticity, actionability, aits_score, reactions, rated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (rating_id, message_id, clarity, authenticity, actionability, aits, reactions, rated_at))
    
    # Calculate updated overall AITS for message
    row = conn.execute("""
        SELECT AVG(aits_score) as avg_score FROM ratings WHERE message_id = ?
    """, (message_id,)).fetchone()
    
    avg_score = round(row['avg_score'], 1) if row and row['avg_score'] else aits
    
    # Check if message is now at-risk (< 5.0) and flag if not already flagged
    if avg_score < 5.0:
        existing_flag = conn.execute("SELECT flag_id FROM flags WHERE message_id = ?", (message_id,)).fetchone()
        if not existing_flag:
            flag_id = "flag-" + str(uuid.uuid4())[:8]
            flag_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            conn.execute("""
                INSERT INTO flags (flag_id, message_id, aits_at_flag, flagged_at, reviewed)
                VALUES (?, ?, ?, ?, 0)
            """, (flag_id, message_id, avg_score, flag_time))
            
    conn.commit()
    conn.close()
    
    return jsonify({
        "rating_id": rating_id,
        "aits_score": aits,
        "message_avg_aits": avg_score,
        "message": "Feedback submitted successfully"
    }), 201

@app.route('/api/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    conn = get_db_connection()
    
    # KPI 1 & 2: Overall AITS & total ratings
    kpi_row = conn.execute("SELECT AVG(aits_score) as overall_aits, COUNT(*) as total_ratings FROM ratings").fetchone()
    overall_aits = round(kpi_row['overall_aits'], 1) if kpi_row['overall_aits'] else 0.0
    total_ratings = kpi_row['total_ratings'] if kpi_row else 0
    
    # KPI 3: Messages flagged
    flag_count = conn.execute("SELECT COUNT(*) FROM flags").fetchone()[0]
    
    # Trend: Average AITS by date for last 7 days
    # Generate last 7 days dates
    today = datetime.now().date()
    dates = [(today - timedelta(days=i)).strftime("%Y-%m-%d") for i in range(6, -1, -1)]
    
    trend_rows = conn.execute("""
        SELECT DATE(rated_at) as rate_date, AVG(aits_score) as day_avg
        FROM ratings
        WHERE DATE(rated_at) >= ?
        GROUP BY DATE(rated_at)
    """, (dates[0],)).fetchall()
    
    trend_dict = {r['rate_date']: round(r['day_avg'], 1) for r in trend_rows}
    aits_trend = [{"date": d, "score": trend_dict.get(d, round(overall_aits, 1))} for d in dates]
    
    # Category Analytics
    cat_rows = conn.execute("""
        SELECT m.category, AVG(r.aits_score) as cat_avg, COUNT(r.rating_id) as count
        FROM messages m
        JOIN ratings r ON m.message_id = r.message_id
        GROUP BY m.category
    """).fetchall()
    
    category_analytics = []
    for r in cat_rows:
        avg = round(r['cat_avg'], 1)
        color = '#1D9E75' if avg >= 7.0 else ('#BA7517' if avg >= 5.0 else '#A32D2D')
        category_analytics.append({
            "category": r['category'],
            "score": avg,
            "count": r['count'],
            "color": color
        })
        
    # Risk Alerts (Messages with average AITS < 5.0)
    risk_rows = conn.execute("""
        SELECT m.message_id, m.title, m.category, m.hop_tier, m.published_at, AVG(r.aits_score) as avg_aits
        FROM messages m
        JOIN ratings r ON m.message_id = r.message_id
        GROUP BY m.message_id
        HAVING AVG(r.aits_score) < 5.0
        ORDER BY avg_aits ASC
    """).fetchall()
    
    risk_alerts = [{
        "message_id": r['message_id'],
        "title": r['title'],
        "category": r['category'],
        "hop_tier": r['hop_tier'],
        "aits_score": round(r['avg_aits'], 1),
        "published_at": r['published_at']
    } for r in risk_rows]
    
    # HOP Distribution
    hop_rows = conn.execute("""
        SELECT hop_tier, COUNT(*) as count FROM messages GROUP BY hop_tier
    """).fetchall()
    total_msgs = sum(r['count'] for r in hop_rows) or 1
    hop_distribution = []
    tier_colors = {"Tier A": "#2E6DA4", "Tier B": "#BA7517", "Tier C": "#A32D2D"}
    for r in hop_rows:
        hop_distribution.append({
            "tier": r['hop_tier'],
            "count": r['count'],
            "percentage": round((r['count'] / total_msgs) * 100, 1),
            "color": tier_colors.get(r['hop_tier'], '#1F3864')
        })
        
    # AI vs Human Split
    ai_rows = conn.execute("""
        SELECT ai_role, COUNT(*) as count FROM messages GROUP BY ai_role
    """).fetchall()
    ai_split = []
    role_colors = {"AI-Assisted": "#2E6DA4", "Human-Led": "#1D9E75"}
    for r in ai_rows:
        ai_split.append({
            "role": r['ai_role'],
            "count": r['count'],
            "percentage": round((r['count'] / total_msgs) * 100, 1),
            "color": role_colors.get(r['ai_role'], '#2E6DA4')
        })
        
    # Reaction Snapshot (Word frequency count)
    all_reactions_rows = conn.execute("SELECT reactions FROM ratings WHERE reactions IS NOT NULL AND reactions != ''").fetchall()
    reaction_counts = {}
    for r in all_reactions_rows:
        tags = [t.strip() for t in r['reactions'].split(',') if t.strip()]
        for tag in tags:
            reaction_counts[tag] = reaction_counts.get(tag, 0) + 1
            
    reaction_snapshot = [{"tag": k, "count": v} for k, v in sorted(reaction_counts.items(), key=lambda x: x[1], reverse=True)]
    
    conn.close()
    
    return jsonify({
        "kpis": {
            "overall_aits": overall_aits,
            "total_ratings": total_ratings,
            "flagged_count": flag_count
        },
        "aits_trend": aits_trend,
        "category_analytics": category_analytics,
        "risk_alerts": risk_alerts,
        "hop_distribution": hop_distribution,
        "ai_vs_human": ai_split,
        "reaction_snapshot": reaction_snapshot
    })

@app.route('/api/flags', methods=['GET'])
def get_flags():
    conn = get_db_connection()
    flags_rows = conn.execute("""
        SELECT f.flag_id, f.aits_at_flag, f.flagged_at, f.reviewed, f.reviewed_at,
               m.message_id, m.title, m.category, m.department, m.hop_tier, m.ai_role, m.published_at
        FROM flags f
        JOIN messages m ON f.message_id = m.message_id
        ORDER BY f.flagged_at DESC
    """).fetchall()
    
    result = [dict(r) for r in flags_rows]
    conn.close()
    return jsonify(result)

@app.route('/api/flags/<flag_id>/review', methods=['PATCH'])
def review_flag(flag_id):
    conn = get_db_connection()
    rev_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    cursor = conn.execute("""
        UPDATE flags SET reviewed = 1, reviewed_at = ? WHERE flag_id = ?
    """, (rev_time, flag_id))
    
    if cursor.rowcount == 0:
        conn.close()
        return jsonify({"error": "Flag not found"}), 404
        
    conn.commit()
    conn.close()
    return jsonify({"message": "Flag marked as reviewed", "reviewed_at": rev_time})

@app.route('/api/export/csv', methods=['GET'])
def export_csv():
    conn = get_db_connection()
    rows = conn.execute("""
        SELECT r.rating_id, r.message_id, m.title, m.department, m.category, m.hop_tier, m.ai_role,
               r.clarity, r.authenticity, r.actionability, r.aits_score, r.reactions, r.rated_at
        FROM ratings r
        JOIN messages m ON r.message_id = m.message_id
        ORDER BY r.rated_at DESC
    """).fetchall()
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Rating ID", "Message ID", "Message Title", "Department", "Category", 
        "HOP Tier", "AI Role", "Clarity (1-3)", "Authenticity (1-3)", 
        "Actionability (1-3)", "AITS Score (1-10)", "Reaction Tags", "Rated At"
    ])
    
    for r in rows:
        writer.writerow([
            r['rating_id'], r['message_id'], r['title'], r['department'], r['category'],
            r['hop_tier'], r['ai_role'], r['clarity'], r['authenticity'],
            r['actionability'], r['aits_score'], r['reactions'], r['rated_at']
        ])
        
    conn.close()
    
    response = make_response(output.getvalue())
    response.headers["Content-Disposition"] = "attachment; filename=aitgf_research_ratings_export.csv"
    response.headers["Content-type"] = "text/csv; charset=utf-8"
    return response

if __name__ == '__main__':
    # Initialize DB if not present
    if not os.path.exists(DB_PATH):
        print("Database not found. Initializing with sample data...")
        from seed import init_and_seed_db
        init_and_seed_db()
        
    app.run(host='0.0.0.0', port=5000, debug=True)
