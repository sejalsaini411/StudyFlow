# MongoDB Integration Guide

## Overview
Your StudyFlow project has been successfully configured to use MongoDB instead of SQLite. MongoDB is a NoSQL document database that provides flexible schema and better scalability.

## Quick Setup

### Option 1: Using Docker (Recommended)

If you have Docker installed, you can spin up MongoDB and Mongo Express (GUI) easily:

```bash
cd studyflow/backend
docker-compose up -d
```

This will start:
- **MongoDB** on `localhost:27017`
- **Mongo Express** (UI) on `localhost:8081`

To stop the services:
```bash
docker-compose down
```

### Option 2: Manual MongoDB Installation

1. **Install MongoDB Community**
   - Windows: Download from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
   - Mac: `brew install mongodb-community`
   - Linux: Follow [official installation guide](https://docs.mongodb.com/manual/administration/install-on-linux/)

2. **Start MongoDB service**
   - Windows: MongoDB should start automatically after installation
   - Mac/Linux: `brew services start mongodb-community` or `sudo systemctl start mongod`

3. **Verify connection**
   ```bash
   mongosh
   ```

## Backend Setup

### 1. Install Python Dependencies

```bash
cd studyflow/backend

# Create virtual environment (optional but recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install packages
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=studyflow

# Flask Configuration
FLASK_ENV=development
FLASK_DEBUG=True
```

For MongoDB with authentication (if needed):
```
MONGODB_URI=mongodb://username:password@localhost:27017
```

### 3. Run the Backend

```bash
python app.py
```

The server will start at `http://localhost:3001`

## Testing the Connection

Check the health endpoint to verify MongoDB is connected:

```bash
curl http://localhost:3001/api/health
```

Expected response:
```json
{
  "status": "ok",
  "database": "mongodb",
  "timestamp": "2026-06-27T10:30:00.123456"
}
```

## API Endpoints

All existing API endpoints remain the same:

```
GET    /api/{collection}           - List all documents
GET    /api/{collection}/<id>      - Get a specific document
POST   /api/{collection}           - Create a new document
PUT    /api/{collection}/<id>      - Update a document
DELETE /api/{collection}/<id>      - Delete a document
```

Collections available:
- subjects
- tasks
- notes
- study_sessions
- goals
- voice_notes
- chat_messages
- game_scores
- settings

## Key Differences from SQLite

### Document IDs
- **MongoDB**: Uses `_id` (ObjectId)
- **API Response**: Returns as `id` (string)
- Generated automatically on insert

### Data Types
- MongoDB supports flexible types: nested objects, arrays, etc.
- No strict schema enforcement like SQLite tables

### Indexes
Automatically created on common query fields:
- subject_id
- status
- game
- timestamp
- deadline
- played_at

## Mongo Express GUI (If Using Docker)

Access the MongoDB management interface at `http://localhost:8081`
- No authentication required by default
- Browse collections, documents, and execute queries

## Troubleshooting

### "Connection refused" error
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env` file
- Verify port 27017 is not blocked by firewall

### "Database not found" error
- MongoDB creates databases on first write automatically
- Try creating/updating any document

### Port already in use
- MongoDB default port: 27017
- Change in `.env`: `MONGODB_URI=mongodb://localhost:27018` (or another port)

## Backup & Restore

### Export all data
```bash
curl http://localhost:3001/api/export > backup.json
```

### Import data
```bash
curl -X POST http://localhost:3001/api/import \
  -H "Content-Type: application/json" \
  -d @backup.json
```

## Frontend Integration

No changes needed to frontend code! The API remains fully compatible.

## Additional Resources

- [MongoDB Official Docs](https://docs.mongodb.com/)
- [PyMongo Documentation](https://pymongo.readthedocs.io/)
- [MongoDB Shell](https://www.mongodb.com/docs/mongodb-shell/)
