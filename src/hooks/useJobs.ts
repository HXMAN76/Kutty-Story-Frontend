import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';
import type { Job } from '../types/api';
import { api } from '../services/api';

export const useJobs = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const initialLoad = useRef(true);
  // Track previous statuses to detect transitions and fire toasts
  const prevStatuses = useRef<Record<string, string>>({});

  const fetchJobs = useCallback(async () => {
    try {
      // GET /jobs returns { count: N, jobs: [...] }
      const listRes = await api.get('/jobs');
      const jobList: any[] = listRes.data?.jobs ?? [];

      if (jobList.length === 0) {
        setJobs([]);
        setError(null);
        return;
      }

      // Fetch full details for each job in parallel
      const details = await Promise.all(
        jobList.map((j: any) =>
          api.get(`/jobs/${j.job_id}`).then(r => r.data)
        )
      );

      const mapped: Job[] = details.map((j: any) => ({
        id: j.job_id,
        filename: j.filename ?? 'Unknown',
        status: j.status,
        progress: Math.round((j.progress ?? 0) * 100),
        current_step: j.message ?? '',
        created_at: j.created_at,
        has_translation: !!j.translated_subtitles,
      }));

      // Fire toasts on status transitions
      mapped.forEach((job) => {
        const prev = prevStatuses.current[job.id];
        if (prev && prev !== job.status) {
          if (job.status === 'completed') {
            toast.success(`Subtitles ready for "${job.filename}"`, {
              description: job.has_translation
                ? 'Original + Translated files are ready to download.'
                : 'Original subtitle file is ready to download.',
              duration: 6000,
            });
          } else if (job.status === 'failed') {
            toast.error(`Processing failed for "${job.filename}"`, {
              description: job.current_step || 'An unknown error occurred.',
              duration: 8000,
            });
          }
        }
        prevStatuses.current[job.id] = job.status;
      });

      setJobs(mapped);
      setError(null);
    } catch (err) {
      setError('Failed to fetch jobs');
      console.error('Error fetching jobs:', err);
    } finally {
      if (initialLoad.current) {
        setIsLoading(false);
        initialLoad.current = false;
      }
    }
  }, []);

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 3000);
    return () => clearInterval(interval);
  }, [fetchJobs]);

  return { jobs, isLoading, error, refreshJobs: fetchJobs };
};