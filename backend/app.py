from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flasgger import Swagger
import sqlite3, uuid, hashlib, jwt, datetime, os

app = Flask(__name__)
CORS(app, origins="*")
SECRET = 'GRS_SECRET_2024'
DB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'grievance.db')

UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'pdf', 'doc', 'docx'}
app.config['MAX_CONTENT_LENGTH'] = 10 * 1024 * 1024

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

swagger = Swagger(app, template={
    "swagger": "2.0",
    "info": {"title": "Grievance Redressal System API", "version": "1.0.0"},
    "basePath": "/",
})

# ── DATABASE ─────────────────────────────────────────
def get_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    db = get_db()

    db.execute('''CREATE TABLE IF NOT EXISTS users(
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        name     TEXT    DEFAULT "",
        email    TEXT    UNIQUE,
        password TEXT    DEFAULT "",
        mobile   TEXT    UNIQUE,
        role     TEXT    DEFAULT "citizen")''')

    db.execute('''CREATE TABLE IF NOT EXISTS tickets(
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        ticket_id    TEXT UNIQUE NOT NULL,
        title        TEXT NOT NULL,
        description  TEXT NOT NULL,
        category     TEXT DEFAULT "Complaint",
        priority     TEXT DEFAULT "Medium",
        status       TEXT DEFAULT "Open",
        user_id      INTEGER,
        user_name    TEXT DEFAULT "",
        user_email   TEXT DEFAULT "",
        user_mobile  TEXT DEFAULT "",
        is_anonymous INTEGER DEFAULT 0,
        admin_remark TEXT DEFAULT "",
        file_name    TEXT DEFAULT "",
        file_path    TEXT DEFAULT "",
        created_at   TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at   TEXT DEFAULT CURRENT_TIMESTAMP)''')

    # Admin
    try:
        db.execute("INSERT INTO users(name,email,password,mobile,role) VALUES(?,?,?,?,?)",
            ('Admin','admin@grievance.com',
             hashlib.sha256(b'admin123').hexdigest(),'9999999999','admin'))
    except: pass

    # Demo users - full details
    for name,email,mobile in [
        ('Ramesh Kumar','ramesh@gmail.com','9876543210'),
        ('Sunita Devi', 'sunita@gmail.com','9876543211'),
    ]:
        try:
            db.execute("INSERT INTO users(name,email,password,mobile) VALUES(?,?,?,?)",
                (name,email,hashlib.sha256(b'pass123').hexdigest(),mobile))
        except: pass

    # Demo user - mobile only
    try:
        db.execute("INSERT INTO users(name,mobile,role) VALUES(?,?,?)",
            ('Mobile User','9876543212','citizen'))
    except: pass

    db.commit()

    # Sample tickets
    if db.execute("SELECT COUNT(*) FROM tickets").fetchone()[0] == 0:
        samples = [
            ('GRV-A1B2C3D4','Road has large potholes near market','The main road near Subzi Mandi has very large potholes causing accidents. Urgent repair needed.','Complaint','High','Open','Ramesh Kumar','ramesh@gmail.com','9876543210',0,'',10),
            ('GRV-E5F6G7H8','Water supply not coming for 3 days','No water supply in Ward No. 5 for last 3 days. Over 200 families facing difficulty.','Complaint','High','In Progress','Sunita Devi','sunita@gmail.com','9876543211',0,'Our team is working on pipeline repair.',9),
            ('GRV-I9J0K1L2','Request for birth certificate','I need birth certificate for school admission. Please guide on process.','Request','Medium','Resolved','Ramesh Kumar','ramesh@gmail.com','9876543210',0,'Please visit Municipal Office with Aadhaar card.',8),
            ('GRV-M3N4O5P6','Street light not working in lane','Street light in Gali No. 7 not working for 2 weeks. Night safety at risk.','Complaint','Medium','Open','Sunita Devi','sunita@gmail.com','9876543211',0,'',7),
            ('GRV-Q7R8S9T0','Query about ration card renewal','My ration card expires next month. Want to know process for renewal.','Query','Low','Resolved','','','9876543212',0,'Renewal at nearest PDS office with Aadhaar.',6),
            ('GRV-U1V2W3X4','Garbage not collected for 5 days','Garbage van not come to our area for 5 days. Serious hygiene issue.','Complaint','High','In Progress','','','',1,'Sanitation team dispatched.',5),
            ('GRV-Y5Z6A7B8','Electricity bill amount is incorrect','My electricity bill shows Rs.4500 but usage was very less.','Complaint','Medium','Open','Ramesh Kumar','ramesh@gmail.com','9876543210',0,'',4),
            ('GRV-C9D0E1F2','Need help with pension application','I am senior citizen and need help filling old age pension form.','Support','Medium','Open','','','',1,'',3),
            ('GRV-G3H4I5J6','Park near school is very dirty','Public park near Government School full of garbage and swings broken.','Complaint','Low','Closed','Sunita Devi','sunita@gmail.com','9876543211',0,'Park cleaned and swings repaired.',2),
            ('GRV-K7L8M9N0','Drain blocked causing flooding','Main drain near Ambedkar Chowk blocked. During rain water enters houses.','Complaint','High','Open','','','9876543212',0,'',1),
        ]
        for (tid,title,desc,cat,pri,status,uname,uemail,umobile,anon,remark,days) in samples:
            dt = (datetime.datetime.now()-datetime.timedelta(days=days)).strftime('%Y-%m-%d %H:%M:%S')
            db.execute('''INSERT INTO tickets(ticket_id,title,description,category,priority,
                status,user_name,user_email,user_mobile,is_anonymous,admin_remark,created_at,updated_at)
                VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)''',
                (tid,title,desc,cat,pri,status,uname,uemail,umobile,anon,remark,dt,dt))
        db.commit()
        print("✅ 10 sample tickets inserted!")
    db.close()

def mk_token(uid, role, name=''):
    return jwt.encode(
        {'uid':uid,'role':role,'name':name,
         'exp':datetime.datetime.utcnow()+datetime.timedelta(hours=24)},
        SECRET, algorithm='HS256')

def chk_token():
    h = request.headers.get('Authorization','')
    if not h.startswith('Bearer '): return None
    try: return jwt.decode(h[7:], SECRET, algorithms=['HS256'])
    except: return None

def classify(title, desc):
    t = (title+' '+desc).lower()
    if any(w in t for w in ['complaint','issue','problem','wrong','broken','not working',
        'dirty','blocked','kharab','pothole','garbage','sewage','damage']): return 'Complaint'
    if any(w in t for w in ['query','question','how','what','when','where','information','know']): return 'Query'
    if any(w in t for w in ['support','help','assist','guidance']): return 'Support'
    if any(w in t for w in ['request','apply','certificate','document','application','form']): return 'Request'
    return 'Complaint'

def get_priority(title, desc):
    t = (title+' '+desc).lower()
    hi = ['urgent','emergency','critical','danger','hospital','accident','flood','fire','no water','3 days','5 days','death','serious']
    lo = ['minor','small','suggest','feedback','general','slowly']
    if any(w in t for w in hi): return 'High'
    if any(w in t for w in lo): return 'Low'
    return 'Medium'

# ── AUTH ROUTES ───────────────────────────────────────

@app.route('/api/register', methods=['POST'])
def register():
    """Register - Full details OR sirf Mobile number
    ---
    tags: [Auth]
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            name:     {type: string}
            email:    {type: string}
            password: {type: string}
            mobile:   {type: string}
            register_type: {type: string, enum: [full, mobile_only]}
    responses:
      201: {description: Registered}
      400: {description: Error}
    """
    d = request.json or {}
    register_type = d.get('register_type', 'full')

    # ── MOBILE ONLY REGISTER ──
    if register_type == 'mobile_only':
        mobile = d.get('mobile','').strip()
        if not mobile or not mobile.isdigit() or len(mobile) != 10:
            return jsonify({'error': 'Valid 10-digit mobile number required'}), 400
        db = get_db()
        try:
            db.execute("INSERT INTO users(mobile) VALUES(?)", (mobile,))
            db.commit()
            uid = db.execute("SELECT id FROM users WHERE mobile=?", (mobile,)).fetchone()['id']
            db.close()
            return jsonify({
                'token': mk_token(uid, 'citizen', f'User-{mobile[-4:]}'),
                'role': 'citizen',
                'name': f'User-{mobile[-4:]}'
            }), 201
        except:
            db.close()
            return jsonify({'error': 'Mobile number already registered'}), 400

    # ── FULL REGISTER ──
    name   = d.get('name','').strip()
    email  = d.get('email','').strip()
    pw     = d.get('password','')
    mobile = d.get('mobile','').strip()

    if not name or not email or not pw:
        return jsonify({'error': 'Name, Email and Password required'}), 400
    if mobile and (not mobile.isdigit() or len(mobile) != 10):
        return jsonify({'error': 'Mobile number must be 10 digits'}), 400

    db = get_db()
    try:
        db.execute("INSERT INTO users(name,email,password,mobile) VALUES(?,?,?,?)",
            (name, email, hashlib.sha256(pw.encode()).hexdigest(), mobile or None))
        db.commit()
        uid = db.execute("SELECT id FROM users WHERE email=?", (email,)).fetchone()['id']
        db.close()
        return jsonify({'token': mk_token(uid,'citizen',name), 'role':'citizen', 'name':name}), 201
    except Exception as ex:
        db.close()
        err_msg = str(ex)
        if 'email' in err_msg.lower():
            return jsonify({'error': 'Email already registered'}), 400
        if 'mobile' in err_msg.lower():
            return jsonify({'error': 'Mobile number already registered'}), 400
        return jsonify({'error': 'Registration failed'}), 400


@app.route('/api/login', methods=['POST'])
def login():
    """Login with email OR mobile number
    ---
    tags: [Auth]
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            email:    {type: string, example: admin@grievance.com}
            mobile:   {type: string, example: 9876543210}
            password: {type: string, example: admin123}
    responses:
      200: {description: Login successful}
      401: {description: Invalid credentials}
    """
    d       = request.json or {}
    email   = d.get('email','').strip()
    mobile  = d.get('mobile','').strip()
    pw      = d.get('password','')
    pw_hash = hashlib.sha256(pw.encode()).hexdigest() if pw else ''

    db = get_db()
    u  = None

    # Mobile-only login (no password)
    if mobile and not pw:
        u = db.execute(
            "SELECT * FROM users WHERE mobile=? AND (password='' OR password IS NULL)",
            (mobile,)).fetchone()

    # Email login
    if not u and email and pw:
        u = db.execute(
            "SELECT * FROM users WHERE email=? AND password=?",
            (email, pw_hash)).fetchone()

    # Mobile + password login
    if not u and mobile and pw:
        u = db.execute(
            "SELECT * FROM users WHERE mobile=? AND password=?",
            (mobile, pw_hash)).fetchone()

    db.close()
    if not u:
        return jsonify({'error': 'Invalid credentials. Check details and try again.'}), 401

    name = u['name'] or f"User-{u['mobile'][-4:]}" if u['mobile'] else 'User'
    return jsonify({'token': mk_token(u['id'], u['role'], name), 'role': u['role'], 'name': name})


# ── TICKET ROUTES ─────────────────────────────────────
@app.route('/api/tickets', methods=['POST'])
def create_ticket():
    """Submit ticket with optional file
    ---
    tags: [Tickets]
    consumes: [multipart/form-data]
    parameters:
      - {in: formData, name: title, type: string, required: true}
      - {in: formData, name: description, type: string, required: true}
      - {in: formData, name: is_anonymous, type: boolean}
      - {in: formData, name: file, type: file}
    responses:
      201: {description: Ticket submitted}
    """
    if request.content_type and 'multipart' in request.content_type:
        title = request.form.get('title','').strip()
        desc  = request.form.get('description','').strip()
        anon  = request.form.get('is_anonymous','false').lower() == 'true'
    else:
        d     = request.json or {}
        title = d.get('title','').strip()
        desc  = d.get('description','').strip()
        anon  = d.get('is_anonymous', False)

    if not title or not desc:
        return jsonify({'error':'Title and description required'}), 400

    tid = 'GRV-'+str(uuid.uuid4())[:8].upper()
    cat = classify(title,desc)
    pri = get_priority(title,desc)

    uid=None; uname=''; uemail=''; umobile=''
    p = chk_token()
    if p and not anon:
        uid = p['uid']
        db2 = get_db()
        u = db2.execute("SELECT name,email,mobile FROM users WHERE id=?", (uid,)).fetchone()
        db2.close()
        if u:
            uname   = u['name']   or ''
            uemail  = u['email']  or ''
            umobile = u['mobile'] or ''

    file_name=''; file_path=''
    if 'file' in request.files:
        file = request.files['file']
        if file and file.filename and allowed_file(file.filename):
            ext = file.filename.rsplit('.',1)[1].lower()
            safe_name = f"{tid}.{ext}"
            file.save(os.path.join(UPLOAD_FOLDER, safe_name))
            file_name = file.filename
            file_path = safe_name

    db = get_db()
    db.execute('''INSERT INTO tickets(ticket_id,title,description,category,priority,
        user_id,user_name,user_email,user_mobile,is_anonymous,file_name,file_path)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?)''',
        (tid,title,desc,cat,pri,uid,uname,uemail,umobile,1 if anon else 0,file_name,file_path))
    db.commit(); db.close()
    return jsonify({'ticket_id':tid,'category':cat,'priority':pri,'message':'Submitted!'}), 201

@app.route('/api/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)

@app.route('/api/tickets/track', methods=['GET'])
def track():
    """Track ticket by ID
    ---
    tags: [Tickets]
    parameters:
      - {in: query, name: ticket_id, type: string, required: true}
    responses:
      200: {description: Ticket details}
      404: {description: Not found}
    """
    tid = request.args.get('ticket_id','').strip().upper()
    if not tid: return jsonify({'error':'Ticket ID required'}), 400
    db=get_db(); t=db.execute("SELECT * FROM tickets WHERE ticket_id=?",(tid,)).fetchone(); db.close()
    if not t: return jsonify({'error':'Ticket not found. Please check the Ticket ID.'}), 404
    return jsonify(dict(t))

@app.route('/api/my-tickets', methods=['GET'])
def my_tickets():
    """My tickets
    ---
    tags: [Tickets]
    responses:
      200: {description: My tickets}
      401: {description: Unauthorized}
    """
    p=chk_token()
    if not p: return jsonify({'error':'Unauthorized'}), 401
    db=get_db()
    rows=db.execute("SELECT * FROM tickets WHERE user_id=? ORDER BY created_at DESC",(p['uid'],)).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

# ── ADMIN ROUTES ──────────────────────────────────────
@app.route('/api/admin/tickets', methods=['GET'])
def admin_tickets():
    """All tickets (Admin)
    ---
    tags: [Admin]
    responses:
      200: {description: All tickets}
      403: {description: Admin only}
    """
    p=chk_token()
    if not p or p['role']!='admin': return jsonify({'error':'Admin only'}), 403
    sf=request.args.get('status','')
    db=get_db()
    if sf: rows=db.execute("SELECT * FROM tickets WHERE status=? ORDER BY created_at DESC",(sf,)).fetchall()
    else:  rows=db.execute("SELECT * FROM tickets ORDER BY created_at DESC").fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@app.route('/api/admin/tickets/<int:tid>', methods=['PUT'])
def update_ticket(tid):
    """Update ticket (Admin)
    ---
    tags: [Admin]
    parameters:
      - {in: path, name: tid, type: integer, required: true}
      - in: body
        name: body
        schema:
          type: object
          properties:
            status: {type: string}
            category: {type: string}
            priority: {type: string}
            admin_remark: {type: string}
    responses:
      200: {description: Updated}
      403: {description: Admin only}
    """
    p=chk_token()
    if not p or p['role']!='admin': return jsonify({'error':'Admin only'}), 403
    d=request.json or {}
    db=get_db()
    db.execute('''UPDATE tickets SET status=?,admin_remark=?,category=?,priority=?,
        updated_at=CURRENT_TIMESTAMP WHERE id=?''',
        (d.get('status'),d.get('admin_remark',''),d.get('category'),d.get('priority'),tid))
    db.commit(); db.close()
    return jsonify({'message':'Updated successfully'})

@app.route('/api/admin/stats', methods=['GET'])
def stats():
    """Dashboard stats (Admin)
    ---
    tags: [Admin]
    responses:
      200: {description: Stats}
      403: {description: Admin only}
    """
    p=chk_token()
    if not p or p['role']!='admin': return jsonify({'error':'Admin only'}), 403
    db=get_db()
    def cnt(q,*a): return db.execute(q,a).fetchone()[0]
    r={
        'total':       cnt("SELECT COUNT(*) FROM tickets"),
        'open':        cnt("SELECT COUNT(*) FROM tickets WHERE status='Open'"),
        'in_progress': cnt("SELECT COUNT(*) FROM tickets WHERE status='In Progress'"),
        'resolved':    cnt("SELECT COUNT(*) FROM tickets WHERE status='Resolved'"),
        'closed':      cnt("SELECT COUNT(*) FROM tickets WHERE status='Closed'"),
        'high':        cnt("SELECT COUNT(*) FROM tickets WHERE priority='High'"),
    }
    db.close(); return jsonify(r)

if __name__=='__main__':
    init_db()
    print("\n"+"="*52)
    print("  ✅ Backend:  http://localhost:5000")
    print("  📄 Swagger:  http://127.0.0.1:5000/apidocs")
    print("  👤 Admin:    admin@grievance.com / admin123")
    print("  📋 10 sample tickets pre-loaded!")
    print("="*52+"\n")
    app.run(debug=True, port=5000)
