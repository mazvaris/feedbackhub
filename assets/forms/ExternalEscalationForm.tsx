import React, { useState, useCallback } from 'react';

export interface ExternalEscalationFormData {
  s1_complaintRef: string;
  s1_externalBody: string;
  s1_externalBodyOther: string;
  s1_externalContactName: string;
  s1_externalReference: string;
  s1_referralDate: string;
  s1_leadershipNotified: string;
  s1_leadershipNotifiedWho: string;
  s2_informationRequested: string;
  s2_documentsSent: string;
  s2_dateSent: string;
  s2_responseDeadline: string;
  s2_organisationResponse: string;
  s2_processOutcome: string;
  s2_processConcluded: string;
  s2_dateConcluded: string;
  s2_notes: string;
}

const INITIAL_DATA: ExternalEscalationFormData = {
  s1_complaintRef: '', s1_externalBody: '', s1_externalBodyOther: '', s1_externalContactName: '', s1_externalReference: '', s1_referralDate: '', s1_leadershipNotified: '', s1_leadershipNotifiedWho: '',
  s2_informationRequested: '', s2_documentsSent: '', s2_dateSent: '', s2_responseDeadline: '', s2_organisationResponse: '', s2_processOutcome: '', s2_processConcluded: '', s2_dateConcluded: '', s2_notes: '',
};

const SECTIONS = [
  {
    id: 's1', label: 'External Body Details', short: 'External Body',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
      </svg>
    ),
  },
  {
    id: 's2', label: 'Cooperation & Response', short: 'Response',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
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

function Section1({ data, set }: { data: ExternalEscalationFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Escalation details" badge={1}>
        <TwoCol>
          <Row label="Complaint reference" required><TI id="s1_complaintRef" placeholder="e.g. FB-0001" value={data.s1_complaintRef} onChange={(v: string) => set('s1_complaintRef', v)} /></Row>
          <Row label="Referral date" required><TI id="s1_referralDate" type="date" value={data.s1_referralDate} onChange={(v: string) => set('s1_referralDate', v)} /></Row>
        </TwoCol>
        <Row label="External body" required>
          <SF id="s1_externalBody" options={['Local Government & Social Care Ombudsman (LGSCO)', 'Parliamentary & Health Service Ombudsman (PHSO)', 'Care Quality Commission (CQC)', 'Integrated Care System (ICS)', 'Local Authority Complaints Team', 'Professional Regulatory Body', 'Other']} value={data.s1_externalBody} onChange={(v: string) => set('s1_externalBody', v)} />
        </Row>
        {data.s1_externalBody === 'Other' && (
          <Row label="Other external body name"><TI id="s1_externalBodyOther" placeholder="Name of external body" value={data.s1_externalBodyOther} onChange={(v: string) => set('s1_externalBodyOther', v)} /></Row>
        )}
        <TwoCol>
          <Row label="External contact name"><TI id="s1_externalContactName" placeholder="Name of case handler" value={data.s1_externalContactName} onChange={(v: string) => set('s1_externalContactName', v)} /></Row>
          <Row label="External reference number"><TI id="s1_externalReference" placeholder="Reference given by external body" value={data.s1_externalReference} onChange={(v: string) => set('s1_externalReference', v)} /></Row>
        </TwoCol>
      </Card>
      <Card title="Internal notification" badge={2}>
        <Row label="Leadership notified?" hint="Senior leadership must be informed when a case is externally escalated">
          <YN id="s1_leadershipNotified" value={data.s1_leadershipNotified} onChange={(v: string) => set('s1_leadershipNotified', v)} />
        </Row>
        {data.s1_leadershipNotified === 'Yes' && (
          <Row label="Who was notified"><TI id="s1_leadershipNotifiedWho" placeholder="Names and roles notified" value={data.s1_leadershipNotifiedWho} onChange={(v: string) => set('s1_leadershipNotifiedWho', v)} /></Row>
        )}
      </Card>
    </>
  );
}

function Section2({ data, set }: { data: ExternalEscalationFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Information and documents" badge={1}>
        <Row label="Information / documents requested by external body" hint="List all materials requested">
          <TA id="s2_informationRequested" placeholder="e.g. Full complaint file, Care records (date range), Staff statements, Policy documents…" rows={4} value={data.s2_informationRequested} onChange={(v: string) => set('s2_informationRequested', v)} />
        </Row>
        <Row label="Documents / information sent?" required>
          <YN id="s2_documentsSent" value={data.s2_documentsSent} onChange={(v: string) => set('s2_documentsSent', v)} />
        </Row>
        {data.s2_documentsSent === 'Yes' && (
          <Row label="Date sent"><TI id="s2_dateSent" type="date" value={data.s2_dateSent} onChange={(v: string) => set('s2_dateSent', v)} /></Row>
        )}
        <Row label="Response deadline set by external body">
          <TI id="s2_responseDeadline" type="date" value={data.s2_responseDeadline} onChange={(v: string) => set('s2_responseDeadline', v)} />
        </Row>
      </Card>
      <Card title="Outcome" badge={2}>
        <Row label="Organisation's response to external body" hint="Summarise the organisation's position and response submitted">
          <TA id="s2_organisationResponse" placeholder="Describe the response submitted to the external body…" rows={4} value={data.s2_organisationResponse} onChange={(v: string) => set('s2_organisationResponse', v)} />
        </Row>
        <Row label="External process outcome" hint="What did the external body conclude?">
          <TA id="s2_processOutcome" placeholder="Decision / finding of the external body…" rows={3} value={data.s2_processOutcome} onChange={(v: string) => set('s2_processOutcome', v)} />
        </Row>
        <Row label="External process concluded?">
          <YN id="s2_processConcluded" value={data.s2_processConcluded} onChange={(v: string) => set('s2_processConcluded', v)} />
        </Row>
        {data.s2_processConcluded === 'Yes' && (
          <Row label="Date concluded"><TI id="s2_dateConcluded" type="date" value={data.s2_dateConcluded} onChange={(v: string) => set('s2_dateConcluded', v)} /></Row>
        )}
        <Row label="Notes"><TA id="s2_notes" placeholder="Any additional notes on the external escalation process…" value={data.s2_notes} onChange={(v: string) => set('s2_notes', v)} /></Row>
      </Card>
    </>
  );
}

interface Props {
  initialData?: Partial<ExternalEscalationFormData>;
  onSubmit?: (data: ExternalEscalationFormData) => void;
  onSaveDraft?: (data: ExternalEscalationFormData) => void;
}

export default function ExternalEscalationForm({ initialData, onSubmit, onSaveDraft }: Props = {}) {
  const [formData, setFormData] = useState<ExternalEscalationFormData>({ ...INITIAL_DATA, ...initialData });
  const [current, setCurrent] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [draftMsg, setDraftMsg] = useState(false);
  const set = useCallback((key: string, value: string) => { setFormData(prev => ({ ...prev, [key]: value })); }, []);
  const handleSaveDraft = () => { onSaveDraft?.(formData); setDraftMsg(true); setTimeout(() => setDraftMsg(false), 2500); };
  const sectionComponents = [<Section1 data={formData} set={set} />, <Section2 data={formData} set={set} />];
  const descriptions = ['Record which external body has been engaged and referral details', 'Document cooperation, response submitted, and external process outcome'];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'DM Sans', system-ui, sans-serif", backgroundColor: '#F3F4F8' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap'); * { box-sizing: border-box; }`}</style>
      <aside style={{ width: sidebarOpen ? '15rem' : '3.5rem', minWidth: sidebarOpen ? '15rem' : '3.5rem', backgroundColor: 'white', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', overflowX: 'hidden', transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: sidebarOpen ? 'space-between' : 'center', padding: sidebarOpen ? '0.75rem 0.75rem 0.75rem 1rem' : '0.75rem 0', borderBottom: '1px solid #F1F5F9', minHeight: '3.5rem', gap: '0.5rem' }}>
          {sidebarOpen && <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/></svg><div><p style={{ fontSize: '0.625rem', fontWeight: 700, color: '#4F46E5', textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1, margin: 0 }}>Complaint</p><p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.3, margin: 0 }}>External Escalation</p></div></div>}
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
              : <button onClick={() => onSubmit?.(formData)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#059669', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Save Escalation ✓</button>
            }
          </div>
        </main>
      </div>
    </div>
  );
}
