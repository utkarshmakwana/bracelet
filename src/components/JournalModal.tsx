import { X } from 'lucide-react';
import type { JournalArticle } from '../types.ts';

interface JournalModalProps {
  article: JournalArticle | null;
  onClose: () => void;
}

export function JournalModal({ article, onClose }: JournalModalProps) {
  if (!article) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="journal-article-title"
    >
      <article className="bg-white border border-neutral-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 sticky top-0 bg-white">
          <span className="text-xs uppercase tracking-wider text-neutral-500 font-medium">
            {article.category} · {article.readTime}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="p-2 text-neutral-500 hover:text-neutral-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <header className="space-y-2 pb-4 border-b border-neutral-200">
            <h2
              id="journal-article-title"
              className="font-display text-3xl font-semibold text-neutral-900 leading-tight text-balance"
            >
              {article.title}
            </h2>
            <p className="text-xs text-neutral-500">
              By {article.author} · {article.publishedDate}
            </p>
          </header>

          <div className="space-y-4 text-[15px] text-neutral-700 leading-relaxed">
            {article.paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="bg-neutral-50 border border-neutral-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-1">
              Care Tip
            </p>
            <p className="text-sm text-neutral-700">{article.atelierTip}</p>
          </div>
        </div>
      </article>
    </div>
  );
}
