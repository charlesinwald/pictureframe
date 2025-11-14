# Digital Picture Frame

A digital picture frame application that displays photos from Google Drive. Built with Python backend (Flask) and React + TypeScript frontend.

## Features

- **Google Drive Integration**: Browse and display photos from your Google Drive folders
- **Automated Slideshow**: Automatic image rotation with customizable intervals (2-30 seconds)
- **Responsive Design**: Works on desktop and mobile devices
- **Image Controls**: Manual next/previous navigation, play/pause controls
- **Easy Setup**: Simple OAuth authentication with Google

## Project Structure

```
pictureframe/
├── backend/                 # Python Flask backend
│   ├── app.py              # Main Flask application
│   ├── google_drive_service.py  # Google Drive API integration
│   ├── requirements.txt     # Python dependencies
│   └── .env.example         # Environment variables template
└── frontend/               # React + TypeScript frontend
    ├── src/
    │   ├── components/     # React components
    │   ├── App.tsx         # Main app component
    │   └── index.css       # Global styles
    ├── package.json        # Node dependencies
    └── vite.config.ts      # Vite configuration
```

## Prerequisites

- Python 3.8+
- Node.js 16+ and npm
- Google Cloud Project with Drive API enabled
- Google OAuth 2.0 credentials

## Setup Instructions

### 1. Google Cloud Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google Drive API:
   - Click "APIs & Services" > "Library"
   - Search for "Google Drive API"
   - Click "Enable"
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client ID"
   - Choose "Web application"
   - Add authorized redirect URIs:
     - `http://localhost:3000/auth/callback`
     - `http://localhost:5000/auth/callback` (if testing from backend)
   - Download the credentials JSON file

### 2. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Copy the OAuth credentials file:
   ```bash
   # Place your credentials.json file in the backend directory
   cp /path/to/credentials.json .
   ```

3. Create a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Copy environment file:
   ```bash
   cp .env.example .env
   ```

6. Run the backend server:
   ```bash
   python app.py
   ```
   The backend will start on `http://localhost:5000`

### 3. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```
   The frontend will start on `http://localhost:5000`

## Usage

1. **Authentication**: Click "Sign in with Google" to authorize the app to access your Google Drive
2. **Select Folder**: Choose a folder containing images from your Google Drive
3. **View Slideshow**: Images will automatically rotate through the selected folder
4. **Control Playback**:
   - Use arrow buttons (⬅️ ➡️) to navigate manually
   - Use pause/play button (⏸️ ▶️) to control slideshow
   - Change interval from dropdown (2-30 seconds)
   - Click "Refresh" to reload images from the folder

## API Endpoints

### Backend API (http://localhost:5000)

- `GET /api/auth/url` - Get Google OAuth URL
- `POST /api/auth/callback` - Handle OAuth callback
- `GET /api/auth/status` - Check authentication status
- `GET /api/folders` - List all folders in Google Drive
- `GET /api/images/<folder_id>` - Get images in a folder
- `GET /api/image/<file_id>` - Get image download URL
- `GET /api/health` - Health check

## Configuration

### Image Types Supported

The application supports the following image formats:
- JPEG (image/jpeg)
- PNG (image/png)
- GIF (image/gif)
- WebP (image/webp)
- BMP (image/bmp)

### Slideshow Intervals

Available slideshow intervals:
- 2 seconds
- 5 seconds (default)
- 10 seconds
- 15 seconds
- 30 seconds

## Building for Production

### Backend

The Flask backend can be deployed using gunicorn:
```bash
pip install gunicorn
gunicorn app:app
```

### Frontend

Build the React app for production:
```bash
npm run build
```

The optimized build will be in the `dist/` directory.

## Troubleshooting

### Authentication Issues
- Ensure `credentials.json` is in the backend directory
- Check that redirect URIs in Google Cloud Console match your deployment URLs
- Clear browser cookies and try again

### No Images Showing
- Verify that your Google Drive folder contains image files
- Check browser console for API errors
- Ensure the backend is running and accessible

### CORS Errors
- The backend has CORS enabled for localhost development
- For production, update CORS settings in `app.py`

## Development

### Backend
- Built with Flask 3.0.0
- Uses google-api-python-client for Drive API
- CORS enabled for localhost development

### Frontend
- Built with React 18 + TypeScript
- Uses Vite for fast development and build
- No external UI framework (pure CSS)

## License

This project is open source and available under the MIT License.

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review console logs for error messages
3. Ensure all prerequisites are installed
4. Verify Google Cloud configuration

## Future Enhancements

- [ ] Support for shared Google Drive folders
- [ ] Caching of images for faster loading
- [ ] Advanced slideshow effects (fade, transitions)
- [ ] Wallpaper mode for background display
- [ ] Scheduled slideshow times
- [ ] Multiple folder support in single slideshow
- [ ] Image filtering and tagging
- [ ] Integration with other cloud services
