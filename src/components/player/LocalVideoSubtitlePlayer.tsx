import { useEffect, useMemo, useState } from 'react';
import { PlayCircle, Trash2, FileText } from 'lucide-react';
import { Button } from '../ui/Button';

interface LocalVideoSubtitlePlayerProps {
  videoFile: File | null;
  subtitleBlob: Blob | null;
  subtitleFilename: string | null;
  onClearSubtitle: () => void;
  onClearVideo: () => void;
}

export const LocalVideoSubtitlePlayer = ({
  videoFile,
  subtitleBlob,
  subtitleFilename,
  onClearSubtitle,
  onClearVideo,
}: LocalVideoSubtitlePlayerProps) => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [subtitleUrl, setSubtitleUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!videoFile) {
      setVideoUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }

    const url = URL.createObjectURL(videoFile);
    setVideoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });

    return () => URL.revokeObjectURL(url);
  }, [videoFile]);

  useEffect(() => {
    if (!subtitleBlob) {
      setSubtitleUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }

    const url = URL.createObjectURL(subtitleBlob);
    setSubtitleUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });

    return () => URL.revokeObjectURL(url);
  }, [subtitleBlob]);

  const isReady = useMemo(() => Boolean(videoUrl && subtitleUrl), [videoUrl, subtitleUrl]);

  if (!videoFile) {
    return (
      <div className="player-empty">
        <div className="player-empty-icon">
          <PlayCircle size={22} />
        </div>
        <p className="jobs-empty-primary">No local video selected</p>
        <p className="jobs-empty-sub">Upload a local video to enable preview</p>
      </div>
    );
  }

  return (
    <div className="player-card">
      <div className="player-header">
        <div>
          <p className="player-title">Local Video Preview</p>
          <p className="player-subtitle">{videoFile.name}</p>
        </div>
        <Button variant="outline" size="sm" onClick={onClearVideo}>
          <Trash2 size={12} />
          <span>Remove Video</span>
        </Button>
      </div>

      {!subtitleBlob ? (
        <div className="player-waiting">
          <FileText size={18} />
          <span>Subtitle not loaded yet. Use “Preview” on a completed job.</span>
        </div>
      ) : (
        <>
          <video className="player-video" controls src={videoUrl ?? undefined}>
            {subtitleUrl && (
              <track
                kind="subtitles"
                src={subtitleUrl}
                srcLang="en"
                label={subtitleFilename ?? 'Generated subtitles'}
                default
              />
            )}
          </video>

          <div className="player-footer">
            <span className="player-file-tag">{subtitleFilename ?? 'subtitle file'}</span>
            <Button variant="ghost" size="sm" onClick={onClearSubtitle}>
              <Trash2 size={12} />
              <span>Delete Local Subtitle</span>
            </Button>
          </div>
        </>
      )}

      {!isReady && subtitleBlob && (
        <p className="player-note">Subtitle loaded. If captions are hidden, enable subtitles in player controls.</p>
      )}
    </div>
  );
};
