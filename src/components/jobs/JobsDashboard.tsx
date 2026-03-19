import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { Download, Trash2, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { downloadSubtitles } from '../../services/api';

interface Job {
  id: string;
  filename: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  current_step: string;
  created_at: string;
}

interface JobsDashboardProps {
  jobs: Job[];
  onPreviewSubtitle: (jobId: string, type: 'original' | 'translated') => Promise<void>;
}

export const JobsDashboard = ({ jobs, onPreviewSubtitle }: JobsDashboardProps) => {
  const [downloading, setDownloading] = useState<Record<string, boolean>>({});
  const [previewing, setPreviewing] = useState<Record<string, boolean>>({});

  const handleDownload = async (jobId: string, type: 'original' | 'translated') => {
    const key = `${jobId}-${type}`;
    setDownloading(prev => ({ ...prev, [key]: true }));
    try {
      await downloadSubtitles(jobId, type);
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setDownloading(prev => ({ ...prev, [key]: false }));
    }
  };

  const handlePreview = async (jobId: string, type: 'original' | 'translated') => {
    const key = `${jobId}-${type}`;
    setPreviewing(prev => ({ ...prev, [key]: true }));
    try {
      await onPreviewSubtitle(jobId, type);
    } catch (err) {
      console.error('Preview load failed:', err);
    } finally {
      setPreviewing(prev => ({ ...prev, [key]: false }));
    }
  };

  const statusIconClass = (status: string) => {
    if (status === 'completed') return 'job-status-icon--completed';
    if (status === 'failed')    return 'job-status-icon--failed';
    if (status === 'pending')   return 'job-status-icon--pending';
    return 'job-status-icon--processing'; // 'processing'
  };

  const statusFillClass = (status: string) => {
    if (status === 'completed') return 'progress-fill--green';
    if (status === 'failed')    return 'progress-fill--red';
    if (status === 'pending')   return 'progress-fill--gray';
    return 'progress-fill--cyan'; // 'processing'
  };

  const getStatusIcon = (status: string) => {
    if (status === 'completed') return <CheckCircle size={20} />;
    if (status === 'failed')    return <AlertCircle size={20} />;
    return <Clock size={20} />;
  };

  const getStatusText = (status: string) => {
    if (status === 'completed') return 'Completed';
    if (status === 'failed')    return 'Failed';
    if (status === 'pending')   return 'Pending';
    return 'Processing'; // 'processing' — detailed phase shown via current_step
  };

  if (jobs.length === 0) {
    return (
      <div className="jobs-empty">
        <div className="jobs-empty-icon">
          <Clock size={22} />
        </div>
        <p className="jobs-empty-primary">No active jobs</p>
        <p className="jobs-empty-sub">Upload a video to start processing</p>
      </div>
    );
  }

  return (
    <div className="jobs-list">
      {jobs.map((job) => {
        const iconClass = statusIconClass(job.status);
        const fillClass = statusFillClass(job.status);
        return (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="job-card"
          >
            <div className="job-header">
              <div className="job-header-left">
                <div className={`job-status-icon ${iconClass}`}>
                  {getStatusIcon(job.status)}
                </div>
                <div className="job-info">
                  <p className="job-filename">{job.filename}</p>
                  <p className="job-id">ID: {job.id}</p>
                </div>
              </div>
              <button type="button" className="icon-btn icon-btn--square" aria-label="Delete job">
                <Trash2 size={16} />
              </button>
            </div>

            <div className="job-progress">
              <div className="job-progress-header">
                <span className="job-progress-label">{getStatusText(job.status)}</span>
                <span>{job.progress}%</span>
              </div>
              <div className="progress-track">
                <motion.div
                  className={`progress-fill ${fillClass}`}
                  style={{ width: 0 }}
                  animate={{ width: `${job.progress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

            <div className="job-footer">
              <span className="job-step">{job.current_step}</span>
              {job.status === 'completed' && (
                <div className="job-download-group">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePreview(job.id, 'original')}
                    disabled={previewing[`${job.id}-original`] || downloading[`${job.id}-original`]}
                  >
                    {previewing[`${job.id}-original`]
                      ? <Loader2 size={12} style={{ animation: 'spin 0.7s linear infinite' }} />
                      : <span style={{ fontSize: '0.72rem' }}>▶</span>}
                    <span>Preview</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(job.id, 'original')}
                    disabled={downloading[`${job.id}-original`] || previewing[`${job.id}-original`]}
                  >
                    {downloading[`${job.id}-original`]
                      ? <Loader2 size={12} style={{ animation: 'spin 0.7s linear infinite' }} />
                      : <Download size={12} />}
                    <span>Original</span>
                  </Button>
                  {job.has_translation && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePreview(job.id, 'translated')}
                        disabled={previewing[`${job.id}-translated`] || downloading[`${job.id}-translated`]}
                      >
                        {previewing[`${job.id}-translated`]
                          ? <Loader2 size={12} style={{ animation: 'spin 0.7s linear infinite' }} />
                          : <span style={{ fontSize: '0.72rem' }}>▶</span>}
                        <span>Preview</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(job.id, 'translated')}
                        disabled={downloading[`${job.id}-translated`] || previewing[`${job.id}-translated`]}
                      >
                        {downloading[`${job.id}-translated`]
                          ? <Loader2 size={12} style={{ animation: 'spin 0.7s linear infinite' }} />
                          : <Download size={12} />}
                        <span>Translated</span>
                      </Button>
                    </>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};