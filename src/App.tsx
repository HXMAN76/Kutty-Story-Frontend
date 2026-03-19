import { useState } from 'react';
import { Header } from './components/ui/Header';
import { UploadZone } from './components/upload/UploadZone';
import { JobsDashboard } from './components/jobs/JobsDashboard';
import { QuickTranslator } from './components/translator/QuickTranslator';
import { LocalVideoSubtitlePlayer } from './components/player/LocalVideoSubtitlePlayer';
import { useJobs } from './hooks/useJobs';
import { useUpload } from './hooks/useUpload';
import { useTranslate } from './hooks/useTranslate';
import { Toaster } from 'sonner';
import { fetchSubtitleText } from './services/api';

function App() {
  const [isTranslatorOpen, setIsTranslatorOpen] = useState(false);
  const [lastUploadedVideo, setLastUploadedVideo] = useState<File | null>(null);
  const [localSubtitleBlob, setLocalSubtitleBlob] = useState<Blob | null>(null);
  const [localSubtitleFilename, setLocalSubtitleFilename] = useState<string | null>(null);
  const { jobs, isLoading: jobsLoading, error: jobsError, refreshJobs } = useJobs();

  // Ensure jobs is always an array
  const jobsArray = jobs || [];
  const { upload, isUploading, uploadProgress } = useUpload();
  const { translate, isTranslating } = useTranslate();

  // After upload succeeds, immediately refresh the jobs list.
  // Re-throws on error so UploadZone's catch block shows the inline message.
  // Async rejections are safe — Button.tsx catches any unhandled promise.
  const handleUpload = async (
    file: File,
    options: { translate: boolean; target_lang: string; format: string }
  ) => {
    setLastUploadedVideo(file);
    await upload(file, options, () => {
      // Small delay so the backend has registered the job before we poll
      setTimeout(() => refreshJobs(), 500);
    });
  };

  const handlePreviewSubtitle = async (jobId: string, type: 'original' | 'translated') => {
    const { text, filename } = await fetchSubtitleText(jobId, type);
    const isVtt = filename.toLowerCase().endsWith('.vtt');
    const blob = new Blob([text], {
      type: isVtt ? 'text/vtt;charset=utf-8' : 'application/x-subrip;charset=utf-8',
    });
    setLocalSubtitleBlob(blob);
    setLocalSubtitleFilename(filename);
  };

  const clearLocalSubtitle = () => {
    setLocalSubtitleBlob(null);
    setLocalSubtitleFilename(null);
  };

  const clearLocalVideo = () => {
    setLastUploadedVideo(null);
    setLocalSubtitleBlob(null);
    setLocalSubtitleFilename(null);
  };

  const toggleTranslator = () => setIsTranslatorOpen((v) => !v);

  return (
    <div className="app-root">
      <Toaster position="top-right" richColors closeButton />

      <Header
        onToggleTranslator={toggleTranslator}
        isTranslatorOpen={isTranslatorOpen}
      />

      <main className="container main-content">
        <div className="main-grid">
          {/* Upload + Jobs column */}
          <div>
            <UploadZone
              onUpload={handleUpload}
              isUploading={isUploading}
              uploadProgress={uploadProgress}
            />

            <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <span style={{ width: '4px', height: '1.2em', background: 'var(--amber)', borderRadius: '2px', display: 'inline-block', flexShrink: 0 }} />
              Active Jobs
            </h2>

            {jobsLoading ? (
              <div className="skeleton-stack">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton skeleton-h32" />
                ))}
              </div>
            ) : jobsError ? (
              <p className="text-error">Error loading jobs: {jobsError}</p>
            ) : (
              <JobsDashboard jobs={jobsArray} onPreviewSubtitle={handlePreviewSubtitle} />
            )}

            <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <span style={{ width: '4px', height: '1.2em', background: 'var(--amber)', borderRadius: '2px', display: 'inline-block', flexShrink: 0 }} />
              Local Preview
            </h2>

            <LocalVideoSubtitlePlayer
              videoFile={lastUploadedVideo}
              subtitleBlob={localSubtitleBlob}
              subtitleFilename={localSubtitleFilename}
              onClearSubtitle={clearLocalSubtitle}
              onClearVideo={clearLocalVideo}
            />
          </div>

          {/* Translator column */}
          <div>
            <QuickTranslator
              isOpen={isTranslatorOpen}
              onClose={toggleTranslator}
              onTranslate={translate}
              isTranslating={isTranslating}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;