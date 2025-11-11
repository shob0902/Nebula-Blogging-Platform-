from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient, ReturnDocument
from bson import ObjectId
from datetime import datetime
import platform
import os
from dotenv import load_dotenv
import jwt
from datetime import timedelta
from werkzeug.security import generate_password_hash, check_password_hash
import logging

# Load environment variables from .env (if present)
load_dotenv()
logging.basicConfig(level=logging.INFO)

app = Flask(__name__)
CORS(app, resources={
    r"/api/*": {
        "origins": "*",
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})
app.logger.setLevel(logging.INFO)

# Handle preflight requests
@app.before_request
def handle_preflight():
    if request.method == 'OPTIONS':
        # Log preflight for debugging CORS issues
        app.logger.info(f"CORS preflight: origin={request.headers.get('Origin')} path={request.path}")
        response = app.response_class()
        response.headers.add('Access-Control-Allow-Origin', request.headers.get('Origin', '*'))
        response.headers.add('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        response.headers.add('Access-Control-Max-Age', '3600')
        return response

# MongoDB Configuration
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/')
client = MongoClient(MONGO_URI)
db = client['blog_database']
blogs_collection = db['blogs']
users_collection = db['users']

# Helper function to serialize MongoDB documents
def serialize_blog(blog):
    if not blog:
        return None

    created = blog.get('created_at')
    updated = blog.get('updated_at')

    return {
        'id': str(blog.get('_id')),
        'title': blog.get('title', ''),
        'content': blog.get('content', ''),
        'author': blog.get('author', ''),
        'tags': blog.get('tags', []),
        'user_id': str(blog.get('user_id')) if blog.get('user_id') else None,
        'created_at': created.isoformat() if hasattr(created, 'isoformat') else created,
        'updated_at': updated.isoformat() if hasattr(updated, 'isoformat') else updated
    }


def serialize_user(user):
    if not user:
        return None
    return {
        'id': str(user.get('_id')),
        'username': user.get('username')
    }

# CREATE - Add a new blog post
@app.route('/api/blogs', methods=['POST'])
def create_blog():
    try:
        data = request.get_json(silent=True)
        if not data:
            return jsonify({'error': 'Request body must be JSON'}), 400

        # Validation
        if not data.get('title') or not data.get('content') or not data.get('author'):
            return jsonify({'error': 'Title, content, and author are required'}), 400

        # Attach user info if provided via Authorization header
        auth_header = request.headers.get('Authorization')
        user_id = None
        username = data.get('author')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ', 1)[1]
            try:
                payload = jwt.decode(token, os.getenv('JWT_SECRET', 'secret'), algorithms=['HS256'])
                user_id = ObjectId(payload.get('user_id'))
                username = payload.get('username', username)
            except Exception:
                # ignore token errors here; we'll still allow anonymous posts
                user_id = None

        blog = {
            'title': data['title'],
            'content': data['content'],
            'author': username,
            'tags': data.get('tags', []),
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }
        if user_id:
            blog['user_id'] = user_id

        result = blogs_collection.insert_one(blog)
        blog['_id'] = result.inserted_id

        return jsonify({
            'message': 'Blog created successfully',
            'blog': serialize_blog(blog)
        }), 201

    except Exception as e:
        app.logger.exception('Error in register endpoint')
        return jsonify({'error': str(e)}), 500

# READ - Get all blog posts
@app.route('/api/blogs', methods=['GET'])
def get_all_blogs():
    try:
        # Get query parameters for filtering
        author = request.args.get('author')
        tag = request.args.get('tag')
        page = int(request.args.get('page', 1))
        per_page = int(request.args.get('per_page', 20))

        # If a user token is provided, return only that user's blogs by default
        query = {}
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer ') and not author:
            token = auth_header.split(' ', 1)[1]
            try:
                payload = jwt.decode(token, os.getenv('JWT_SECRET', 'secret'), algorithms=['HS256'])
                query['user_id'] = ObjectId(payload.get('user_id'))
            except Exception:
                # invalid token -> ignore and return public/all blogs
                pass

        if author:
            query['author'] = {'$regex': author, '$options': 'i'}
        if tag:
            query['tags'] = tag

        skip = (page - 1) * per_page if page > 0 else 0

        cursor = blogs_collection.find(query).sort('created_at', -1).skip(skip).limit(per_page)
        blogs = list(cursor)
        total = blogs_collection.count_documents(query)

        return jsonify({
            'blogs': [serialize_blog(blog) for blog in blogs],
            'count': len(blogs),
            'total': total,
            'page': page,
            'per_page': per_page
        }), 200

    except Exception as e:
        app.logger.exception('Error in login endpoint')
        return jsonify({'error': str(e)}), 500

# READ - Get a single blog post by ID
@app.route('/api/blogs/<blog_id>', methods=['GET'])
def get_blog(blog_id):
    try:
        if not ObjectId.is_valid(blog_id):
            return jsonify({'error': 'Invalid blog ID'}), 400

        blog = blogs_collection.find_one({'_id': ObjectId(blog_id)})

        if not blog:
            return jsonify({'error': 'Blog not found'}), 404

        return jsonify({'blog': serialize_blog(blog)}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# UPDATE - Update a blog post
@app.route('/api/blogs/<blog_id>', methods=['PUT'])
def update_blog(blog_id):
    try:
        if not ObjectId.is_valid(blog_id):
            return jsonify({'error': 'Invalid blog ID'}), 400

        data = request.get_json(silent=True)
        if not data:
            return jsonify({'error': 'Request body must be JSON'}), 400

    # Build update document
        update_fields = {}
        if 'title' in data:
            update_fields['title'] = data['title']
        if 'content' in data:
            update_fields['content'] = data['content']
        if 'author' in data:
            update_fields['author'] = data['author']
        if 'tags' in data:
            update_fields['tags'] = data['tags']

        if not update_fields:
            return jsonify({'error': 'No updatable fields provided'}), 400

        update_fields['updated_at'] = datetime.utcnow()

        # Ownership check: if blog belongs to a user, ensure the token matches
        existing = blogs_collection.find_one({'_id': ObjectId(blog_id)})
        if existing and existing.get('user_id'):
            auth_header = request.headers.get('Authorization')
            if not (auth_header and auth_header.startswith('Bearer ')):
                return jsonify({'error': 'authentication required to modify this blog'}), 403
            token = auth_header.split(' ', 1)[1]
            try:
                payload = jwt.decode(token, os.getenv('JWT_SECRET', 'secret'), algorithms=['HS256'])
                if str(existing.get('user_id')) != payload.get('user_id'):
                    return jsonify({'error': 'forbidden'}), 403
            except Exception:
                return jsonify({'error': 'invalid token'}), 401

        result = blogs_collection.find_one_and_update(
            {'_id': ObjectId(blog_id)},
            {'$set': update_fields},
            return_document=ReturnDocument.AFTER
        )

        if not result:
            return jsonify({'error': 'Blog not found'}), 404

        return jsonify({
            'message': 'Blog updated successfully',
            'blog': serialize_blog(result)
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

# DELETE - Delete a blog post
@app.route('/api/blogs/<blog_id>', methods=['DELETE'])
def delete_blog(blog_id):
    try:
        if not ObjectId.is_valid(blog_id):
            return jsonify({'error': 'Invalid blog ID'}), 400

        existing = blogs_collection.find_one({'_id': ObjectId(blog_id)})
        if not existing:
            return jsonify({'error': 'Blog not found'}), 404

        if existing.get('user_id'):
            auth_header = request.headers.get('Authorization')
            if not (auth_header and auth_header.startswith('Bearer ')):
                return jsonify({'error': 'authentication required to delete this blog'}), 403
            token = auth_header.split(' ', 1)[1]
            try:
                payload = jwt.decode(token, os.getenv('JWT_SECRET', 'secret'), algorithms=['HS256'])
                if str(existing.get('user_id')) != payload.get('user_id'):
                    return jsonify({'error': 'forbidden'}), 403
            except Exception:
                return jsonify({'error': 'invalid token'}), 401

        result = blogs_collection.delete_one({'_id': ObjectId(blog_id)})

        if result.deleted_count == 0:
            return jsonify({'error': 'Blog not found'}), 404

        return jsonify({'message': 'Blog deleted successfully'}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# --- Authentication endpoints ---
@app.route('/api/auth/register', methods=['POST'])
def register():
    try:
        data = request.get_json(silent=True)
        if not data:
            return jsonify({'error': 'Request body must be JSON'}), 400

        username = data.get('username')
        password = data.get('password')
        if not username or not password:
            return jsonify({'error': 'username and password are required'}), 400

        if users_collection.find_one({'username': username}):
            return jsonify({'error': 'username already taken'}), 400

        user = {
            'username': username,
            'password_hash': generate_password_hash(password),
            'created_at': datetime.utcnow()
        }
        result = users_collection.insert_one(user)
        user['_id'] = result.inserted_id

        return jsonify({'message': 'user created', 'user': serialize_user(user)}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/auth/login', methods=['POST'])
def login():
    try:
        data = request.get_json(silent=True)
        if not data:
            return jsonify({'error': 'Request body must be JSON'}), 400

        username = data.get('username')
        password = data.get('password')
        if not username or not password:
            return jsonify({'error': 'username and password are required'}), 400

        user = users_collection.find_one({'username': username})
        if not user:
            return jsonify({'error': 'invalid credentials'}), 401

        if not check_password_hash(user.get('password_hash', ''), password):
            return jsonify({'error': 'invalid credentials'}), 401

        payload = {
            'user_id': str(user['_id']),
            'username': user['username'],
            'exp': datetime.utcnow() + timedelta(hours=12)
        }
        token = jwt.encode(payload, os.getenv('JWT_SECRET', 'secret'), algorithm='HS256')

        return jsonify({'message': 'login successful', 'token': token, 'user': serialize_user(user)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health_check():
    try:
        # Check MongoDB connection
        client.admin.command('ping')
        return jsonify({
            'status': 'healthy',
            'database': 'connected'
        }), 200
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'error': str(e)
        }), 500


# Root - simple message so / doesn't return 404 when the frontend is served separately
@app.route('/', methods=['GET'])
def root_index():
    try:
        return jsonify({'message': 'NoSQL Blog API', 'health': '/api/health'}), 200
    except Exception:
        return 'NoSQL Blog API', 200

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    # Default to non-debug mode to avoid automatic reloader issues on Windows
    debug = os.getenv('FLASK_DEBUG', '0') != '0'

    # On Windows the reloader can sometimes cause OSError: [WinError 10038]
    # when using the debugger/watchdog. Disable the reloader on Windows
    # to avoid that problem while keeping debug logging when requested.
    use_reloader = False if (platform.system().lower() == 'windows' and debug) else debug

    app.run(host='0.0.0.0', port=port, debug=debug, use_reloader=use_reloader)