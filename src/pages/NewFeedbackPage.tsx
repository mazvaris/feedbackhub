import { Link, useNavigate } from 'react-router-dom';
import IntakeFeedbackForm from '@assets/forms/IntakeFeedbackForm';
import type { IntakeFormData } from '@assets/forms/IntakeFeedbackForm';
import { useFeedbackState } from '@/context/FeedbackContext';
import { buildFeedbackFromIntake } from '@/lib/formAdapters';
import { nextFeedbackId } from '@/utils/generateId';

const DRAFT_KEY = 'fh_intake_draft';

export function NewFeedbackPage() {
  const navigate = useNavigate();
  const { feedback, settings, addFeedbackFromIntake } = useFeedbackState();

  const initialData = (() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return undefined;
      return JSON.parse(raw) as Partial<IntakeFormData>;
    } catch {
      return undefined;
    }
  })();

  const currentUserDisplayName =
    (typeof localStorage !== 'undefined' && localStorage.getItem('fh_current_user')?.trim()) ||
    settings.staff[0] ||
    settings.registeredManager ||
    'Current user';

  return (
    <div style={{ flex: 1, minHeight: '100vh' }}>
      <div style={{ padding: '0.75rem 1rem', background: '#F3F4F8', borderBottom: '1px solid #E2E8F0' }}>
        <Link to="/" style={{ fontWeight: 600, fontSize: '0.875rem', color: '#4F46E5' }}>
          ← Back to dashboard
        </Link>
      </div>
      <IntakeFeedbackForm
        initialData={initialData}
        currentUserDisplayName={currentUserDisplayName}
        onSaveDraft={data => {
          sessionStorage.setItem(DRAFT_KEY, JSON.stringify(data));
        }}
        onSubmit={data => {
          const id = nextFeedbackId(feedback);
          const item = buildFeedbackFromIntake(
            data,
            id,
            settings.acknowledgementDays,
            settings.investigationDays,
          );
          addFeedbackFromIntake(item);
          sessionStorage.removeItem(DRAFT_KEY);
          navigate(`/feedback/${id}`);
        }}
      />
    </div>
  );
}
