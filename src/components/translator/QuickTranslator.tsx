import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { Send, Copy, ChevronRight, Check, AlertCircle } from 'lucide-react';
import type { TranslationResponse } from '../../types/api';

interface QuickTranslatorProps {
  isOpen: boolean;
  onClose: () => void;
  onTranslate: (text: string, target_lang: string) => Promise<TranslationResponse>;
  isTranslating: boolean;
}

export const QuickTranslator = ({ isOpen, onClose, onTranslate, isTranslating }: QuickTranslatorProps) => {
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('hi');
  const [isCopied, setIsCopied] = useState(false);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    setTranslateError(null);
    try {
      const result = await onTranslate(inputText, selectedLanguage);
      setTranslatedText(result.translated);
    } catch {
      setTranslateError('Translation failed. Please check if the backend is running.');
    }
  };

  const handleCopy = () => {
    if (translatedText) {
      navigator.clipboard.writeText(translatedText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  // Reset when panel closes
  useEffect(() => {
    if (!isOpen) {
      setInputText('');
      setTranslatedText('');
      setTranslateError(null);
      setIsCopied(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      className="translator-panel"
    >
      <div className="translator-header">
        <h2 className="card-title" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <span style={{ width: '4px', height: '1.2em', background: 'var(--amber)', borderRadius: '2px', display: 'inline-block', flexShrink: 0 }} />
          Quick Translator
        </h2>
        <Button variant="ghost" size="sm" onClick={onClose} className="btn--icon">
          <ChevronRight size={20} />
        </Button>
      </div>

      <div className="translator-form">
        <div className="form-group">
          <label className="form-label">Text to Translate</label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Enter text to translate…"
            className="form-textarea"
          />
        </div>

        <div className="translator-lang-grid">
          <div className="form-group">
            <label className="form-label">Source Language</label>
            <select className="form-select">
              <option>English</option>
            </select>
          </div>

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
        </div>

        <Button
          onClick={handleTranslate}
          disabled={!inputText.trim() || isTranslating}
          className="btn--full"
        >
          {isTranslating ? (
            <><span className="btn-spinner" /><span>Translating…</span></>
          ) : (
            <><Send size={16} /><span>Translate</span></>
          )}
        </Button>

        {translateError && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }} className="text-error">
            <AlertCircle size={16} />
            <span>{translateError}</span>
          </div>
        )}

        {translatedText && (
          <div className="translated-result">
            <div className="translated-label-row">
              <label className="form-label" style={{ marginBottom: 0 }}>Translated Text</label>
              <button type="button" className="icon-btn" onClick={handleCopy}>
                {isCopied
                  ? <><Check size={16} className="text-success" /><span className="copy-btn-text text-success">Copied!</span></>
                  : <><Copy size={16} /><span className="copy-btn-text">Copy</span></>
                }
              </button>
            </div>
            <textarea
              value={translatedText}
              readOnly
              className="form-textarea"
              style={{ marginTop: '0.5rem' }}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
};