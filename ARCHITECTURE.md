# Architecture Overview

## System Design

The Digital Picture Frame application follows a client-server architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│           User Browser (React Frontend)                 │
│  ┌──────────────────────────────────────────────────┐   │
│  │ React 18 Components with TypeScript              │   │
│  │ • AuthScreen (OAuth login)                       │   │
│  │ • FolderSelector (Browse folders)                │   │
│  │ • PictureFrame (Slideshow viewer)                │   │
│  └──────────────────────────────────────────────────┘   │
└──────────────┬──────────────────────────────────────────┘
               │ HTTP/REST API
               │
┌──────────────▼──────────────────────────────────────────┐
│        Flask Backend (Python Server)                    │
│  ┌──────────────────────────────────────────────────┐   │
│  │ Flask Application                                │   │
│  │ • OAuth2 Authentication                          │   │
│  │ • Google Drive Service Integration               │   │
│  │ • API Endpoints                                  │   │
│  └──────────────────────────────────────────────────┘   │
└──────────────┬──────────────────────────────────────────┘
               │ HTTPS/API calls
               │
┌──────────────▼──────────────────────────────────────────┐
│           Google APIs                                   │
│  • Google Drive API v3                                  │
│  • Google OAuth 2.0                                     │
└─────────────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Components

```
App (Main Container)
├── AuthScreen
│   └── Google OAuth Popup Handler
├── FolderSelector
│   ├── Folder Grid Display
│   └── Folder Card Components
└── PictureFrame
    ├── Image Display Area
    ├── Image Controls
    │   ├── Play/Pause
    │   ├── Previous/Next
    │   └── Interval Selector
    └── Image Info Display
```

### Backend Services

```
Flask Application (app.py)
├── Authentication Routes
│   ├── /api/auth/url (Get OAuth URL)
│   ├── /api/auth/callback (Handle callback)
│   └── /api/auth/status (Check auth status)
├── Folder Management Routes
│   ├── /api/folders (List all folders)
│   └── /api/images/<folder_id> (Get folder images)
├── Image Routes
│   └── /api/image/<file_id> (Get image URL)
└── Google Drive Service
    ├── Authentication Management
    ├── Folder Listing
    ├── Image Querying
    └── URL Generation
```

## Data Flow

### Authentication Flow

```
1. User clicks "Sign in with Google"
   ↓
2. Frontend requests auth URL from backend
   ↓
3. Backend returns Google OAuth URL
   ↓
4. Frontend opens OAuth popup
   ↓
5. User authorizes app in Google
   ↓
6. Google redirects to callback URL with auth code
   ↓
7. Frontend sends auth code to backend
   ↓
8. Backend exchanges code for access token
   ↓
9. Backend saves token (token.json)
   ↓
10. Frontend transitions to FolderSelector
```

### Image Display Flow

```
1. User selects a folder
   ↓
2. Frontend requests images from folder
   ↓
3. Backend queries Google Drive API
   ↓
4. Backend returns list of images
   ↓
5. Frontend displays first image
   ↓
6. Slideshow timer starts
   ↓
7. On interval, frontend displays next image
   ↓
8. Loop continues until user pauses or navigates
```

## Security Considerations

### Authentication
- **OAuth 2.0**: Secure token-based authentication with Google
- **Redirect URI**: Must match registered redirect URI in Google Cloud Console
- **Token Storage**: Access tokens saved in `token.json` (backend only)
- **Refresh Tokens**: Used to obtain new access tokens when expired

### Authorization
- **Scope**: `https://www.googleapis.com/auth/drive.readonly`
- **Read-Only**: Application only reads files, never modifies
- **User Folders**: Only access folders visible to authenticated user

### CORS
- **Development**: All origins allowed (localhost only)
- **Production**: Specify allowed origins to prevent unauthorized requests

## Performance Optimizations

### Frontend
- **Lazy Loading**: Images loaded on demand
- **State Management**: React hooks for efficient re-renders
- **CSS Modules**: Scoped styles to prevent conflicts
- **Vite Build**: Fast development server and optimized production build

### Backend
- **Caching**: Folder list cached in backend memory
- **Direct URLs**: Google Drive generates direct download links
- **CORS**: Headers set to avoid preflight requests when possible

### Image Delivery
- **Direct Links**: Uses Google Drive's download URL system
- **Native Format**: Images served in original format
- **Streaming**: Images streamed from Google Drive to browser

## API Response Format

### Folders Endpoint
```json
{
  "folders": [
    {
      "id": "folder_id_123",
      "name": "Vacation 2024",
      "createdTime": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### Images Endpoint
```json
{
  "images": [
    {
      "id": "file_id_456",
      "name": "photo1.jpg",
      "mimeType": "image/jpeg",
      "createdTime": "2024-01-15T10:30:00Z",
      "webContentLink": "..."
    }
  ]
}
```

### Image URL Endpoint
```json
{
  "download_url": "https://drive.google.com/uc?id=file_id&export=download"
}
```

## Technology Stack Details

### Frontend (React + TypeScript)
- **React 18**: Latest React with concurrent features
- **TypeScript**: Type safety and better IDE support
- **Vite**: Modern build tool with hot module replacement
- **CSS3**: Modern styling with gradients and animations

### Backend (Python + Flask)
- **Flask**: Lightweight web framework
- **Flask-CORS**: Cross-origin request handling
- **google-auth-oauthlib**: OAuth 2.0 implementation
- **google-api-python-client**: Google Drive API client
- **python-dotenv**: Environment variable management

## Deployment Architecture

### Development
```
localhost:3000 (Frontend - Vite dev server)
localhost:5000 (Backend - Flask dev server)
```

### Production
```
Frontend: Static files hosted on CDN or web server
Backend: Deployed on cloud platform (Heroku, AWS, GCP, etc.)
Database: Not required (stateless architecture)
Cache: Optional (Redis or similar)
```

## Error Handling

### Frontend
- **API Errors**: Displayed to user with error messages
- **Authentication Errors**: Redirect to login
- **Loading States**: Show spinner or loading message
- **Network Errors**: Display retry button

### Backend
- **OAuth Errors**: Return 401 Unauthorized
- **API Errors**: Return appropriate HTTP status codes
- **File Not Found**: Return 404 or empty response
- **Rate Limiting**: Handle Google Drive API quotas

## Scalability Considerations

### Current Limitations
- Single user per backend instance
- No database required
- Stateless (except for token.json)

### Future Scaling
- Multi-user support with user database
- Token refresh service
- Image caching layer
- Load balancing for backend
- CDN for frontend assets
- Distributed cache (Redis)

## File Organization

```
Backend (Python):
- app.py: Main Flask application
- google_drive_service.py: Drive API abstraction
- requirements.txt: Dependencies
- credentials.json: OAuth credentials (gitignored)
- token.json: User tokens (gitignored)

Frontend (React):
- src/App.tsx: Main component
- src/components/: Individual components
- src/components/*.css: Component styles
- package.json: Dependencies
- vite.config.ts: Build configuration
```

## Future Enhancement Areas

### Backend
- Database integration (PostgreSQL/MongoDB)
- Advanced caching (Redis)
- Webhook support for folder changes
- API rate limiting
- Logging system

### Frontend
- State management library (Redux/Zustand)
- Advanced animations (Framer Motion)
- PWA support (Service Worker)
- Offline functionality
- WebSocket for real-time updates

### Features
- Shared folders support
- Advanced filtering
- Search functionality
- Favorites/bookmarks
- Social sharing
- Analytics

## Monitoring & Debugging

### Backend
- Flask debug mode: `flask --debug`
- Logs: Output to console and optional file
- Health check: `/api/health` endpoint

### Frontend
- React DevTools extension
- Browser console for errors
- Network tab for API calls
- Local storage inspection

## Version History

- **v1.0.0** (Current)
  - Basic slideshow functionality
  - Google Drive integration
  - OAuth authentication
  - Multi-folder support
  - Responsive design

See README.md for usage and QUICKSTART.md for getting started.
