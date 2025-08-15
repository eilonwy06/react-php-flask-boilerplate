from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from models import db, User, Post
import os
def create_app():
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY','dev-secret')
    CORS(app, supports_credentials=True)
    db.init_app(app)
    JWTManager(app)

    @app.get('/test')
    def test(): return 'Flask is alive!'

    @app.post('/login')
    def login():
        data = request.get_json() or {}
        username = data.get('username','').strip()
        password = data.get('password','')
        if not username or not password:
            return jsonify({'message':'username and password required'}), 400
        u = User.query.filter_by(username=username).first()
        if not u or not u.check_password(password):
            return jsonify({'message':'invalid credentials'}), 401
        token = create_access_token(identity={'id':u.id,'username':u.username,'is_admin':u.is_admin})
        return jsonify({'token':token,'id':u.id,'username':u.username,'is_admin':u.is_admin})

    @app.get('/posts')
    def list_posts():
        posts = Post.query.order_by(Post.id.desc()).all()
        return jsonify([p.to_json() for p in posts])

    @app.post('/posts')
    @jwt_required()
    def create_post():
        data = request.get_json() or {}
        title = (data.get('title') or '').strip()
        content = (data.get('content') or '').strip()
        if not title or not content:
            return jsonify({'message':'title and content required'}), 400
        ident = get_jwt_identity() or {}
        uid = ident.get('id')
        p = Post(title=title, content=content, author_id=uid)
        db.session.add(p); db.session.commit()
        return jsonify(p.to_json()), 201

    @app.get('/posts/<int:pid>')
    def get_post(pid):
        p = Post.query.get_or_404(pid)
        return jsonify(p.to_json())

    @app.put('/posts/<int:pid>')
    @jwt_required()
    def update_post(pid):
        data = request.get_json() or {}
        p = Post.query.get_or_404(pid)
        ident = get_jwt_identity() or {}
        if not ident.get('is_admin'):
            return jsonify({'message':'admin only'}), 403
        p.title = data.get('title', p.title)
        p.content = data.get('content', p.content)
        db.session.commit()
        return jsonify(p.to_json())

    @app.delete('/posts/<int:pid>')
    @jwt_required()
    def delete_post(pid):
        p = Post.query.get_or_404(pid)
        ident = get_jwt_identity() or {}
        if not ident.get('is_admin'):
            return jsonify({'message':'admin only'}), 403
        db.session.delete(p); db.session.commit()
        return jsonify({'message':'deleted'})

    @app.get('/users')
    @jwt_required()
    def list_users():
        ident = get_jwt_identity() or {}
        if not ident.get('is_admin'): return jsonify({'message':'admin only'}), 403
        users = User.query.order_by(User.id.asc()).all()
        return jsonify([u.to_json() for u in users])

    @app.post('/users')
    @jwt_required()
    def create_user():
        ident = get_jwt_identity() or {}
        if not ident.get('is_admin'): return jsonify({'message':'admin only'}), 403
        data = request.get_json() or {}
        username = (data.get('username') or '').strip()
        password = (data.get('password') or '').strip()
        is_admin = bool(data.get('is_admin'))
        if not username or not password:
            return jsonify({'message':'username and password required'}), 400
        if User.query.filter_by(username=username).first():
            return jsonify({'message':'username taken'}), 409
        u = User(username=username, is_admin=is_admin)
        u.set_password(password)
        db.session.add(u); db.session.commit()
        return jsonify(u.to_json()), 201

    @app.put('/users/<int:uid>')
    @jwt_required()
    def update_user(uid):
        ident = get_jwt_identity() or {}
        if not ident.get('is_admin'): return jsonify({'message':'admin only'}), 403
        u = User.query.get_or_404(uid)
        data = request.get_json() or {}
        if 'username' in data: u.username = data['username']
        if 'password' in data and data['password']: u.set_password(data['password'])
        if 'is_admin' in data: u.is_admin = bool(data['is_admin'])
        db.session.commit()
        return jsonify(u.to_json())

    with app.app_context():
        db.create_all()
        created = False
        admin = User.query.filter_by(username='admin').first()
        if not admin:
            admin = User(username='admin', is_admin=True)
            admin.set_password('admin')
            db.session.add(admin)
            created = True
        if Post.query.count() == 0:
            p1 = Post(title='Welcome to the blog', content='This is the first pre-seeded post.', author_id=1)
            p2 = Post(title='Second post', content='You can see this without logging in.', author_id=1)
            db.session.add_all([p1,p2]); created = True
        if created: db.session.commit()
    return app
if __name__=='__main__':
    app = create_app()
    app.run(host='127.0.0.1', port=5000)