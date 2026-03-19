import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { api } from '../services/api';

export const useUpload = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const upload = useCallback(async (
    file: File,
    options: { translate: boolean; target_lang: string; format: string },
    onJobCreated?: (jobId: string) => void
  ): Promise<string> => {
    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      // Backend FastAPI param is named 'file': `file: UploadFile = File(...)`
      formData.append('file', file, file.name || 'video_file.mp4');

      const params = new URLSearchParams({
        translate: options.translate.toString(),
        target_lang: options.target_lang,
        format: options.format,
      });

      // Do NOT set Content-Type manually — axios sets it with the correct multipart boundary
      const response = await api.post(`/upload?${params}`, formData, {
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / (progressEvent.total || 1)
          );
          setUploadProgress(progress);
        },
      });

      const jobId: string = response.data?.job_id;
      toast.success('Video uploaded successfully', {
        description: `Job ${jobId} queued for processing.`,
        duration: 4000,
      });

      onJobCreated?.(jobId);
      return jobId;
    } catch (error: any) {
      const rawDetail = error?.response?.data?.detail;
      const msg = Array.isArray(rawDetail)
        ? rawDetail.map((e: any) => e?.msg ?? JSON.stringify(e)).join('; ')
        : typeof rawDetail === 'object' && rawDetail !== null
          ? (rawDetail.msg ?? JSON.stringify(rawDetail))
          : rawDetail ?? error?.message ?? 'Upload failed';
      toast.error('Upload failed', { description: msg, duration: 6000 });
      console.error('Upload error:', error);
      throw error;
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, []);

  return { upload, isUploading, uploadProgress };
};