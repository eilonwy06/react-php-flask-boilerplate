from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from passlib.hash import bcrypt
db = SQLAlchemy()
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    is_admin = db.Column(db.Boolean, default=False)
    def set_password(self, pw): self.password_hash = bcrypt.hash(pw)
    def check_password(self, pw): return bcrypt.verify(pw, self.password_hash)
    def to_json(self): return {"id": self.id, "username": self.username, "is_admin": self.is_admin}
class Post(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    author_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    author = db.relationship('User')
    def to_json(self):
        return {"id": self.id, "title": self.title, "content": self.content,
                "created_at": self.created_at.isoformat(),
                "author": self.author.to_json() if self.author else None}
