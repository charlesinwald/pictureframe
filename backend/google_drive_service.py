from googleapiclient.discovery import build
from googleapiclient.errors import HttpError


class GoogleDriveService:
    """Service for interacting with Google Drive API"""

    SCOPES = ['https://www.googleapis.com/auth/drive.readonly']
    IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp']

    def __init__(self, credentials):
        """Initialize the Google Drive service with credentials"""
        self.service = build('drive', 'v3', credentials=credentials)
        self.credentials = credentials

    def get_folders(self):
        """Get all folders from Google Drive"""
        try:
            query = "mimeType='application/vnd.google-apps.folder' and trashed=false"
            results = self.service.files().list(
                q=query,
                spaces='drive',
                fields='files(id, name, createdTime)',
                pageSize=100
            ).execute()

            folders = results.get('files', [])
            return folders
        except HttpError as error:
            print(f'An error occurred: {error}')
            return []

    def get_images_in_folder(self, folder_id):
        """Get all images in a specific folder"""
        try:
            mime_types = ' or '.join([f"mimeType='{mime}'" for mime in self.IMAGE_MIME_TYPES])
            query = f"'{folder_id}' in parents and ({mime_types}) and trashed=false"

            results = self.service.files().list(
                q=query,
                spaces='drive',
                fields='files(id, name, mimeType, createdTime, webContentLink)',
                pageSize=1000
            ).execute()

            images = results.get('files', [])
            return images
        except HttpError as error:
            print(f'An error occurred: {error}')
            return []

    def get_download_url(self, file_id):
        """Get direct download URL for an image"""
        try:
            file_metadata = self.service.files().get(
                fileId=file_id,
                fields='webContentLink, downloadUrl'
            ).execute()

            # Return the direct download link
            # This works for images and will serve them with proper headers
            download_url = f"https://drive.google.com/uc?id={file_id}&export=download"
            return download_url
        except HttpError as error:
            print(f'An error occurred: {error}')
            return None

    def get_file_content(self, file_id):
        """Get file content directly"""
        try:
            request = self.service.files().get_media(fileId=file_id)
            return request
        except HttpError as error:
            print(f'An error occurred: {error}')
            return None
