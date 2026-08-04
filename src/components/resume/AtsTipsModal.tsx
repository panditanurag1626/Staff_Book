'use client';
import React, { useEffect } from 'react';
import { FiX, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';
import { THEME } from '../../styles/theme';

interface AtsTipsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BEST_FONTS: string[] = [
  'Arial',
  'Calibri',
  'Cambria',
  'Garamond',
  'Georgia',
  'Helvetica',
  'Lato',
  'Open Sans',
  'Segoe UI',
  'Tahoma',
  'Times New Roman',
  'Trebuchet MS',
  'Verdana',
];

const ATS_TIPS: { title: string; description: string }[] = [
  {
    title: 'Text inside images or graphics',
    description: 'ATS cannot read text that is part of a picture, logo, or icon. Keep all information as real text.',
  },
  {
    title: 'Fancy, script or decorative fonts',
    description: 'Non-standard fonts often get replaced or garbled during parsing. Stick to the safe list above.',
  },
  {
    title: 'Multi-column layouts and tables',
    description: 'Parsers read the page row by row, so columns and tables scramble the order of your information.',
  },
  {
    title: 'Important info in headers or footers',
    description: 'Many ATS skip headers and footers. Keep your name and contact details in the main body.',
  },
  {
    title: 'Custom bullets, symbols and icons',
    description: 'Use simple bullets (like • or -) and standard characters so nothing gets dropped.',
  },
  {
    title: 'Image-only PDFs from design tools',
    description: 'Exports from Canva, Photoshop, or Figma often save as pictures. Use a text-based PDF or DOCX instead.',
  },
  {
    title: 'Watermarks and background images',
    description: 'They interfere with text extraction and can hide the content behind them.',
  },
  {
    title: 'Charts and graphs for important data',
    description: 'Numbers inside graphics are not readable as text. Write them out or use a simple list.',
  },
  {
    title: 'Unclear section headings',
    description: 'Use plain headings like Experience, Education, and Skills so sections are recognized correctly.',
  },
  {
    title: 'Inconsistent date formats',
    description: 'Keep one format everywhere, for example "May 2022 - Present", so dates are understood correctly.',
  },
];

const AtsTipsModal: React.FC<AtsTipsModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[10001] flex items-center justify-center p-4 pointer-events-none"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm pointer-events-auto"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col border border-gray-200 overflow-hidden pointer-events-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-white rounded-t-2xl flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-sm">
              <FiCheckCircle size={18} />
            </div>
            <div>
              <h2 className={`${THEME.components.typography.sectionTitle} text-base`}>Make Your Resume ATS-Friendly</h2>
              <p className="text-[11px] text-gray-400">Help our AI extract your resume accurately</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <FiX size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Best fonts */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-purple-600 mb-3">
              Best Fonts for ATS
            </h3>
            <p className="text-xs text-gray-500 mb-3">
              Standard, widely-supported font families parse reliably. If your resume uses a rare font,
              the characters may not extract properly.
            </p>
            <div className="flex flex-wrap gap-2">
              {BEST_FONTS.map((font) => (
                <span
                  key={font}
                  className="px-3 py-1.5 rounded-full bg-purple-50 border border-purple-100 text-xs font-medium text-gray-700"
                  style={{ fontFamily: font }}
                >
                  {font}
                </span>
              ))}
            </div>
          </div>

          {/* What to avoid */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-red-500 mb-3">
              What to Avoid
            </h3>
            <ul className="space-y-3">
              {ATS_TIPS.map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <FiAlertTriangle size={15} className="text-red-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">{tip.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{tip.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Note */}
          <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-4">
            <p className="text-xs text-indigo-700 leading-relaxed">
              <span className="font-bold">Tip:</span> If your data was not extracted correctly, convert your
              resume to a text-based PDF or DOCX and upload it again for best results.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AtsTipsModal;
