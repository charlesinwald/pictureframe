# Google OAuth Setup Guide

## The Error: redirect_uri_mismatch

If you're seeing this error: **"Error 400: redirect_uri_mismatch"** or **"This app's request is invalid"**, it means the redirect URI in Google Cloud Console doesn't match what the app is using.

## Fix: Register the Correct Redirect URI

### Step 1: Go to Google Cloud Console

1. Visit: https://console.cloud.google.com/
2. Select your project (or create a new one)

### Step 2: Navigate to OAuth Credentials

1. Click **"APIs & Services"** in the left sidebar
2. Click **"Credentials"**
3. Find your OAuth 2.0 Client ID credential and click **Edit** (pencil icon)

### Step 3: Add the Redirect URI

1. Scroll down to **"Authorized redirect URIs"**
2. Click **"+ Add URI"**
3. Enter exactly: `http://localhost:3000/auth/callback`
4. Click **"Save"** at the bottom

### Step 4: Add as Test User (Important!)

1. Go back to **APIs & Services**
2. Click **"OAuth consent screen"** in the left sidebar
3. Scroll down to **"Test users"**
4. Click **"+ Add users"**
5. Enter your Gmail address (the one you're signing in with)
6. Click **"Add"**

### Step 5: Try Again

1. Close all browser windows for Google OAuth
2. Clear your browser cache/cookies (or use an incognito window)
3. Click "Sign in with Google" again

## Expected Behavior

After following these steps, when you click "Sign in with Google":

1. **Google login page opens** - Sign in with your Gmail account
2. **Permissions page** - Allow the app to access Google Drive
3. **Redirects back** - Browser redirects to `http://localhost:3000/auth/callback`
4. **Processing** - You'll see "Authenticating..." message
5. **Success** - You'll be redirected to folder selection

## For Production Deployment

When deploying to production (not localhost), update the redirect URI to match your domain:

- Change: `http://localhost:3000/auth/callback`
- To: `https://yourdomain.com/auth/callback`

And in your backend `.env`:
```
REDIRECT_URI=https://yourdomain.com/auth/callback
```

## Troubleshooting

### "Access blocked: PictureFrame has not completed the Google verification process"

This happens when your account isn't added as a test user.

**Fix**: Add your email as a test user in the OAuth consent screen (see Step 4 above)

### "Error 403: access_denied"

You might have declined permissions.

**Fix**: Clear cache and try again, this time click "Allow" when asked for permissions.

### Still getting redirect_uri_mismatch?

1. **Check exact URI**: Make sure you entered `http://localhost:3000/auth/callback` (not `http://localhost:5000/auth/callback`)
2. **Check for typos**: Spaces or typos matter!
3. **Save changes**: Make sure you clicked the Save button
4. **Refresh page**: Reload Google Cloud Console to confirm changes were saved
5. **Clear cache**: Use incognito window to clear cached OAuth data

## What These Settings Mean

| Setting | What It Does |
|---------|-------------|
| **Redirect URI** | Where Google sends the user after they authorize. MUST match exactly |
| **Test Users** | Accounts allowed to use this app while it's in development |
| **OAuth Consent Screen** | The permission prompt users see (you can customize this) |

## Files Involved

- Backend: `backend/app.py` - Uses redirect URI when creating auth URL
- Frontend: `frontend/src/components/AuthCallback.tsx` - Handles the redirect
- Frontend: `frontend/vite.config.ts` - Proxies API calls to backend

## Next Steps

Once OAuth is set up correctly:

1. Start the backend: `cd backend && python app.py`
2. Start the frontend: `cd frontend && npm run dev`
3. Open: http://localhost:3000
4. Click "Sign in with Google"
5. Complete the authorization flow
6. Select a folder with photos
7. Enjoy your slideshow!

## Still Having Issues?

1. Check that your `credentials.json` file is in the `backend/` directory
2. Make sure Python dependencies are installed: `pip install -r backend/requirements.txt`
3. Make sure Node dependencies are installed: `npm install` in `frontend/`
4. Check that Flask backend is running on port 5000
5. Check that frontend dev server is running on port 3000

For more help, see the main README.md file.
