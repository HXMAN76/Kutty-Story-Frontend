import axios from 'axios';

// Create axios instance with base URL
const api = axios.create({
  baseURL: 'https://proindustry-expansible-terina.ngrok-free.dev',
  timeout: 3600000, // 60 minutes
  headers: {
    'ngrok-skip-browser-warning': 'true',
  },
});

// Request interceptor to add auth token if needed
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Do not redirect on 401 — there is no login route in this SPA.
    // Auth handling can be added here when a login page exists.
    console.error('[API]', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

export { api };

function parseFilenameFromDisposition(disposition: string | undefined, fallback: string): string {
  if (!disposition) return fallback;

  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]);
    } catch {
      return utf8Match[1];
    }
  }

  const basicMatch = disposition.match(/filename="?([^";]+)"?/i);
  return basicMatch?.[1] ?? fallback;
}

export async function fetchSubtitleText(
  jobId: string,
  fileType: 'original' | 'translated'
): Promise<{ text: string; filename: string }> {
  const response = await api.get(`/download/${jobId}/${fileType}`, {
    responseType: 'text',
  });

  const disposition: string | undefined = response.headers['content-disposition'];
  const filename = parseFilenameFromDisposition(disposition, `${jobId}_${fileType}.srt`);
  const text = typeof response.data === 'string' ? response.data : String(response.data ?? '');

  return { text, filename };
}

/**
 * Download a subtitle file (original or translated) for a given job.
 * Uses axios so the ngrok-skip-browser-warning header is included.
 * Triggers a real browser save-file dialog via a temporary blob URL.
 */
export async function downloadSubtitles(
  jobId: string,
  fileType: 'original' | 'translated'
): Promise<void> {
  const response = await api.get(`/download/${jobId}/${fileType}`, {
    responseType: 'blob',
  });

  const disposition: string | undefined = response.headers['content-disposition'];
  const filename = parseFilenameFromDisposition(disposition, `${jobId}_${fileType}.srt`);

  const url = URL.createObjectURL(new Blob([response.data]));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}