# Quick Start Guide

Get your Digital Picture Frame running in 5 minutes!

## Step 1: Set Up Google Cloud (5 minutes)

1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google Drive API in "APIs & Services" > "Library"
4. Create OAuth credentials:
   - "Create Credentials" > "OAuth 2.0 Client ID" > "Web application"
   - Add redirect URI: `http://localhost:3000/auth/callback`
   - Download JSON and save as `backend/credentials.json`

## Step 2: Set Up Backend (2 minutes)

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Backend runs on: `http://localhost:5000`

## Step 3: Set Up Frontend (2 minutes)

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5000`

## Step 4: Use the App

1. Open `http://localhost:3000` in your browser
2. Click "Sign in with Google"
3. Select a folder with photos
4. Enjoy your slideshow!

## Common Issues

**"No images showing?"**
- Make sure folder has image files
- Click "Refresh Images" button

**"Authentication fails?"**
- Check credentials.json exists in backend/
- Verify redirect URI in Google Cloud Console

**"Can't connect to backend?"**
- Make sure `python app.py` is running on port 5000
- Check firewall settings

## Next Steps

- Customize slideshow interval in the UI
- Use arrow buttons to navigate manually
- Check [README.md](./README.md) for full documentation

## Environment Variables

For production, create a `.env` file in the backend directory:

```
FLASK_ENV=production
FLASK_APP=app.py
```

See `.env.example` for all options.

Enjoy your digital picture frame!
