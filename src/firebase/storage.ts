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
 * - Para imagens: comprime e retorna base64 (~150KB) que é salvo direto no Firestore.
 *   Isso evita 100% dos erros de CORS do Firebase Storage em domínios Vercel!
 * - Para vídeos: tenta Firebase Storage com fallback.
 */
export const uploadFile = async (
  file: File,
  path: StoragePath,
  filename: string,
  onProgress?: (progress: number) => void
): Promise<string> => {
  // Se for imagem, usar base64 comprimido diretamente (evita CORS do Firebase Storage no Vercel)
  if (file.type.startsWith('image/')) {
    return await fileToBase64(file, onProgress);
  }

  // Para outros arquivos/vídeos: tenta Firebase Storage se configurado
  if (!isFirebaseConfigured) {
    return await fileToBase64(file, onProgress);
  }

  return new Promise((resolve) => {
    try {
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
          console.warn('Firebase Storage upload error, falling back to base64:', error);
          const fallbackUrl = await fileToBase64(file, onProgress);
          resolve(fallbackUrl);
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            resolve(downloadURL);
          } catch (error) {
            console.warn('getDownloadURL error, falling back to base64:', error);
            const fallbackUrl = await fileToBase64(file, onProgress);
            resolve(fallbackUrl);
          }
        }
      );
    } catch (err) {
      console.warn('Storage ref error, falling back to base64:', err);
      fileToBase64(file, onProgress).then(resolve);
    }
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
