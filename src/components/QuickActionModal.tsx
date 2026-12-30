import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { EnquiryType, RelatedEntityType } from '../types/sunflowr';
import { QuickActionForm, type QuickFormMode } from './QuickActionForm';

interface QuickActionModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  mode: QuickFormMode;
  relatedType?: RelatedEntityType;
  relatedId?: string;
  relatedTitle?: string;
  defaultSubject?: string;
  enquiryTypeOverride?: EnquiryType;
  submitLabel?: string;
}

export function QuickActionModal({
  open,
  onClose,
  title,
  subtitle,
  mode,
  relatedType,
  relatedId,
  relatedTitle,
  defaultSubject,
  enquiryTypeOverride,
  submitLabel,
}: QuickActionModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#201B2B]/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E6E1F0] rounded-t-2xl sm:rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-[#E6E1F0]">
          <div>
            <h2 className="text-lg font-bold text-[#30245D] leading-snug">{title}</h2>
            {subtitle ? (
              <p className="text-xs text-[#5C5470] mt-1 leading-relaxed">{subtitle}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-[#5C5470] hover:bg-[#F5F3FA] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <QuickActionForm
          mode={mode}
          relatedType={relatedType}
          relatedId={relatedId}
          relatedTitle={relatedTitle}
          defaultSubject={defaultSubject}
          enquiryTypeOverride={enquiryTypeOverride}
          submitLabel={submitLabel}
        />
      </div>
    </div>
  );
}
