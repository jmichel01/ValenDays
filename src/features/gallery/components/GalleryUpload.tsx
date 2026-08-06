import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Loader2, Image, Video, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../../shared/contexts/AuthContext';
import { useMediaUpload } from '../../../shared/hooks/useMediaUpload';
import { addGalleryItem } from '../services/gallery.service';
import { toast } from 'sonner';
import { Timestamp } from 'firebase/firestore';

interface GalleryUploadProps {
  onClose: () => void;
}

const ACCEPTED = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'video/mp4': ['.mp4'],
  'video/quicktime': ['.mov'],
};

const MAX_SIZE = 500 * 1024 * 1024; // 500MB

const GalleryUpload: React.FC<GalleryUploadProps> = ({ onClose }) => {
  const { user, profile } = useAuth();
  const [preview, setPreview] = useState<{ file: File; url: string; type: 'image' | 'video' } | null>(null);
  const [caption, setCaption] = useState('');
  const [saving, setSaving] = useState(false);
  const { upload, uploading, progress } = useMediaUpload(
    preview?.type === 'video' ? 'gallery/videos' : 'gallery/images'
  );

  const onDrop = useCallback((accepted: File[]) => {
    const file = accepted[0];
    if (!file) return;
    const type = file.type.startsWith('video') ? 'video' : 'image';
    const url = URL.createObjectURL(file);
    setPreview({ file, url, type });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxSize: MAX_SIZE,
    maxFiles: 1,
    onDropRejected: (rejections) => {
      const err = rejections[0]?.errors[0];
      if (err?.code === 'file-too-large') {
        toast.error('Arquivo muito grande. Máximo: 500MB');
      } else {
        toast.error('Formato não suportado');
      }
    },
  });

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => resolve(URL.createObjectURL(file));
      reader.readAsDataURL(file);
    });
  };

  const handleSave = async () => {
    if (!preview || !user || !caption.trim()) {
      toast.error('Adicione uma legenda antes de salvar');
      return;
    }
    setSaving(true);
    try {
      const mediaUrl = await fileToBase64(preview.file);

      addGalleryItem(
        {
          url: mediaUrl,
          type: preview.type,
          caption: caption.trim(),
          date: Timestamp.now(),
          author: user.uid,
          authorName: user.name ?? 'Você',
          favorite: false,
          likes: [],
          commentCount: 0,
        },
        user.uid
      );

      toast.success('Memória adicionada! ❤️');
      setSaving(false);
      onClose();
    } catch {
      toast.error('Erro ao salvar. Tente novamente.');
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {!preview ? (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
            isDragActive
              ? 'border-rose-400 bg-rose-500/10'
              : 'border-white/10 hover:border-white/20 hover:bg-white/5'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="mx-auto mb-3 text-white/30" size={36} />
          <p className="text-white/60 font-medium mb-1">
            {isDragActive ? 'Solte aqui!' : 'Arraste ou clique para escolher'}
          </p>
          <p className="text-white/30 text-xs">
            JPG, PNG, GIF, WebP, MP4, MOV — até 500MB
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Preview */}
          <div className="relative rounded-xl overflow-hidden bg-black/40 aspect-video">
            {preview.type === 'image' ? (
              <img src={preview.url} alt="preview" className="w-full h-full object-contain" />
            ) : (
              <video src={preview.url} className="w-full h-full" controls />
            )}
            <button
              onClick={() => setPreview(null)}
              className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
            >
              <X size={14} />
            </button>
            <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/60 rounded-full px-2 py-1">
              {preview.type === 'image' ? (
                <Image size={12} className="text-violet-400" />
              ) : (
                <Video size={12} className="text-sky-400" />
              )}
              <span className="text-white/80 text-xs capitalize">{preview.type === 'image' ? 'Foto' : 'Vídeo'}</span>
            </div>
          </div>

          {/* Caption */}
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Adicione uma legenda ❤️"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-rose-500/50 transition-colors"
          />

          {/* Upload Progress */}
          <AnimatePresence>
            {uploading && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-1"
              >
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-rose-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-white/40 text-xs text-right">{progress}%</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onClose}
          className="flex-1 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white hover:bg-white/5 text-sm font-medium transition-all"
        >
          Cancelar
        </button>
        {preview && (
          <button
            onClick={handleSave}
            disabled={saving || uploading || !caption.trim()}
            className="flex-1 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all flex items-center justify-center gap-2"
          >
            {saving || uploading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <CheckCircle2 size={16} />
            )}
            {saving ? 'Salvando...' : uploading ? `${progress}%` : 'Salvar memória'}
          </button>
        )}
      </div>
    </div>
  );
};

export default GalleryUpload;
