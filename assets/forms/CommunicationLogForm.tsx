import React, { useState, useCallback } from 'react';

export interface CommunicationLogFormData {
  s1_feedbackRef: string;
  s1_communicationType: string;
  s1_sentDate: string;
  s1_method: string;
  s1_sentBy: string;
  s1_recipientName: string;
  s1_contactUsed: string;
  s2_subjectLine: string;
  s2_content: string;
  s2_keyPointsCovered: string;
  s2_nextActionForRecipient: string;
  s2_followUpRequired: string;
  s2_followUpDueDate: string;
  s2_followUpResponsibility: string;
}

const INITIAL_DATA: CommunicationLogFormData = {
  s1_feedbackRef: '', s1_communicationType: '', s1_sentDate: '', s1_method: '', s1_sentBy: '', s1_recipientName: '', s1_contactUsed: '',
  s2_subjectLine: '', s2_content: '', s2_keyPointsCovered: '', s2_nextActionForRecipient: '', s2_followUpRequired: '', s2_followUpDueDate: '', s2_followUpResponsibility: '',
};

const SECTIONS = [
  {
    id: 's1', label: 'Communication Details', short: 'Details',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
      </svg>
    ),
  },
  {
    id: 's2', label: 'Content & Follow-up', short: 'Content',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/>
      </svg>
    ),
  },
];

const st = {
  label: { display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '0.375rem' } as React.CSSProperties,
  input: { width: '100%', padding: '0.625rem 0.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#1E293B', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' as const, fontFamily: 'inherit' },
  textarea: { width: '100%', padding: '0.625rem 0.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#1E293B', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' as const, resize: 'vertical' as const, fontFamily: 'inherit', minHeight: '5rem' },
  select: { width: '100%', padding: '0.625rem 2.25rem 0.625rem 0.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#1E293B', fontSize: '0.875rem', outline: 'none', appearance: 'none' as const, cursor: 'pointer', boxSizing: 'border-box' as const, fontFamily: 'inherit' },
  row: { marginBottom: '1.25rem' } as React.CSSProperties,
  card: { backgroundColor: 'white', border: '1px solid #E2E8F0', borderRadius: '1rem', padding: '1.5rem', marginBottom: '1.25rem' } as React.CSSProperties,
  badge: { width: '2rem', height: '2rem', borderRadius: '50%', backgroundColor: '#4F46E5', color: 'white', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 } as React.CSSProperties,
  hint: { fontSize: '0.75rem', color: '#94A3B8', marginBottom: '0.375rem', marginTop: '0.125rem' } as React.CSSProperties,
};

function Label({ children, required }: any) { return <label style={st.label}>{children}{required && <span style={{ color: '#6366F1', marginLeft: '0.25rem' }}>*</span>}</label>; }
function TI({ id, placeholder, value, onChange, type = 'text' }: any) { return <input type={type} id={id} placeholder={placeholder} value={value} onChange={(e: any) => onChange(e.target.value)} style={st.input} />; }
function TA({ id, placeholder, value, onChange, rows = 3 }: any) { return <textarea id={id} placeholder={placeholder} value={value} rows={rows} onChange={(e: any) => onChange(e.target.value)} style={st.textarea} />; }
function SF({ id, options, value, onChange, placeholder = 'Select…' }: any) {
  return <div style={{ position: 'relative' }}><select id={id} value={value} onChange={(e: any) => onChange(e.target.value)} style={st.select}><option value="">{placeholder}</option>{options.map((o: string) => <option key={o} value={o}>{o}</option>)}</select><span style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none', fontSize: '0.7rem' }}>▾</span></div>;
}
function YN({ id, value, onChange }: any) { return <SF id={id} options={['Yes', 'No']} value={value} onChange={onChange} />; }
function Row({ label, children, hint, required }: any) { return <div style={st.row}><Label required={required}>{label}</Label>{hint && <p style={st.hint}>{hint}</p>}{children}</div>; }
function Card({ title, badge, children }: any) { return <div style={st.card}>{title && <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}><span style={st.badge}>{badge}</span><h3 style={{ fontWeight: 600, color: '#1E293B', fontSize: '0.9375rem', margin: 0 }}>{title}</h3></div>}{children}</div>; }
function TwoCol({ children }: any) { return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>{children}</div>; }

const typeDescriptions: Record<string, string> = {
  'Acknowledgement': 'Formal acknowledgement that the complaint has been received — must be sent within 3 working days',
  'Holding update': 'Update to complainant where investigation will exceed the target period',
  'Final response': 'The full response setting out findings, outcome, and escalation rights',
  'Appeal response': 'The response to a complaint appeal / internal review',
  'External signposting': 'Letter or email directing the complainant to an external body',
};

function Section1({ data, set }: { data: CommunicationLogFormData; set: (k: string, v: string) => void }) {
  const typeDesc = typeDescriptions[data.s1_communicationType];
  return (
    <>
      <Card title="Communication information" badge={1}>
        <Row label="Feedback reference" required><TI id="s1_feedbackRef" placeholder="e.g. FB-0001" value={data.s1_feedbackRef} onChange={(v: string) => set('s1_feedbackRef', v)} /></Row>
        <Row label="Communication type" required>
          <SF id="s1_communicationType" options={['Acknowledgement', 'Holding update', 'Final response', 'Appeal response', 'External signposting', 'Other']} value={data.s1_communicationType} onChange={(v: string) => set('s1_communicationType', v)} />
        </Row>
        {typeDesc && (
          <div style={{ backgroundColor: '#EEF2FF', border: '1px solid #C7D2FE', borderRadius: '0.5rem', padding: '0.625rem 0.875rem', marginTop: '-0.5rem', marginBottom: '1.25rem' }}>
            <p style={{ fontSize: '0.8rem', color: '#4338CA', margin: 0 }}>{typeDesc}</p>
          </div>
        )}
        <TwoCol>
          <Row label="Date sent" required><TI id="s1_sentDate" type="date" value={data.s1_sentDate} onChange={(v: string) => set('s1_sentDate', v)} /></Row>
          <Row label="Method" required><SF id="s1_method" options={['Email', 'Letter (post)', 'Hand delivered', 'Phone (confirmed in writing)', 'Other']} value={data.s1_method} onChange={(v: string) => set('s1_method', v)} /></Row>
        </TwoCol>
        <TwoCol>
          <Row label="Sent by" required><TI id="s1_sentBy" placeholder="Name of sender" value={data.s1_sentBy} onChange={(v: string) => set('s1_sentBy', v)} /></Row>
          <Row label="Recipient name" required><TI id="s1_recipientName" placeholder="Name of recipient" value={data.s1_recipientName} onChange={(v: string) => set('s1_recipientName', v)} /></Row>
        </TwoCol>
        <Row label="Contact used" hint="Email address, postal address, or phone number used"><TI id="s1_contactUsed" placeholder="Contact detail used to send" value={data.s1_contactUsed} onChange={(v: string) => set('s1_contactUsed', v)} /></Row>
      </Card>
    </>
  );
}

function Section2({ data, set }: { data: CommunicationLogFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Content" badge={1}>
        <Row label="Subject / reference line"><TI id="s2_subjectLine" placeholder="e.g. Re: Complaint Reference FB-0001 — Acknowledgement" value={data.s2_subjectLine} onChange={(v: string) => set('s2_subjectLine', v)} /></Row>
        <Row label="Full communication content" hint="Paste or summarise the letter / email content sent"><TA id="s2_content" placeholder="Paste the full text of the communication, or a detailed summary…" rows={8} value={data.s2_content} onChange={(v: string) => set('s2_content', v)} /></Row>
        <Row label="Key points covered" hint="Bullet-point summary of the key topics addressed"><TA id="s2_keyPointsCovered" placeholder="• Complaint acknowledged&#10;• Investigator assigned: Jane Smith&#10;• Response expected by: [date]&#10;• Escalation rights explained" rows={4} value={data.s2_keyPointsCovered} onChange={(v: string) => set('s2_keyPointsCovered', v)} /></Row>
        <Row label="Next action required of recipient" hint="What, if anything, does the recipient need to do in response?"><TA id="s2_nextActionForRecipient" placeholder="e.g. No action required / Please confirm receipt / Please provide additional information by [date]" value={data.s2_nextActionForRecipient} onChange={(v: string) => set('s2_nextActionForRecipient', v)} /></Row>
      </Card>
      <Card title="Follow-up" badge={2}>
        <Row label="Follow-up required?"><YN id="s2_followUpRequired" value={data.s2_followUpRequired} onChange={(v: string) => set('s2_followUpRequired', v)} /></Row>
        {data.s2_followUpRequired === 'Yes' && (
          <>
            <TwoCol>
              <Row label="Follow-up due date"><TI id="s2_followUpDueDate" type="date" value={data.s2_followUpDueDate} onChange={(v: string) => set('s2_followUpDueDate', v)} /></Row>
              <Row label="Follow-up responsibility"><TI id="s2_followUpResponsibility" placeholder="Name responsible" value={data.s2_followUpResponsibility} onChange={(v: string) => set('s2_followUpResponsibility', v)} /></Row>
            </TwoCol>
          </>
        )}
      </Card>
    </>
  );
}

interface Props {
  initialData?: Partial<CommunicationLogFormData>;
  onSubmit?: (data: CommunicationLogFormData) => void;
  onSaveDraft?: (data: CommunicationLogFormData) => void;
}

export default function CommunicationLogForm({ initialData, onSubmit, onSaveDraft }: Props = {}) {
  const [formData, setFormData] = useState<CommunicationLogFormData>({ ...INITIAL_DATA, ...initialData });
  const [current, setCurrent] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [draftMsg, setDraftMsg] = useState(false);
  const set = useCallback((key: string, value: string) => { setFormData(prev => ({ ...prev, [key]: value })); }, []);
  const handleSaveDraft = () => { onSaveDraft?.(formData); setDraftMsg(true); setTimeout(() => setDraftMsg(false), 2500); };
  const sectionComponents = [<Section1 data={formData} set={set} />, <Section2 data={formData} set={set} />];
  const descriptions = ['Record who sent what, when, and how', 'Document the content of the communication and any follow-up required'];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'DM Sans', system-ui, sans-serif", backgroundColor: '#F3F4F8' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap'); * { box-sizing: border-box; }`}</style>
      <aside style={{ width: sidebarOpen ? '15rem' : '3.5rem', minWidth: sidebarOpen ? '15rem' : '3.5rem', backgroundColor: 'white', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', overflowX: 'hidden', transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: sidebarOpen ? 'space-between' : 'center', padding: sidebarOpen ? '0.75rem 0.75rem 0.75rem 1rem' : '0.75rem 0', borderBottom: '1px solid #F1F5F9', minHeight: '3.5rem', gap: '0.5rem' }}>
          {sidebarOpen && <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg><div><p style={{ fontSize: '0.625rem', fontWeight: 700, color: '#4F46E5', textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1, margin: 0 }}>Feedback Hub</p><p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.3, margin: 0 }}>Communication Log</p></div></div>}
          <button onClick={() => setSidebarOpen(o => !o)} style={{ width: '1.875rem', height: '1.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', flexShrink: 0 }}>
            {sidebarOpen ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M14 9l-3 3 3 3"/></svg> : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M13 9l3 3-3 3"/></svg>}
          </button>
        </div>
        <nav style={{ flex: 1, padding: sidebarOpen ? '0.875rem 0.625rem' : '0.875rem 0.375rem' }}>
          {SECTIONS.map((sec, i) => { const active = i === current; return <button key={sec.id} onClick={() => setCurrent(i)} title={!sidebarOpen ? sec.label : undefined} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.625rem', padding: sidebarOpen ? '0.6rem 0.75rem' : '0.6rem', borderRadius: '0.625rem', marginBottom: '0.125rem', border: 'none', cursor: 'pointer', justifyContent: sidebarOpen ? 'flex-start' : 'center', backgroundColor: active ? '#4F46E5' : 'transparent', color: active ? 'white' : '#475569' }}><span style={{ width: '1.375rem', height: '1.375rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'inherit' }}>{sec.lineIcon}</span>{sidebarOpen && <span style={{ fontSize: '0.8rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sec.short}</span>}</button>; })}
        </nav>
      </aside>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: 'rgba(255,255,255,0.95)', borderBottom: '1px solid #E2E8F0', padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backdropFilter: 'blur(8px)' }}>
          <div><p style={{ fontSize: '0.6875rem', color: '#94A3B8', fontWeight: 500, margin: 0 }}>Step {current + 1} of {SECTIONS.length}</p><p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1E293B', margin: 0 }}>{SECTIONS[current].label}</p></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {draftMsg && <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#059669', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><svg viewBox="0 0 16 16" style={{ width: '0.875rem', height: '0.875rem' }} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M2 8l4 4 8-8"/></svg>Draft saved ✓</span>}
            <button onClick={handleSaveDraft} style={{ padding: '0.4rem 0.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#475569', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>Save draft</button>
          </div>
        </header>
        <main style={{ flex: 1, padding: '2rem 1.5rem', maxWidth: '48rem', width: '100%', margin: '0 auto' }}>
          <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '2.75rem', height: '2.75rem', borderRadius: '0.75rem', backgroundColor: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4F46E5', flexShrink: 0 }}>{SECTIONS[current].lineIcon}</div>
            <div><h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1E293B', margin: 0 }}>{SECTIONS[current].label}</h1><p style={{ fontSize: '0.875rem', color: '#64748B', margin: 0 }}>{descriptions[current]}</p></div>
          </div>
          {sectionComponents[current]}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', paddingBottom: '3rem', marginTop: '0.5rem' }}>
            <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#475569', fontSize: '0.875rem', fontWeight: 600, cursor: current === 0 ? 'not-allowed' : 'pointer', opacity: current === 0 ? 0.4 : 1 }}>← Previous</button>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 500 }}>{current + 1} / {SECTIONS.length}</span>
            {current < SECTIONS.length - 1
              ? <button onClick={() => setCurrent(c => c + 1)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#4F46E5', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Next →</button>
              : <button onClick={() => onSubmit?.(formData)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#059669', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Log Communication ✓</button>
            }
          </div>
        </main>
      </div>
    </div>
  );
}
