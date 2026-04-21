import React, { useState, useCallback, type Dispatch, type SetStateAction } from 'react';
import type { IntakeAttachmentRow } from './IntakeFeedbackForm';

// Simulates a record fetched from the relatives table
const DEMO_RELATIVE = {
  id: 'REL-001',
  name: 'Sarah Johnson',
  email: 'sarah.johnson@email.com',
  phone: '07700 900123',
  relationship: 'Family member / carer',
  anonymous: 'No',
  methodReceived: 'Web form',
};

// ── Types ──────────────────────────────────────────────────────────────────────

export interface RelativeFormData {
  // Section 1 — Feedback Receipt
  s1_feedbackType: string;
  s1_dateReceived: string;
  s1_timeReceived: string;
  s1_methodReceived: string;
  // Section 2 — Person Details
  s2_anonymous: string;
  s2_name: string;
  s2_email: string;
  s2_phone: string;
  s2_preferredContact: string;
  s2_relationshipToClient: string;
  s2_feedbackFor: string;
  s2_clientName: string;
  s2_consentBasis: string;
  // Section 3 — Feedback Details
  s3_serviceArea: string;
  s3_serviceAreaOther: string;
  s3_summary: string;
  s3_severity: string;
  s3_category: string;
  s3_desiredOutcome: string;
  s3_personPraised: string;
  s3_teamPraised: string;
  s3_permissionToShare: string;
  s3_proposedImprovement: string;
  s3_whyItHelps: string;
  attachments: IntakeAttachmentRow[];
}

function nowDateAndTime(): { date: string; time: string } {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
  };
}

const INITIAL_DATA: RelativeFormData = (() => {
  const { date, time } = nowDateAndTime();
  return {
    s1_feedbackType: '',
    s1_dateReceived: date,
    s1_timeReceived: time,
    s1_methodReceived: DEMO_RELATIVE.methodReceived,
    s2_anonymous: DEMO_RELATIVE.anonymous,
    s2_name: DEMO_RELATIVE.name,
    s2_email: DEMO_RELATIVE.email,
    s2_phone: DEMO_RELATIVE.phone,
    s2_preferredContact: '',
    s2_relationshipToClient: DEMO_RELATIVE.relationship,
    s2_feedbackFor: DEMO_RELATIVE.name,
    s2_clientName: '',
    s2_consentBasis: '',
    s3_serviceArea: '',
    s3_serviceAreaOther: '',
    s3_summary: '',
    s3_severity: '',
    s3_category: 'Medication',
    s3_desiredOutcome: '',
    s3_personPraised: '',
    s3_teamPraised: '',
    s3_permissionToShare: '',
    s3_proposedImprovement: '',
    s3_whyItHelps: '',
    attachments: [],
  };
})();

const ATTACHMENT_FILE_TYPES = [
  'Letter',
  'Photo / image',
  'Medical record',
  'Consent form',
  'Correspondence',
  'Policy document',
  'Other',
];

// ── Sections definition ────────────────────────────────────────────────────────

const SECTIONS = [
  {
    id: 's2',
    label: 'About You',
    short: 'About You',
    subtitle: 'Tell us who is submitting this feedback',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
  {
    id: 's3',
    label: 'Your Feedback',
    short: 'Feedback',
    subtitle: 'Describe your feedback in detail',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    ),
  },
];

// ── Primitives ─────────────────────────────────────────────────────────────────

const styles = {
  label: { display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '0.375rem' } as React.CSSProperties,
  input: { width: '100%', padding: '0.625rem 0.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#1E293B', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' as const, fontFamily: 'inherit' },
  textarea: { width: '100%', padding: '0.625rem 0.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#1E293B', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' as const, resize: 'vertical' as const, fontFamily: 'inherit', minHeight: '5rem' },
  select: { width: '100%', padding: '0.625rem 2.25rem 0.625rem 0.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#1E293B', fontSize: '0.875rem', outline: 'none', appearance: 'none' as const, cursor: 'pointer', boxSizing: 'border-box' as const, fontFamily: 'inherit' },
  row: { marginBottom: '1.25rem' } as React.CSSProperties,
  card: { backgroundColor: 'white', border: '1px solid #E2E8F0', borderRadius: '1rem', padding: '1.5rem', marginBottom: '1.25rem' } as React.CSSProperties,
  cardTitle: { display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' } as React.CSSProperties,
  badge: { width: '2rem', height: '2rem', borderRadius: '50%', backgroundColor: '#4F46E5', color: 'white', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 } as React.CSSProperties,
  hint: { fontSize: '0.75rem', color: '#94A3B8', marginBottom: '0.375rem', marginTop: '0.125rem' } as React.CSSProperties,
};

function Label({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label style={styles.label}>
      {children}
      {required && <span style={{ color: '#6366F1', marginLeft: '0.25rem' }}>*</span>}
    </label>
  );
}

function TextInput({ id, placeholder, value, onChange, type = 'text', readOnly }: {
  id: string; placeholder?: string; value: string; onChange: (v: string) => void; type?: string; readOnly?: boolean;
}) {
  return (
    <input
      type={type}
      id={id}
      placeholder={placeholder}
      value={value}
      readOnly={readOnly}
      onChange={e => onChange(e.target.value)}
      style={{
        ...styles.input,
        ...(readOnly ? { backgroundColor: '#F8FAFC', color: '#475569', cursor: 'default' } : {}),
      }}
    />
  );
}

function Textarea({ id, placeholder, value, onChange, rows = 3 }: {
  id: string; placeholder?: string; value: string; onChange: (v: string) => void; rows?: number;
}) {
  return <textarea id={id} placeholder={placeholder} value={value} rows={rows} onChange={e => onChange(e.target.value)} style={styles.textarea} />;
}

function SelectField({ id, options, value, onChange, placeholder = 'Select…' }: {
  id: string; options: string[]; value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  return (
    <div style={{ position: 'relative' }}>
      <select id={id} value={value} onChange={e => onChange(e.target.value)} style={styles.select}>
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <span style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none', fontSize: '0.7rem' }}>▾</span>
    </div>
  );
}

function YesNo({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return <SelectField id={id} options={['Yes', 'No']} value={value} onChange={onChange} />;
}

function Row({ label, children, hint, required }: { label: string; children: React.ReactNode; hint?: string; required?: boolean }) {
  return (
    <div style={styles.row}>
      <Label required={required}>{label}</Label>
      {hint && <p style={styles.hint}>{hint}</p>}
      {children}
    </div>
  );
}

function Card({ title, badge, children }: { title?: string; badge?: number; children: React.ReactNode }) {
  return (
    <div style={styles.card}>
      {title && (
        <div style={styles.cardTitle}>
          {badge !== undefined && <span style={styles.badge}>{badge}</span>}
          <h3 style={{ fontWeight: 600, color: '#1E293B', fontSize: '0.9375rem', margin: 0 }}>{title}</h3>
        </div>
      )}
      {children}
    </div>
  );
}

function TwoCol({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>{children}</div>;
}

// ── Section Components ─────────────────────────────────────────────────────────

function Section1({ data, set }: { data: RelativeFormData; set: (k: string, v: string) => void }) {
  return (
    <Card title="How was this feedback received?" badge={1}>
      <Row label="Feedback type" required>
        <SelectField
          id="s1_feedbackType"
          options={['Complaint', 'Compliment', 'Suggestion', 'Unsure — triage needed']}
          value={data.s1_feedbackType}
          onChange={v => set('s1_feedbackType', v)}
        />
      </Row>
    </Card>
  );
}

function Section2({ data, set }: { data: RelativeFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Who is submitting this feedback?" badge={1}>
        <Row label="Feedback type" required>
          <SelectField
            id="s1_feedbackType"
            options={['Complaint', 'Compliment', 'Suggestion', 'Unsure — triage needed']}
            value={data.s1_feedbackType}
            onChange={v => set('s1_feedbackType', v)}
          />
        </Row>
        <p style={{ fontSize: '0.8125rem', color: '#64748B', marginBottom: '1rem', marginTop: 0 }}>
          Submitting as <strong style={{ color: '#1E293B' }}>{data.s2_name}</strong>
          {' · '}
          <span style={{ color: '#94A3B8' }}>{data.s2_relationshipToClient}</span>
        </p>
        <TwoCol>
          <Row label="Email address">
            <TextInput id="s2_email" type="email" placeholder="email@example.com" value={data.s2_email} onChange={v => set('s2_email', v)} />
          </Row>
          <Row label="Phone number">
            <TextInput id="s2_phone" placeholder="Phone number" value={data.s2_phone} onChange={v => set('s2_phone', v)} />
          </Row>
        </TwoCol>
        <Row label="Preferred communication method">
          <SelectField
            id="s2_preferredContact"
            options={['Email', 'Phone', 'Letter']}
            value={data.s2_preferredContact}
            onChange={v => set('s2_preferredContact', v)}
          />
        </Row>
        <Row label="Who is this feedback about?" required>
          <SelectField
            id="s2_feedbackFor"
            options={[DEMO_RELATIVE.name, 'Another service user']}
            value={data.s2_feedbackFor}
            onChange={v => set('s2_feedbackFor', v)}
          />
        </Row>
      </Card>

      {data.s2_feedbackFor === 'Another service user' && (
        <Card title="Client details" badge={2}>
          <Row label="Client / service user name" hint="Name of the person the feedback relates to" required>
            <TextInput id="s2_clientName" placeholder="Client full name" value={data.s2_clientName} onChange={v => set('s2_clientName', v)} />
          </Row>
          <Row label="Consent basis" hint="How consent to act on this person's behalf was established">
            <SelectField
              id="s2_consentBasis"
              options={[
                'Written consent provided',
                'Acting for person who cannot represent themselves',
                'Formal advocate / legal representative',
                'Other',
              ]}
              value={data.s2_consentBasis}
              onChange={v => set('s2_consentBasis', v)}
            />
          </Row>
        </Card>
      )}
    </>
  );
}

function Section3({
  data,
  set,
  setFormData,
}: {
  data: RelativeFormData;
  set: (k: string, v: string) => void;
  setFormData: Dispatch<SetStateAction<RelativeFormData>>;
}) {
  const type = data.s1_feedbackType;
  const isComplaint = type === 'Complaint';
  const isCompliment = type === 'Compliment';
  const isSuggestion = type === 'Suggestion';

  const updateAttachment = (index: number, row: IntakeAttachmentRow) => {
    setFormData(prev => {
      const next = [...prev.attachments];
      next[index] = row;
      return { ...prev, attachments: next };
    });
  };

  const removeAttachment = (index: number) => {
    setFormData(prev => ({ ...prev, attachments: prev.attachments.filter((_, j) => j !== index) }));
  };

  const onFileChange = (index: number, fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFormData(prev => {
        const next = [...prev.attachments];
        const cur = next[index] ?? { fileName: '', fileType: '', fileTypeOther: '', fileDataBase64: '' };
        next[index] = { ...cur, fileName: file.name, fileDataBase64: reader.result as string };
        return { ...prev, attachments: next };
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <Card title="Summary of feedback" badge={1}>
        <Row label="Summary of feedback" required hint="Describe the complaint, compliment, or suggestion in the person's own words where possible">
          <Textarea
            id="s3_summary"
            placeholder="Describe what was said or raised…"
            value={data.s3_summary}
            onChange={v => set('s3_summary', v)}
            rows={5}
          />
        </Row>

        <div style={styles.row}>
          <Label>Supporting files (optional)</Label>
          <p style={styles.hint}>Add evidence or correspondence. Files are stored in this browser session for the test build.</p>
          {data.attachments.map((row, i) => (
            <div
              key={`att-${i}`}
              style={{ border: '1px solid #E2E8F0', borderRadius: '0.5rem', padding: '0.75rem', marginBottom: '0.5rem', backgroundColor: '#FAFAFA' }}
            >
              <div style={{ marginBottom: '0.5rem' }}>
                <Label>File upload</Label>
                <input
                  type="file"
                  style={{ ...styles.input, padding: '0.45rem' }}
                  onChange={e => onFileChange(i, e.target.files)}
                />
                {row.fileName && (
                  <p style={{ ...styles.hint, marginTop: '0.25rem', marginBottom: 0 }}>Selected: {row.fileName}</p>
                )}
              </div>
              <Row label="File type">
                <SelectField
                  id={`att-type-${i}`}
                  options={ATTACHMENT_FILE_TYPES}
                  value={row.fileType}
                  onChange={v => updateAttachment(i, { ...row, fileType: v, fileTypeOther: v === 'Other' ? row.fileTypeOther : '' })}
                  placeholder="Select file type…"
                />
              </Row>
              {row.fileType === 'Other' && (
                <Row label="Specify file type" required>
                  <TextInput
                    id={`att-type-other-${i}`}
                    placeholder="e.g. CCTV still, witness statement…"
                    value={row.fileTypeOther}
                    onChange={v => updateAttachment(i, { ...row, fileTypeOther: v })}
                  />
                </Row>
              )}
              <button
                type="button"
                onClick={() => removeAttachment(i)}
                style={{ marginTop: '0.5rem', padding: '0.35rem 0.65rem', fontSize: '0.8rem', fontWeight: 600, color: '#B91C1C', background: 'white', border: '1px solid #FECACA', borderRadius: '0.375rem', cursor: 'pointer' }}
              >
                Remove file row
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setFormData(prev => ({
                ...prev,
                attachments: [...prev.attachments, { fileName: '', fileType: '', fileTypeOther: '', fileDataBase64: '' }],
              }))
            }
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.8125rem', fontWeight: 600, color: '#4F46E5', background: 'white', border: '1px dashed #A5B4FC', borderRadius: '0.5rem', cursor: 'pointer' }}
          >
            + Add another file
          </button>
        </div>
      </Card>

      {isComplaint && (
        <Card title="Complaint specifics" badge={2}>
          <Row label="Severity" required>
            <SelectField
              id="s3_severity"
              options={['Low', 'Medium', 'High', 'Critical']}
              value={data.s3_severity}
              onChange={v => set('s3_severity', v)}
            />
          </Row>
          <Row label="Category" hint="Select the closest match">
            <SelectField
              id="s3_category"
              options={['Care quality', 'Communication', 'Staff conduct', 'Timeliness', 'Medication', 'Billing / admin', 'Safeguarding', 'Environment', 'Other']}
              value={data.s3_category}
              onChange={v => set('s3_category', v)}
            />
          </Row>
          <Row label="Desired outcome" hint="What does the complainant want as a result?">
            <Textarea
              id="s3_desiredOutcome"
              placeholder="Describe what resolution the complainant is seeking…"
              value={data.s3_desiredOutcome}
              onChange={v => set('s3_desiredOutcome', v)}
            />
          </Row>
        </Card>
      )}

      {isCompliment && (
        <Card title="Compliment specifics" badge={2}>
          <Row label="Person praised (if named)" hint="Name of the staff member or team being praised">
            <TextInput id="s3_personPraised" placeholder="Name of person or team" value={data.s3_personPraised} onChange={v => set('s3_personPraised', v)} />
          </Row>
          <Row label="Team / department praised">
            <TextInput id="s3_teamPraised" placeholder="e.g. Night shift team, Ward 3" value={data.s3_teamPraised} onChange={v => set('s3_teamPraised', v)} />
          </Row>
          <Row label="Permission to share this compliment" hint="Has the person giving the compliment agreed to it being shared with staff?">
            <YesNo id="s3_permissionToShare" value={data.s3_permissionToShare} onChange={v => set('s3_permissionToShare', v)} />
          </Row>
        </Card>
      )}

      {isSuggestion && (
        <Card title="Suggestion specifics" badge={2}>
          <Row label="Proposed improvement" required hint="Describe the suggestion in detail">
            <Textarea
              id="s3_proposedImprovement"
              placeholder="What change or improvement is being suggested?"
              value={data.s3_proposedImprovement}
              onChange={v => set('s3_proposedImprovement', v)}
              rows={4}
            />
          </Row>
          <Row label="Why would this help?">
            <Textarea
              id="s3_whyItHelps"
              placeholder="What problem does this solve or what benefit would it bring?"
              value={data.s3_whyItHelps}
              onChange={v => set('s3_whyItHelps', v)}
            />
          </Row>
        </Card>
      )}
    </>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────────

interface Props {
  onSubmit?: (data: RelativeFormData) => void;
  orgName?: string;
}

export default function RelativeFeedbackForm({ onSubmit, orgName = 'Demo Care Services Ltd' }: Props = {}) {
  const [formData, setFormData] = useState<RelativeFormData>(INITIAL_DATA);
  const [current, setCurrent] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const set = useCallback((key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleSubmit = () => {
    onSubmit?.(formData);
  };

  const sectionComponents = [
    <Section2 data={formData} set={set} />,
    <Section3 data={formData} set={set} setFormData={setFormData} />,
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'DM Sans', system-ui, sans-serif", backgroundColor: '#F3F4F8' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap'); * { box-sizing: border-box; }`}</style>

      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? '15rem' : '3.5rem',
        minWidth: sidebarOpen ? '15rem' : '3.5rem',
        backgroundColor: 'white',
        borderRight: '1px solid #E2E8F0',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto',
        overflowX: 'hidden',
        transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: sidebarOpen ? 'space-between' : 'center',
          padding: sidebarOpen ? '0.75rem 0.75rem 0.75rem 1rem' : '0.75rem 0',
          borderBottom: '1px solid #F1F5F9',
          minHeight: '3.5rem',
          gap: '0.5rem',
        }}>
          {sidebarOpen && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
              <div>
                <p style={{ fontSize: '0.625rem', fontWeight: 700, color: '#4F46E5', textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1, margin: 0 }}>Relative Portal</p>
                <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.3, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '9rem' }}>{orgName}</p>
              </div>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            style={{ width: '1.875rem', height: '1.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', flexShrink: 0 }}
          >
            {sidebarOpen
              ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M14 9l-3 3 3 3"/></svg>
              : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M13 9l3 3-3 3"/></svg>
            }
          </button>
        </div>

        <nav style={{ flex: 1, padding: sidebarOpen ? '0.875rem 0.625rem' : '0.875rem 0.375rem' }}>
          {SECTIONS.map((s, i) => {
            const active = i === current;
            const done = i < current;
            return (
              <button
                key={s.id}
                onClick={() => setCurrent(i)}
                title={!sidebarOpen ? s.label : undefined}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.625rem',
                  padding: sidebarOpen ? '0.6rem 0.75rem' : '0.6rem',
                  borderRadius: '0.625rem',
                  marginBottom: '0.125rem',
                  border: 'none',
                  cursor: 'pointer',
                  justifyContent: sidebarOpen ? 'flex-start' : 'center',
                  backgroundColor: active ? '#4F46E5' : done ? '#EEF2FF' : 'transparent',
                  color: active ? 'white' : done ? '#4F46E5' : '#475569',
                  transition: 'background-color 0.15s, color 0.15s',
                }}
              >
                <span style={{ width: '1.375rem', height: '1.375rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'inherit' }}>
                  {done
                    ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                    : s.lineIcon
                  }
                </span>
                {sidebarOpen && (
                  <span style={{ fontSize: '0.8rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {s.short}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {sidebarOpen && (
          <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid #F1F5F9' }}>
            <p style={{ fontSize: '0.7rem', color: '#94A3B8', margin: 0, lineHeight: 1.5 }}>
              Your feedback will be reviewed by our team. All submissions are treated confidentially.
            </p>
          </div>
        )}
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top bar */}
        <header style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          backgroundColor: 'rgba(255,255,255,0.95)',
          borderBottom: '1px solid #E2E8F0',
          padding: '0.75rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backdropFilter: 'blur(8px)',
        }}>
          <div>
            <p style={{ fontSize: '0.6875rem', color: '#94A3B8', fontWeight: 500, margin: 0 }}>Step {current + 1} of {SECTIONS.length}</p>
            <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1E293B', margin: 0 }}>{SECTIONS[current].label}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {SECTIONS.map((_, i) => (
              <div
                key={i}
                style={{
                  width: i === current ? '1.5rem' : '0.5rem',
                  height: '0.5rem',
                  borderRadius: '0.25rem',
                  backgroundColor: i <= current ? '#4F46E5' : '#E2E8F0',
                  transition: 'all 0.2s',
                }}
              />
            ))}
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, padding: '2rem 1.5rem', maxWidth: '48rem', width: '100%', margin: '0 auto' }}>
          <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '2.75rem', height: '2.75rem', borderRadius: '0.75rem', backgroundColor: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4F46E5', flexShrink: 0 }}>
              {SECTIONS[current].lineIcon}
            </div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1E293B', margin: 0 }}>{SECTIONS[current].label}</h1>
              <p style={{ fontSize: '0.875rem', color: '#64748B', margin: 0 }}>{SECTIONS[current].subtitle}</p>
            </div>
          </div>

          {sectionComponents[current]}

          {/* Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', paddingBottom: '3rem', marginTop: '0.5rem' }}>
            <button
              onClick={() => setCurrent(c => Math.max(0, c - 1))}
              disabled={current === 0}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.625rem 1.25rem', borderRadius: '0.625rem',
                border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#475569',
                fontSize: '0.875rem', fontWeight: 600,
                cursor: current === 0 ? 'not-allowed' : 'pointer',
                opacity: current === 0 ? 0.4 : 1,
              }}
            >
              ← Previous
            </button>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 500 }}>{current + 1} / {SECTIONS.length}</span>
            {current < SECTIONS.length - 1
              ? (
                <button
                  onClick={() => setCurrent(c => c + 1)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#4F46E5', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  Next →
                </button>
              )
              : (
                <button
                  onClick={handleSubmit}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#059669', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  Submit Feedback ✓
                </button>
              )
            }
          </div>
        </main>
      </div>
    </div>
  );
}
