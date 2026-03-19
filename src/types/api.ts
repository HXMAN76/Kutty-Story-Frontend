export interface Job {
  id: string;
  filename: string;
  // Backend statuses: pending | processing | completed | failed
  // current_step (mapped from backend 'message') gives the detailed phase label
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number; // 0–100
  current_step: string;
  created_at: string;
  has_translation: boolean; // true when translated_subtitles path is present
}

export interface TranslationResponse {
  original: string;
  translated: string;
  source_lang: string;
  target_lang: string;
}