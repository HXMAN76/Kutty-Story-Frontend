import { useState } from 'react';
import { api } from '../services/api';
import type { TranslationResponse } from '../types/api';

export const useTranslate = () => {
  const [isTranslating, setIsTranslating] = useState(false);

  // Returns the full TranslationResponse so callers can access .translated
  const translate = async (text: string, target_lang: string): Promise<TranslationResponse> => {
    setIsTranslating(true);
    try {
      // Backend expects { text, source_lang, target_lang }
      const response = await api.post<TranslationResponse>('/translate', {
        text,
        source_lang: 'en',
        target_lang,
      });
      return response.data;
    } catch (error) {
      console.error('Translation error:', error);
      throw error;
    } finally {
      setIsTranslating(false);
    }
  };

  return { translate, isTranslating };
};