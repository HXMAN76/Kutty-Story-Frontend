import { motion } from 'framer-motion';
import { Github, Subtitles, Languages } from 'lucide-react';

export const Header = ({ onToggleTranslator, isTranslatorOpen }: {
  onToggleTranslator: () => void;
  isTranslatorOpen: boolean;
}) => {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="brand-mark"
          >
            <Subtitles size={18} color="#0c0608" strokeWidth={2.5} />
          </motion.div>
          <motion.span
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="brand-name"
          >
            SubGen
          </motion.span>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="brand-tagline"
          >
            AI-powered subtitle creation
          </motion.span>
        </div>

        <div className="header-actions">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="status-badge"
          >
            <span className="status-dot" />
            <span>API Healthy</span>
          </motion.div>

          <motion.button
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38 }}
            onClick={onToggleTranslator}
            className="icon-link"
            title="Quick Translator"
            style={isTranslatorOpen ? { borderColor: 'var(--amber)', color: 'var(--amber)', background: 'var(--amber-soft)' } : {}}
          >
            <Languages size={18} />
          </motion.button>

          <motion.a
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.48 }}
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="icon-link"
          >
            <Github size={18} />
          </motion.a>
        </div>
      </div>
    </header>
  );
};