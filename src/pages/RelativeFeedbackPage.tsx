import { useState } from 'react';
import { Link } from 'react-router-dom';
import RelativeFeedbackForm, { type RelativeFormData } from '@assets/forms/RelativeFeedbackForm';
import { useFeedbackState } from '@/context/FeedbackContext';
import { buildFeedbackFromIntake } from '@/lib/formAdapters';
import { nextFeedbackId } from '@/utils/generateId';
import type { IntakeFormData } from '@assets/forms/IntakeFeedbackForm';

function mapToIntakeData(data: RelativeFormData): IntakeFormData {
  return {
    s1_feedbackType: data.s1_feedbackType,
    s1_dateReceived: data.s1_dateReceived,
    s1_timeReceived: data.s1_timeReceived,
    s1_methodReceived: data.s1_methodReceived,
    s1_receivingStaff: 'Relative Portal',
    s2_name: data.s2_name,
    s2_email: data.s2_email,
    s2_phone: data.s2_phone,
    s2_preferredContact: data.s2_preferredContact,
    s2_accessibilityNeeds: '',
    s2_relationshipToClient: data.s2_relationshipToClient,
    s2_clientName: data.s2_clientName,
    s2_consentBasis: data.s2_consentBasis,
    s2_anonymous: data.s2_anonymous,
    s3_summary: data.s3_summary,
    s3_serviceArea: data.s3_serviceArea,
    s3_serviceAreaOther: data.s3_serviceAreaOther,
    s3_severity: data.s3_severity,
    s3_desiredOutcome: data.s3_desiredOutcome,
    s3_staffInvolved: data.s3_category,
    s3_personPraised: data.s3_personPraised,
    s3_teamPraised: data.s3_teamPraised,
    s3_permissionToShare: data.s3_permissionToShare,
    s3_proposedImprovement: data.s3_proposedImprovement,
    s3_whyItHelps: data.s3_whyItHelps,
    s4_safeguarding: '',
    s4_safeguardingAction: '',
    s4_dutyOfCandour: '',
    s4_managerComplaint: '',
    s4_multiAgency: '',
    s4_multiAgencyOrg: '',
    s4_vulnerableComplainant: '',
    s4_accessibleFormatRequired: '',
    s4_immediateResolution: '',
    s4_immediateAction: '',
    s4_escalatedTo: '',
    s5_caseNotes: '',
    s5_detailsAccurate: 'Yes',
    attachments: data.attachments,
  };
}

function SuccessScreen({ referenceId, orgName }: { referenceId: string; orgName: string }) {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#F3F4F8',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'DM Sans', system-ui, sans-serif",
      padding: '2rem',
    }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '1.25rem',
        border: '1px solid #E2E8F0',
        padding: '3rem 2.5rem',
        maxWidth: '36rem',
        width: '100%',
        textAlign: 'center',
      }}>
        <div style={{
          width: '4rem', height: '4rem',
          borderRadius: '50%',
          backgroundColor: '#D1FAE5',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1.5rem',
        }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5"/>
          </svg>
        </div>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 700, color: '#1E293B', margin: '0 0 0.5rem' }}>
          Feedback submitted
        </h1>
        <p style={{ fontSize: '0.875rem', color: '#64748B', margin: '0 0 1.5rem', lineHeight: 1.6 }}>
          Thank you for getting in touch. Your feedback has been received by {orgName} and will be reviewed by our team.
        </p>
        <div style={{
          backgroundColor: '#F8FAFC',
          borderRadius: '0.75rem',
          padding: '1rem 1.25rem',
          marginBottom: '1.75rem',
          border: '1px solid #E2E8F0',
        }}>
          <p style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 0.25rem' }}>
            Your reference number
          </p>
          <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#4F46E5', margin: 0, letterSpacing: '0.04em' }}>
            {referenceId}
          </p>
          <p style={{ fontSize: '0.75rem', color: '#94A3B8', margin: '0.25rem 0 0' }}>
            Please keep this for your records
          </p>
        </div>
        <div style={{
          backgroundColor: '#EEF2FF',
          border: '1px solid #C7D2FE',
          borderRadius: '0.75rem',
          padding: '1rem 1.25rem',
          marginBottom: '2rem',
          textAlign: 'left',
        }}>
          <h4 style={{ fontWeight: 600, color: '#3730A3', marginBottom: '0.5rem', fontSize: '0.8125rem', margin: '0 0 0.5rem' }}>What happens next</h4>
          <ul style={{ fontSize: '0.8rem', color: '#4338CA', paddingLeft: '1.25rem', margin: 0, lineHeight: 1.8 }}>
            <li>Your feedback has been logged and a reference number assigned.</li>
            <li>A member of our team will acknowledge receipt within 3 working days.</li>
            <li>We aim to provide a full response within 28 working days.</li>
          </ul>
        </div>
        <Link
          to="/"
          style={{
            display: 'inline-block',
            padding: '0.625rem 1.5rem',
            borderRadius: '0.625rem',
            backgroundColor: '#4F46E5',
            color: 'white',
            fontSize: '0.875rem',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          Return to home
        </Link>
      </div>
    </div>
  );
}

export function RelativeFeedbackPage() {
  const { feedback, settings, addFeedbackFromIntake } = useFeedbackState();
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  if (submittedId) {
    return <SuccessScreen referenceId={submittedId} orgName={settings.orgName} />;
  }

  return (
    <RelativeFeedbackForm
      orgName={settings.orgName}
      onSubmit={data => {
        const id = nextFeedbackId(feedback);
        const intakeData = mapToIntakeData(data);
        const item = buildFeedbackFromIntake(
          intakeData,
          id,
          settings.acknowledgementDays,
          settings.investigationDays,
        );
        addFeedbackFromIntake(item);
        setSubmittedId(id);
      }}
    />
  );
}
