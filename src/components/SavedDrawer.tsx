import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Bookmark, Trash2, X } from 'lucide-react';
import { useRouter } from '../lib/router';
import type { SavedItem } from '../types/sunflowr';

const KIND_LABELS: Record<SavedItem['kind'], string> = {
  community: 'Community',
  event: 'Event',
  program: 'Activity',
  note: 'Table Note',
  circle: 'Circle Proposal',
};

interface SavedDrawerProps {
  open: boolean;
  onClose: () => void;
  items: SavedItem[];
  onRemove: (key: string) => void;
}

export function SavedDrawer({ open, onClose, items, onRemove }: SavedDrawerProps) {
  const { navigate } = useRouter();

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#1B1336]/55 backdrop-blur-xs flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Saved items"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white h-full shadow-2xl flex flex-col border-l border-[#E6E1F0]"
          >
            <div className="px-6 py-5 border-b border-[#E6E1F0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Bookmark className="w-5 h-5 text-[#30245D]" />
                <h2 className="text-lg font-bold text-[#30245D]">Saved for Later</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close saved drawer"
                className="w-9 h-9 rounded-lg hover:bg-[#F5F3FA] flex items-center justify-center text-[#5C5470] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {items.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <Bookmark className="w-8 h-8 text-[#E6E1F0] mx-auto mb-3" />
                  <p className="text-sm font-semibold text-[#30245D]">Nothing saved yet</p>
                  <p className="text-xs text-[#5C5470] mt-1.5 leading-relaxed">
                    Tap the bookmark icon on any community, session, event, circle proposal, or Table note to keep it here in your browser — no account needed.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.key}
                    className="border border-[#E6E1F0] rounded-xl p-4 bg-white hover:border-[#30245D]/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-[#5C5470] uppercase tracking-wider">
                          {KIND_LABELS[item.kind]}
                        </p>
                        <h3 className="text-sm font-bold text-[#30245D] mt-0.5 line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#5C5470] mt-1 line-clamp-2">{item.subtitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.key)}
                        aria-label={`Remove ${item.title}`}
                        className="p-1.5 text-[#5C5470] hover:text-red-700 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate(item.target);
                      }}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#30245D] hover:underline cursor-pointer"
                    >
                      Open
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#E6E1F0] bg-[#F5F3FA]/50 text-xs text-[#5C5470]">
              Stored privately in this browser so you can explore at your own pace.
            </div>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
