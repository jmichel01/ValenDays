import { useState, useCallback } from 'react';
import { uploadFile, type StoragePath, generateFilename } from '../../firebase/storage';

interface UploadState {
  uploading: boolean;
  progress: number;
  error: string | null;
}

export const useMediaUpload = (storagePath: StoragePath) => {
  const [state, setState] = useState<UploadState>({
    uploading: false,
    progress: 0,
    error: null,
  });

  const upload = useCallback(
    async (file: File, prefix = 'file'): Promise<string | null> => {
      setState({ uploading: true, progress: 0, error: null });
      try {
        const filename = generateFilename(file, prefix);
        const url = await uploadFile(file, storagePath, filename, (p) => {
          setState((prev) => ({ ...prev, progress: Math.round(p) }));
        });
        setState({ uploading: false, progress: 100, error: null });
        return url;
      } catch (err) {
        const error = err instanceof Error ? err.message : 'Erro no upload';
        setState({ uploading: false, progress: 0, error });
        return null;
      }
    },
    [storagePath]
  );

  const uploadMultiple = useCallback(
    async (files: File[], prefix = 'file'): Promise<string[]> => {
      const urls: string[] = [];
      for (const file of files) {
        const url = await upload(file, prefix);
        if (url) urls.push(url);
      }
      return urls;
    },
    [upload]
  );

  return { ...state, upload, uploadMultiple };
};
