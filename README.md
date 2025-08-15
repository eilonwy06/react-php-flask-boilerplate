# React + PHP + Flask + SQLite Blog (JWT)
A simple working React front-end + PHP middleware + Python/Flask back-end sample project. You are able to login and CRUD blogs with minimal UI.

## You could just create a React+Flask project without having to add PHP in between. That is completely unnecessary. Why do it?
Why not?

## What’s inside
- React (Vite) frontend (Home, Blog, Login, Admin)
- PHP middleware, controllers folder, CORS fixed
- Flask API with JWT + SQLite, seeds admin/admin and two posts

## Run
### Flask
```
cd flask-backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
### PHP
```
cd php-middleware
php -S 127.0.0.1:8000 -t .
```
### React
```
cd react-frontend
cp .env.example .env
npm install
npm run dev
```
Open http://127.0.0.1:5173
