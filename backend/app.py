from flask import Flask, jsonify, request
from flask_cors import CORS
import os
import json
from dotenv import load_dotenv
from google_drive_service import GoogleDriveService
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials

load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize Google Drive service
drive_service = None

# Get redirect URI from environment or use default
REDIRECT_URI = os.getenv('REDIRECT_URI', 'http://localhost:5173/auth/callback')


@app.route('/api/auth/url', methods=['GET'])
def get_auth_url():
    """Get Google OAuth URL for authentication"""
    try:
        from google.oauth2.credentials import Credentials
        from google.auth.transport.requests import Request
        from google_auth_oauthlib.flow import Flow

        flow = Flow.from_client_secrets_file(
            'credentials.json',
            scopes=['https://www.googleapis.com/auth/drive.readonly'],
            redirect_uri=REDIRECT_URI
        )

        auth_url, state = flow.authorization_url(access_type='offline', prompt='consent')

        return jsonify({
            'auth_url': auth_url,
            'state': state
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/auth/callback', methods=['POST'])
def auth_callback():
    """Handle OAuth callback"""
    try:
        from google_auth_oauthlib.flow import Flow

        code = request.json.get('code')
        state = request.json.get('state')

        flow = Flow.from_client_secrets_file(
            'credentials.json',
            scopes=['https://www.googleapis.com/auth/drive.readonly'],
            redirect_uri=REDIRECT_URI,
            state=state
        )

        flow.fetch_token(code=code)
        credentials = flow.credentials

        # Save credentials to file
        creds_data = {
            'token': credentials.token,
            'refresh_token': credentials.refresh_token,
            'token_uri': credentials.token_uri,
            'client_id': credentials.client_id,
            'client_secret': credentials.client_secret,
            'scopes': credentials.scopes
        }

        with open('token.json', 'w') as token_file:
            json.dump(creds_data, token_file)

        # Initialize drive service with new credentials
        global drive_service
        drive_service = GoogleDriveService(credentials)

        return jsonify({'success': True, 'message': 'Authenticated successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/auth/status', methods=['GET'])
def auth_status():
    """Check if user is authenticated"""
    try:
        if os.path.exists('token.json'):
            return jsonify({'authenticated': True})
        return jsonify({'authenticated': False})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/folders', methods=['GET'])
def get_folders():
    """Get all folders from Google Drive"""
    try:
        if not drive_service:
            return jsonify({'error': 'Not authenticated'}), 401

        folders = drive_service.get_folders()
        return jsonify({'folders': folders})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/images/<folder_id>', methods=['GET'])
def get_images(folder_id):
    """Get all images from a specific folder"""
    try:
        if not drive_service:
            return jsonify({'error': 'Not authenticated'}), 401

        images = drive_service.get_images_in_folder(folder_id)
        return jsonify({'images': images})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/image/<file_id>', methods=['GET'])
def get_image(file_id):
    """Get download URL for an image"""
    try:
        if not drive_service:
            return jsonify({'error': 'Not authenticated'}), 401

        download_url = drive_service.get_download_url(file_id)
        return jsonify({'download_url': download_url})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/image/<file_id>/stream', methods=['GET'])
def stream_image(file_id):
    """Stream image file from Google Drive"""
    try:
        if not drive_service:
            return jsonify({'error': 'Not authenticated'}), 401

        image_data = drive_service.get_file_content(file_id)
        if not image_data:
            return jsonify({'error': 'File not found'}), 404

        # Download the file
        from googleapiclient.http import MediaIoBaseDownload
        import io

        file_stream = io.BytesIO()
        downloader = MediaIoBaseDownload(file_stream, image_data)
        done = False
        while not done:
            status, done = downloader.next_chunk()

        file_stream.seek(0)
        return app.response_class(
            response=file_stream.getvalue(),
            mimetype='image/jpeg',
            headers={'Content-Disposition': f'inline; filename="{file_id}"'}
        )
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'ok'})


# Initialize Google Drive service if credentials exist
if os.path.exists('token.json'):
    try:
        with open('token.json', 'r') as f:
            creds_data = json.load(f)

        credentials = Credentials(
            token=creds_data['token'],
            refresh_token=creds_data['refresh_token'],
            token_uri=creds_data['token_uri'],
            client_id=creds_data['client_id'],
            client_secret=creds_data['client_secret'],
            scopes=creds_data['scopes']
        )
        drive_service = GoogleDriveService(credentials)
    except Exception as e:
        print(f"Error loading credentials: {e}")


if __name__ == '__main__':
    app.run(debug=True, port=5000)
