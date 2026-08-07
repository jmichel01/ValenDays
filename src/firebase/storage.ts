import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { storage, isFirebaseConfigured } from './config';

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
}

import { compressImage } from '../shared/utils/imageCompressor';

// Fallback: converte File em base64 comprimido (usado quando Firebase Storage não está configurado ou falha)
const fileToBase64 = async (file: File, onProgress?: (p: number) => void): Promise<string> => {
  onProgress?.(30);
  if (file.type.startsWith('image/')) {
    const compressed = await compressImage(file);
    onProgress?.(100);
    return compressed;
  }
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

/**
 * Upload de arquivo.
 * - Se Firebase Storage estiver configurado: faz upload real e retorna URL pública.
 * - Se não: converte para base64 (funciona apenas localmente).
 */
export const uploadFile = async (
  file: File,
  path: StoragePath,
  filename: string,
  onProgress?: (progress: number) => void
): Promise<string> => {
  // Se Firebase não está configurado, fallback para base64 local
  if (!isFirebaseConfigured) {
    console.warn('Firebase Storage não configurado. Usando base64 local (não compartilha entre dispositivos).');
    return await fileToBase64(file, onProgress);
  }

  // Upload real no Firebase Storage
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, `${path}/${filename}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = Math.round(
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100
        );
        onProgress?.(progress);
      },
      async (error) => {
        console.warn('Firebase Storage upload failed (permisssion/bucket issue), falling back to compressed base64:', error);
        try {
          const fallbackUrl = await fileToBase64(file, onProgress);
          resolve(fallbackUrl);
        } catch (e) {
          reject(e);
        }
      },
      async () => {
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadURL);
        } catch (error) {
          console.warn('getDownloadURL failed, falling back to compressed base64:', error);
          const fallbackUrl = await fileToBase64(file, onProgress);
          resolve(fallbackUrl);
        }
      }
    );
  });
};

export const deleteFile = async (url: string): Promise<void> => {
  try {
    // Se é base64, não há nada para deletar no Storage
    if (url.startsWith('data:')) return;
    if (!isFirebaseConfigured) return;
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
