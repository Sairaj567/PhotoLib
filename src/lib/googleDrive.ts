import { google } from 'googleapis';

// Scope for reading and editing file properties
const SCOPES = ['https://www.googleapis.com/auth/drive'];

if (!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY || !process.env.GOOGLE_DRIVE_FOLDER_ID) {
  throw new Error('Missing Google Drive environment variables');
}

const auth = new google.auth.GoogleAuth({
  credentials: {
    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },
  scopes: SCOPES,
});

const drive = google.drive({ version: 'v3', auth });

// Debug logging
console.log('Initializing Google Drive client...');
console.log('Email:', process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL);
console.log('Key length:', process.env.GOOGLE_PRIVATE_KEY?.length);

export interface Photo {
  id: string;
  name: string;
  webViewLink: string;
  webContentLink: string;
  thumbnailLink: string;
  createdTime: string;
  imageMediaMetadata?: {
    time?: string;
    width?: number;
    height?: number;
  };
  properties?: {
    customDate?: string;
    caption?: string;
  };
}

// Cache interface
interface PhotoCache {
  data: Photo[];
  timestamp: number;
}

// Use global variable to persist cache across hot reloads in dev
declare global {
  var photoCache: PhotoCache | undefined;
}

const CACHE_TTL = 1000 * 60 * 60; // 1 hour

export async function listPhotos(): Promise<Photo[]> {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  
  if (!folderId) {
    console.error('GOOGLE_DRIVE_FOLDER_ID is not set');
    return [];
  }

  // Check cache
  const now = Date.now();
  if (global.photoCache && (now - global.photoCache.timestamp < CACHE_TTL)) {
    console.log(`Returning ${global.photoCache.data.length} photos from cache.`);
    return global.photoCache.data;
  }

  try {
    console.log(`Scanning folder: ${folderId}...`);
    const files = await getAllFilesRecursively(folderId);
    console.log(`Found ${files.length} photos. Caching results.`);
    
    // Update cache
    global.photoCache = {
      data: files,
      timestamp: now
    };
    
    return files;
  } catch (error) {
    console.error('Error fetching photos from Drive:', error);
    return [];
  }
}

async function getAllFilesRecursively(folderId: string): Promise<Photo[]> {
  // 1. Get photos in this folder
  const photoResPromise = drive.files.list({
    q: `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`,
    fields: 'files(id, name, webViewLink, webContentLink, thumbnailLink, createdTime, imageMediaMetadata, properties)',
    pageSize: 1000,
  });

  // 2. Get subfolders
  const folderResPromise = drive.files.list({
    q: `'${folderId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: 'files(id, name)',
    pageSize: 1000,
  });

  const [photoRes, folderRes] = await Promise.all([photoResPromise, folderResPromise]);
  
  let allPhotos = (photoRes.data.files as Photo[]) || [];
  const subfolders = folderRes.data.files;

  if (subfolders && subfolders.length > 0) {
    console.log(`Found ${subfolders.length} subfolders in ${folderId}. Fetching in parallel...`);
    
    // Fetch all subfolders in parallel
    const subFolderResults = await Promise.all(
      subfolders.map(folder => folder.id ? getAllFilesRecursively(folder.id) : Promise.resolve([]))
    );

    subFolderResults.forEach(photos => {
      allPhotos = [...allPhotos, ...photos];
    });
  }

  return allPhotos;
}

export async function getFileStream(fileId: string) {
  try {
    const response = await drive.files.get(
      { fileId, alt: 'media' },
      { responseType: 'stream' }
    );
    return response.data;
  } catch (error) {
    console.error('Error getting file stream:', error);
    throw error;
  }
}

export async function updatePhotoMetadata(fileId: string, metadata: { customDate?: string; caption?: string }) {
  try {
    await drive.files.update({
      fileId,
      requestBody: {
        properties: metadata,
      },
    });
    return true;
  } catch (error) {
    console.error('Error updating photo metadata:', error);
    return false;
  }
}
