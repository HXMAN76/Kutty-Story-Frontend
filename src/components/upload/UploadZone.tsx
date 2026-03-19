import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, File, X, Play, Clock, AlertCircle } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { Button } from '../ui/Button';

interface FileWithPreview {
  file: File;
  preview: string;
}

interface UploadZoneProps {
  onUpload: (file: File, options: { translate: boolean; target_lang: string; format: string }) => Promise<void>;
  isUploading: boolean;
  uploadProgress: number;
}

export const UploadZone = ({ onUpload, isUploading, uploadProgress }: UploadZoneProps) => {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState('hi');
  const [selectedFormat, setSelectedFormat] = useState('srt');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      const fileWithPreview: FileWithPreview = {
        file,
        preview: URL.createObjectURL(file)
      };

      setFiles([fileWithPreview]);
    }
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.mkv', '.avi', '.mov', '.webm']
    },
    maxFiles: 1,
    onDragEnter: () => setIsDragging(true),
    onDragLeave: () => setIsDragging(false)
  });

  const removeFile = () => {
    setFiles([]);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setUploadError(null);
    const options = {
      translate: true,
      target_lang: selectedLanguage,
      format: selectedFormat,
    };
    try {
      await onUpload(files[0].file, options);
      // Reset the form on success so the user can queue another video
      setFiles([]);
    } catch (err: any) {
      const rawDetail = err?.response?.data?.detail;
      const msg = Array.isArray(rawDetail)
        ? rawDetail.map((e: any) => e?.msg ?? JSON.stringify(e)).join('; ')
        : typeof rawDetail === 'object' && rawDetail !== null
          ? (rawDetail.msg ?? JSON.stringify(rawDetail))
          : rawDetail ?? err?.message ?? 'Upload failed';
      setUploadError(msg);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="card">
      <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
        <span style={{ width: '4px', height: '1.2em', background: 'var(--amber)', borderRadius: '2px', display: 'inline-block', flexShrink: 0 }} />
        Upload Video
      </h2>

      <div
        {...getRootProps()}
        className={`dropzone${isDragging ? ' dropzone--dragging' : ''}`}
      >
        <input {...getInputProps()} />
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="dropzone-content"
        >
          <div className="dropzone-icon-wrap">
            <Upload size={26} className="dropzone-icon" />
          </div>
          <div>
            <p className="dropzone-title">Drag &amp; drop your video here</p>
            <p className="dropzone-sub">or click to browse files</p>
            <p className="dropzone-formats">Supported: MP4, MKV, AVI, MOV, WebM</p>
          </div>
        </motion.div>
      </div>

      {files.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="file-preview"
        >
          <div className="file-row">
            <div className="file-name-group">
              <File size={20} className="file-icon" />
              <span className="file-name">{files[0].file.name}</span>
            </div>
            <button
              type="button"
              onClick={removeFile}
              className="icon-btn"
              aria-label="Remove file"
            >
              <X size={16} />
            </button>
          </div>

          <p className="file-meta">{formatFileSize(files[0].file.size)}</p>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Target Language</label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="form-select"
              >
                <option value="as">Assamese</option>
                <option value="bn">Bengali</option>
                <option value="gu">Gujarati</option>
                <option value="hi">Hindi</option>
                <option value="kn">Kannada</option>
                <option value="ml">Malayalam</option>
                <option value="mr">Marathi</option>
                <option value="or">Odia</option>
                <option value="pa">Punjabi</option>
                <option value="ta">Tamil</option>
                <option value="te">Telugu</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Subtitle Format</label>
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="form-select"
              >
                <option value="srt">SRT</option>
                <option value="vtt">VTT</option>
              </select>
            </div>
          </div>

          {isUploading && (
            <div className="progress-wrap">
              <div className="progress-header">
                <span>Uploading…</span>
                <span>{Math.round(uploadProgress)}%</span>
              </div>
              <div className="progress-track">
                <motion.div
                  className="progress-fill"
                  style={{ width: 0 }}
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          )}

          {uploadError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', marginBottom: '0.75rem' }} className="text-error">
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{uploadError}</span>
            </div>
          )}

          <Button
            onClick={handleUpload}
            disabled={isUploading}
            size="lg"
            className="btn--full"
          >
            {isUploading ? (
              <><Clock size={16} style={{ animation: 'spin 1s linear infinite' }} /><span>Uploading…</span></>
            ) : (
              <><Play size={16} /><span>Start Processing</span></>
            )}
          </Button>
        </motion.div>
      )}
    </div>
  );
};