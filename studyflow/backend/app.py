from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# MongoDB Configuration
MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017')
MONGODB_DB_NAME = os.getenv('MONGODB_DB_NAME', 'studyflow')

# Initialize MongoDB connection
try:
    client = MongoClient(MONGODB_URI)
    db = client[MONGODB_DB_NAME]
    print(f"Connected to MongoDB: {MONGODB_DB_NAME}")
except Exception as e:
    print(f"MongoDB connection error: {e}")
    raise

def get_db():
    return db

def init_db():
    """Initialize MongoDB collections with indexes"""
    collections = [
        'subjects', 'tasks', 'notes', 'study_sessions', 
        'goals', 'voice_notes', 'chat_messages', 'game_scores', 'settings'
    ]
    
    for collection_name in collections:
        if collection_name not in db.list_collection_names():
            db.create_collection(collection_name)
            print(f"Created collection: {collection_name}")
    
    # Create indexes for better query performance
    db['subjects'].create_index('name')
    db['tasks'].create_index('subject_id')
    db['tasks'].create_index('status')
    db['notes'].create_index('subject_id')
    db['study_sessions'].create_index('subject_id')
    db['study_sessions'].create_index('started_at')
    db['goals'].create_index('subject_id')
    db['goals'].create_index('deadline')
    db['voice_notes'].create_index('subject_id')
    db['chat_messages'].create_index('timestamp')
    db['game_scores'].create_index('game')
    db['game_scores'].create_index('subject_id')
    db['game_scores'].create_index('played_at')
    
    # Initialize default settings
    default_settings = {
        'pomodoroDuration': 25,
        'shortBreakDuration': 5,
        'longBreakDuration': 15,
        'longBreakInterval': 4,
        'theme': 'light',
        'aiPersonality': 'encouraging',
    }
    
    settings_coll = db['settings']
    for key, value in default_settings.items():
        settings_coll.update_one(
            {'_id': key},
            {'$set': {'value': value}},
            upsert=True
        )
    
    print("Database initialized successfully")

init_db()

def serialize_doc(doc):
    """Convert MongoDB document to JSON-serializable dict"""
    if doc is None:
        return None
    if isinstance(doc, list):
        return [serialize_doc(d) for d in doc]
    
    doc['id'] = str(doc.pop('_id', ''))
    for key, value in doc.items():
        if isinstance(value, ObjectId):
            doc[key] = str(value)
    return doc

# Generic CRUD routes
def make_routes(collection_name):
    def list_items():
        db = get_db()
        items = list(db[collection_name].find({}))
        return jsonify([serialize_doc(item) for item in items])

    def get_item(id):
        db = get_db()
        try:
            item = db[collection_name].find_one({'_id': ObjectId(id)})
        except:
            item = None
        
        if not item:
            return jsonify({'error': 'Not found'}), 404
        return jsonify(serialize_doc(item))

    def create_item():
        data = request.get_json() or {}
        data.pop('id', None)  # Remove id if present, MongoDB will generate _id
        
        db = get_db()
        result = db[collection_name].insert_one(data)
        
        # Return the created document with the new id
        created_doc = db[collection_name].find_one({'_id': result.inserted_id})
        return jsonify(serialize_doc(created_doc)), 201

    def update_item(id):
        data = request.get_json() or {}
        if not data:
            return jsonify({'error': 'No fields to update'}), 400
        
        data.pop('id', None)  # Don't allow id updates
        
        db = get_db()
        try:
            result = db[collection_name].update_one(
                {'_id': ObjectId(id)},
                {'$set': data}
            )
        except:
            return jsonify({'error': 'Invalid ID'}), 400
        
        if result.matched_count == 0:
            return jsonify({'error': 'Not found'}), 404
        
        updated_doc = db[collection_name].find_one({'_id': ObjectId(id)})
        return jsonify(serialize_doc(updated_doc))

    def delete_item(id):
        db = get_db()
        try:
            result = db[collection_name].delete_one({'_id': ObjectId(id)})
        except:
            return jsonify({'error': 'Invalid ID'}), 400
        
        if result.deleted_count == 0:
            return jsonify({'error': 'Not found'}), 404
        
        return jsonify({'success': True})
    
    # Assign unique endpoint names
    list_items.__name__ = f'list_{collection_name}'
    get_item.__name__ = f'get_{collection_name}'
    create_item.__name__ = f'create_{collection_name}'
    update_item.__name__ = f'update_{collection_name}'
    delete_item.__name__ = f'delete_{collection_name}'
    
    app.add_url_rule(f'/api/{collection_name}', f'list_{collection_name}', list_items, methods=['GET'])
    app.add_url_rule(f'/api/{collection_name}/<id>', f'get_{collection_name}', get_item, methods=['GET'])
    app.add_url_rule(f'/api/{collection_name}', f'create_{collection_name}', create_item, methods=['POST'])
    app.add_url_rule(f'/api/{collection_name}/<id>', f'update_{collection_name}', update_item, methods=['PUT'])
    app.add_url_rule(f'/api/{collection_name}/<id>', f'delete_{collection_name}', delete_item, methods=['DELETE'])

# Create routes for all collections
for table in ['subjects', 'tasks', 'notes', 'study_sessions', 'goals', 'voice_notes', 'chat_messages', 'game_scores']:
    make_routes(table)

# Settings routes
@app.route('/api/settings', methods=['GET'])
def get_settings():
    db = get_db()
    settings_docs = list(db['settings'].find({}))
    settings = {}
    
    for doc in settings_docs:
        key = doc['_id']
        value = doc.get('value')
        settings[key] = value
    
    return jsonify(settings)

@app.route('/api/settings', methods=['PUT'])
def update_settings():
    data = request.get_json() or {}
    db = get_db()
    
    for key, value in data.items():
        db['settings'].update_one(
            {'_id': key},
            {'$set': {'value': value}},
            upsert=True
        )
    
    return jsonify({'success': True})

# Export / Import
@app.route('/api/export', methods=['GET'])
def export_all():
    db = get_db()
    collections = ['subjects', 'tasks', 'notes', 'study_sessions', 'goals', 'voice_notes', 'chat_messages', 'game_scores']
    result = {}
    
    for collection_name in collections:
        docs = list(db[collection_name].find({}))
        result[collection_name] = [serialize_doc(doc) for doc in docs]
    
    # Export settings
    settings_docs = list(db['settings'].find({}))
    result['settings'] = {}
    for doc in settings_docs:
        result['settings'][doc['_id']] = doc.get('value')
    
    return jsonify(result)

@app.route('/api/import', methods=['POST'])
def import_all():
    data = request.get_json() or {}
    db = get_db()
    collections = ['subjects', 'tasks', 'notes', 'study_sessions', 'goals', 'voice_notes', 'chat_messages', 'game_scores']
    
    try:
        # Clear existing data
        for collection_name in collections:
            db[collection_name].delete_many({})
        
        # Import collection data
        for collection_name in collections:
            if collection_name in data and isinstance(data[collection_name], list):
                if data[collection_name]:
                    # Convert id field to _id
                    docs_to_insert = []
                    for item in data[collection_name]:
                        item_copy = item.copy()
                        if 'id' in item_copy:
                            try:
                                item_copy['_id'] = ObjectId(item_copy.pop('id'))
                            except:
                                pass
                        docs_to_insert.append(item_copy)
                    
                    if docs_to_insert:
                        db[collection_name].insert_many(docs_to_insert)
        
        # Import settings
        if 'settings' in data and isinstance(data['settings'], dict):
            for key, value in data['settings'].items():
                db['settings'].update_one(
                    {'_id': key},
                    {'$set': {'value': value}},
                    upsert=True
                )
        
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/health', methods=['GET'])
def health():
    try:
        db = get_db()
        db.client.admin.command('ping')
        return jsonify({
            'status': 'ok',
            'database': 'mongodb',
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e),
            'database': 'mongodb',
            'timestamp': datetime.now().isoformat()
        }), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Not found'}), 404

@app.errorhandler(500)
def server_error(error):
    return jsonify({'error': 'Server error'}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=3001, debug=False)
