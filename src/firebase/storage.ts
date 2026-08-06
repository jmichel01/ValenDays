import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  type UploadTask,
} from 'firebase/storage';
import { storage } from './config';

export type StoragePath =
  | 'gallery/images'
  | 'gallery/videos'
  | 'letters/files'
  | 'surprises/files'
  | 'avatars';

export interface UploadProgress {
  progress: number;
  downloadURL: string | null;
  error: Error | null;
  task: UploadTask | null;
}

// Convert File to Base64 string for local fallback
const fileToBase64 = (file: File, onProgress?: (p: number) => void): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress?.(Math.round((e.loaded / e.total) * 100));
      }
    };
    reader.onload = () => {
      onProgress?.(100);
      resolve(reader.result as string);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

export const uploadFile = async (
  file: File,
  _path: StoragePath,
  _filename: string,
  onProgress?: (progress: number) => void
): Promise<string> => {
  // Convert File instantly locally for fast loading
  return await fileToBase64(file, onProgress);
};

export const deleteFile = async (url: string): Promise<void> => {
  try {
    if (url.startsWith('data:')) return; // local base64, nothing to delete on remote
    const fileRef = ref(storage, url);
    await deleteObject(fileRef);
  } catch {
    // Ignore error
  }
};

export const generateFilename = (file: File, prefix: string): string => {
  const ext = file.name.split('.').pop();
  return `${prefix}_${Date.now()}.${ext}`;
};
