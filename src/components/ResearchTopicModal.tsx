import { useEffect } from 'react';
import { X } from 'lucide-react';
import { ResearchTopic } from '../types/portfolio';

interface ResearchTopicModalProps {
  topic: ResearchTopic | null;
  onClose: () => void;
}

export function ResearchTopicModal({ topic, onClose }: ResearchTopicModalProps) {
  useEffect(() => {
    if (!topic) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [topic, onClose]);

  if (!topic) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4 no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="research-topic-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-sm border border-white/15 bg-[#0D1015] p-4 text-[#F4F1EA] sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/12 pb-4">
          <div>
            <p className="font-mono text-xs text-[#F05A36]">
              Study Note {topic.index} · {topic.area}
            </p>
            <h2
              id="research-topic-title"
              className="mt-2 font-editorial text-2xl font-medium text-[#F4F1EA]"
            >
              {topic.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close research note"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-white/15 bg-[#090B0E] text-[#F4F1EA] hover:border-[#F05A36] hover:text-[#F05A36]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-6">
          <div>
            <h3 className="font-mono text-xs text-[#9EA6B2]">Focus Summary</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#D6D9DF]">
              {topic.summary}
            </p>
          </div>

          <div>
            <h3 className="font-mono text-xs text-[#F05A36]">
              Key Architectural Questions
            </h3>
            <ul className="mt-2 space-y-2.5 text-sm leading-relaxed text-[#C8CDD6]">
              {topic.keyQuestions.map((question, idx) => (
                <li
                  key={idx}
                  className="rounded-sm border border-white/10 bg-[#090B0E] p-3.5"
                >
                  {question}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/10 pt-4">
            <h3 className="font-mono text-xs text-[#9EA6B2]">
              Connection to Software Engineering Background
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A6AEBA]">
              {topic.connectionToEngineering}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
