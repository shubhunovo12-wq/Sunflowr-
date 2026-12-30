import type { EnquiryType, RelatedEntityType } from '../types/sunflowr';
import {
  inferFormModeFromType,
  QuickActionForm,
  type QuickFormMode,
} from './QuickActionForm';

interface EnquiryFormProps {
  defaultType?: EnquiryType;
  defaultSubject?: string;
  relatedType?: RelatedEntityType;
  relatedId?: string;
  relatedTitle?: string;
  submitLabel?: string;
  compact?: boolean;
  mode?: QuickFormMode;
  onSubmitted?: () => void;
}

export function EnquiryForm({
  defaultType = 'General enquiry',
  defaultSubject = '',
  relatedType = 'none',
  relatedId = '',
  relatedTitle = '',
  submitLabel,
  mode,
  onSubmitted,
}: EnquiryFormProps) {
  const resolvedMode = mode || inferFormModeFromType(defaultType);

  return (
    <QuickActionForm
      mode={resolvedMode}
      relatedType={relatedType}
      relatedId={relatedId}
      relatedTitle={relatedTitle}
      defaultSubject={defaultSubject || undefined}
      enquiryTypeOverride={defaultType}
      submitLabel={submitLabel}
      onSubmitted={onSubmitted}
    />
  );
}
