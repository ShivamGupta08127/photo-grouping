# Photo Grouping App

A modern web application that uses AI to extract metadata from photos and enables intelligent search capabilities. Built with Python (FastAPI), React, MongoDB, and pluggable AI models.

## Features

- 📸 **Photo Upload**: Upload images with drag-and-drop support
- 🤖 **AI-Powered Metadata Extraction**: Automatically extracts detailed metadata from photos using AI
- 🔍 **Smart Search**: Search photos by description, tags, location, objects, and more
- 🗄️ **MongoDB Storage**: Stores photo metadata in MongoDB
- 🔌 **Pluggable AI Models**: Easy to switch between different AI providers (OpenAI, CLIP, etc.)

## Tech Stack

- **Backend**: Python 3.8+, FastAPI
- **Frontend**: React 18, Vite
- **Database**: MongoDB
- **AI**: OpenAI GPT-4 Vision (pluggable with other models)

## Project Structure

```
photo-grouping/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── database.py             # MongoDB connection
│   ├── models.py               # Photo model
│   ├── ai_interface.py         # AI provider interface
│   ├── ai_providers/
│   │   ├── openai_provider.py  # OpenAI GPT-4 Vision provider
│   │   └── clip_provider.py    # CLIP provider (example)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PhotoUpload.jsx
│   │   │   ├── PhotoSearch.jsx
│   │   │   ├── PhotoGallery.jsx
│   │   │   └── PhotoCard.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Prerequisites

- Python 3.8 or higher
- Node.js 16+ and npm
- MongoDB (local or remote instance)
- OpenAI API key (for GPT-4 Vision)

## Setup Instructions

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On Windows (CMD):
# venv\Scripts\activate
# On macOS/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
# Windows (PowerShell):
Copy-Item env.example.txt .env
# Windows (CMD):
# copy env.example.txt .env
# macOS/Linux:
# cp env.example.txt .env

# Edit .env file and add your configuration:
# - MONGODB_URL (default: mongodb://localhost:27017)
# - MONGODB_DATABASE (default: photo_grouping)
# - OPENAI_API_KEY (required)
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
```

### 3. MongoDB Setup

Make sure MongoDB is running on your system:

```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud) and update MONGODB_URL in .env
```

## Running the Application

### Start Backend Server

```bash
cd backend
# Make sure virtual environment is activated
python main.py

# Or use uvicorn directly:
uvicorn main:app --reload --port 8000
```

Backend will run on `http://localhost:8000`

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

Frontend will run on `http://localhost:3000`

## Usage

1. **Upload Photos**: 
   - Click on the upload area or drag and drop an image
   - The photo will be uploaded and processed by AI to extract metadata

2. **Search Photos**:
   - Use the search bar to find photos by keywords
   - Search works across description, tags, location, objects, and other metadata

3. **View Details**:
   - Click on a photo card to expand and see full metadata
   - Click "More" to view all extracted information

4. **Delete Photos**:
   - Click the ✕ button on a photo to delete it

## API Endpoints

- `POST /api/photos/upload` - Upload a photo
- `GET /api/photos?query=<search>&limit=<n>&skip=<n>` - Search photos
- `GET /api/photos/{photo_id}` - Get a specific photo
- `DELETE /api/photos/{photo_id}` - Delete a photo
- `GET /api/health` - Health check

## Adding Custom AI Providers

To add a custom AI provider:

1. Create a new provider class in `backend/ai_providers/` that inherits from `AIModelProvider`
2. Implement the `extract_metadata` method
3. Update `backend/main.py` to use your provider:

```python
from ai_providers.your_provider import YourProvider

# Replace OpenAI provider
ai_provider = YourProvider()
ai_interface = AIModelInterface(ai_provider)
```

## Environment Variables

- `MONGODB_URL`: MongoDB connection string (default: `mongodb://localhost:27017`)
- `MONGODB_DATABASE`: Database name (default: `photo_grouping`)
- `OPENAI_API_KEY`: Your OpenAI API key (required for OpenAI provider)

## Development

### Backend Development

```bash
cd backend
uvicorn main:app --reload
```

### Frontend Development

```bash
cd frontend
npm run dev
```

## Production Deployment

1. Build frontend:
```bash
cd frontend
npm run build
```

2. Serve frontend files through FastAPI or a web server (nginx, etc.)

3. Configure environment variables in production

4. Use a production WSGI server like Gunicorn with Uvicorn workers:
```bash
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
```

## License

MIT License

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
