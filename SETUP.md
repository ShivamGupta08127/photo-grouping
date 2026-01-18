# Quick Setup Guide

## Prerequisites

1. **Python 3.8+** - [Download](https://www.python.org/downloads/)
2. **Node.js 16+** - [Download](https://nodejs.org/)
3. **MongoDB** - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (cloud)
4. **OpenAI API Key** - Get one from [OpenAI](https://platform.openai.com/api-keys)

## Step-by-Step Setup

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# Windows (CMD):
# venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file from example
# Windows (PowerShell):
Copy-Item env.example.txt .env
# Windows (CMD):
# copy env.example.txt .env
# macOS/Linux:
# cp env.example.txt .env

# Edit .env file and add your OpenAI API key
# OPENAI_API_KEY=sk-your-key-here
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install
```

### 3. MongoDB Setup

**Option A: Local MongoDB**

```bash
# Start MongoDB service
# Windows (if installed as service):
net start MongoDB

# macOS (if using Homebrew):
brew services start mongodb-community

# Linux:
sudo systemctl start mongod
```

**Option B: MongoDB Atlas (Cloud)**

1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster (free tier available)
3. Get connection string
4. Update `MONGODB_URL` in `backend/.env`:
   ```
   MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/
   ```

### 4. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
# Make sure virtual environment is activated
python main.py
```

Backend runs on: http://localhost:8000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Frontend runs on: http://localhost:3000

### 5. Open in Browser

Open http://localhost:3000 in your browser.

## Troubleshooting

### MongoDB Connection Error

- Check if MongoDB is running: `mongosh` or `mongo`
- Verify `MONGODB_URL` in `.env` file
- For Atlas: Check network access settings

### OpenAI API Error

- Verify `OPENAI_API_KEY` in `.env` file
- Check API key is valid at [OpenAI Dashboard](https://platform.openai.com/api-keys)
- Ensure you have credits in your OpenAI account

### Port Already in Use

- Change port in `backend/main.py` (line 180) or `frontend/vite.config.js`
- Or stop the service using the port

### Image Upload Fails

- Check `backend/uploads` directory exists and is writable
- Verify file is a valid image format (JPG, PNG, GIF, WebP)

## Next Steps

1. Upload your first photo
2. Try searching with keywords
3. Explore the metadata extracted by AI
4. Check the MongoDB database to see stored metadata

## Production Deployment

For production:
1. Build frontend: `cd frontend && npm run build`
2. Use production WSGI server (Gunicorn, etc.)
3. Set up reverse proxy (Nginx, etc.)
4. Configure environment variables securely
5. Use cloud storage for uploaded images
