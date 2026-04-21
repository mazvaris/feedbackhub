import React, { useState, useCallback } from 'react';

export interface AppealReviewFormData {
  s1_complaintRef: string;
  s1_dateAppealReceived: string;
  s1_appealReason: string;
  s1_appealReasonOther: string;
  s1_newEvidenceSubmitted: string;
  s1_newEvidenceDetails: string;
  s1_originalOutcome: string;
  s2_reviewerName: string;
  s2_reviewerIndependenceConfirmed: string;
  s2_reviewFindings: string;
  s2_reviewOutcome: string;
  s2_externalEscalationSignposted: string;
  s2_externalBody: string;
  s2_dateReviewResponseSent: string;
  s2_reviewMethodSent: string;
  s2_reviewNotes: string;
}

const INITIAL_DATA: AppealReviewFormData = {
  s1_complaintRef: '', s1_dateAppealReceived: '', s1_appealReason: '', s1_appealReasonOther: '', s1_newEvidenceSubmitted: '', s1_newEvidenceDetails: '', s1_originalOutcome: '',
  s2_reviewerName: '', s2_reviewerIndependenceConfirmed: '', s2_reviewFindings: '', s2_reviewOutcome: '', s2_externalEscalationSignposted: '', s2_externalBody: '', s2_dateReviewResponseSent: '', s2_reviewMethodSent: '', s2_reviewNotes: '',
};

const SECTIONS = [
  {
    id: 's1', label: 'Appeal Details', short: 'Appeal',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
    ),
  },
  {
    id: 's2', label: 'Internal Review', short: 'Review',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/><path d="M11 8v6M8 11h6"/>
      </svg>
    ),
  },
];

// ── Primitives ─────────────────────────────────────────────────────────────────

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

function Label({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return <label style={st.label}>{children}{required && <span style={{ color: '#6366F1', marginLeft: '0.25rem' }}>*</span>}</label>;
}
function TI({ id, placeholder, value, onChange, type = 'text' }: any) {
  return <input type={type} id={id} placeholder={placeholder} value={value} onChange={(e: any) => onChange(e.target.value)} style={st.input} />;
}
function TA({ id, placeholder, value, onChange, rows = 3 }: any) {
  return <textarea id={id} placeholder={placeholder} value={value} rows={rows} onChange={(e: any) => onChange(e.target.value)} style={st.textarea} />;
}
function SF({ id, options, value, onChange, placeholder = 'Select…' }: any) {
  return (
    <div style={{ position: 'relative' }}>
      <select id={id} value={value} onChange={(e: any) => onChange(e.target.value)} style={st.select}>
        <option value="">{placeholder}</option>
        {options.map((o: string) => <option key={o} value={o}>{o}</option>)}
      </select>
      <span style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none', fontSize: '0.7rem' }}>▾</span>
    </div>
  );
}
function YN({ id, value, onChange }: any) { return <SF id={id} options={['Yes', 'No']} value={value} onChange={onChange} />; }
function Row({ label, children, hint, required }: any) {
  return (
    <div style={st.row}>
      <Label required={required}>{label}</Label>
      {hint && <p style={st.hint}>{hint}</p>}
      {children}
    </div>
  );
}
function Card({ title, badge, children }: any) {
  return (
    <div style={st.card}>
      {title && <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}><span style={st.badge}>{badge}</span><h3 style={{ fontWeight: 600, color: '#1E293B', fontSize: '0.9375rem', margin: 0 }}>{title}</h3></div>}
      {children}
    </div>
  );
}
function TwoCol({ children }: any) { return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>{children}</div>; }

// ── Sections ───────────────────────────────────────────────────────────────────

function Section1({ data, set }: { data: AppealReviewFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Appeal received" badge={1}>
        <TwoCol>
          <Row label="Complaint reference" required>
            <TI id="s1_complaintRef" placeholder="e.g. FB-0001" value={data.s1_complaintRef} onChange={(v: string) => set('s1_complaintRef', v)} />
          </Row>
          <Row label="Date appeal received" required>
            <TI id="s1_dateAppealReceived" type="date" value={data.s1_dateAppealReceived} onChange={(v: string) => set('s1_dateAppealReceived', v)} />
          </Row>
        </TwoCol>
        <Row label="Original outcome being appealed">
          <SF id="s1_originalOutcome" options={['Upheld', 'Partially upheld', 'Not upheld', 'Ineligible']} value={data.s1_originalOutcome} onChange={(v: string) => set('s1_originalOutcome', v)} />
        </Row>
      </Card>
      <Card title="Grounds for appeal" badge={2}>
        <Row label="Reason for appeal" required>
          <SF id="s1_appealReason" options={['Disagreement with the outcome', 'Concern about process failure', 'Insufficient investigation', 'Complaint was misunderstood', 'Evidence was misinterpreted', 'New evidence available', 'Decision was unfair or unreasonable', 'Other']} value={data.s1_appealReason} onChange={(v: string) => set('s1_appealReason', v)} />
        </Row>
        {data.s1_appealReason === 'Other' && (
          <Row label="Other reason — details">
            <TA id="s1_appealReasonOther" placeholder="Describe the reason for appeal…" value={data.s1_appealReasonOther} onChange={(v: string) => set('s1_appealReasonOther', v)} />
          </Row>
        )}
        <Row label="New evidence submitted with appeal?">
          <YN id="s1_newEvidenceSubmitted" value={data.s1_newEvidenceSubmitted} onChange={(v: string) => set('s1_newEvidenceSubmitted', v)} />
        </Row>
        {data.s1_newEvidenceSubmitted === 'Yes' && (
          <Row label="Description of new evidence">
            <TA id="s1_newEvidenceDetails" placeholder="Describe the new evidence submitted and its relevance…" value={data.s1_newEvidenceDetails} onChange={(v: string) => set('s1_newEvidenceDetails', v)} />
          </Row>
        )}
      </Card>
    </>
  );
}

function Section2({ data, set }: { data: AppealReviewFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Reviewer assignment" badge={1}>
        <Row label="Reviewer name" required>
          <TI id="s2_reviewerName" placeholder="Name and role — must be different from original investigator" value={data.s2_reviewerName} onChange={(v: string) => set('s2_reviewerName', v)} />
        </Row>
        <Row label="Reviewer independence confirmed?" hint="The reviewer must not have been the original investigator or have a conflict of interest" required>
          <YN id="s2_reviewerIndependenceConfirmed" value={data.s2_reviewerIndependenceConfirmed} onChange={(v: string) => set('s2_reviewerIndependenceConfirmed', v)} />
        </Row>
        {data.s2_reviewerIndependenceConfirmed === 'No' && (
          <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '0.5rem', padding: '0.75rem 1rem', marginBottom: '1rem' }}>
            <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#DC2626', margin: 0 }}>Action required: Assign an independent reviewer before proceeding</p>
          </div>
        )}
      </Card>
      <Card title="Review findings and outcome" badge={2}>
        <Row label="Review findings" required hint="Describe the review of the original investigation — what was examined and what was found">
          <TA id="s2_reviewFindings" placeholder="Detail findings from the internal review…" rows={6} value={data.s2_reviewFindings} onChange={(v: string) => set('s2_reviewFindings', v)} />
        </Row>
        <Row label="Review outcome" required>
          <SF id="s2_reviewOutcome" options={['Original decision upheld', 'Original decision partially changed', 'Original decision overturned', 'Further investigation required']} value={data.s2_reviewOutcome} onChange={(v: string) => set('s2_reviewOutcome', v)} />
        </Row>
        <Row label="Review notes" hint="Any additional context, reasoning, or observations from the review">
          <TA id="s2_reviewNotes" placeholder="Additional notes from the internal review…" value={data.s2_reviewNotes} onChange={(v: string) => set('s2_reviewNotes', v)} />
        </Row>
      </Card>
      <Card title="Escalation signposting" badge={3}>
        <Row label="External escalation rights signposted?" hint="If the complainant remains dissatisfied, they must be informed of external escalation options">
          <YN id="s2_externalEscalationSignposted" value={data.s2_externalEscalationSignposted} onChange={(v: string) => set('s2_externalEscalationSignposted', v)} />
        </Row>
        {data.s2_externalEscalationSignposted === 'Yes' && (
          <Row label="External body signposted to">
            <SF id="s2_externalBody" options={['Local Government & Social Care Ombudsman', 'Parliamentary & Health Service Ombudsman', 'Care Quality Commission (CQC)', 'Integrated Care System (ICS)', 'Local Authority Complaints Team', 'Professional Body', 'Other']} value={data.s2_externalBody} onChange={(v: string) => set('s2_externalBody', v)} />
          </Row>
        )}
        <TwoCol>
          <Row label="Date review response sent">
            <TI id="s2_dateReviewResponseSent" type="date" value={data.s2_dateReviewResponseSent} onChange={(v: string) => set('s2_dateReviewResponseSent', v)} />
          </Row>
          <Row label="Method sent">
            <SF id="s2_reviewMethodSent" options={['Email', 'Letter (post)', 'Hand delivered']} value={data.s2_reviewMethodSent} onChange={(v: string) => set('s2_reviewMethodSent', v)} />
          </Row>
        </TwoCol>
      </Card>
    </>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────────

interface Props {
  initialData?: Partial<AppealReviewFormData>;
  onSubmit?: (data: AppealReviewFormData) => void;
  onSaveDraft?: (data: AppealReviewFormData) => void;
}

export default function AppealReviewForm({ initialData, onSubmit, onSaveDraft }: Props = {}) {
  const [formData, setFormData] = useState<AppealReviewFormData>({ ...INITIAL_DATA, ...initialData });
  const [current, setCurrent] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [draftMsg, setDraftMsg] = useState(false);

  const set = useCallback((key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleSaveDraft = () => { onSaveDraft?.(formData); setDraftMsg(true); setTimeout(() => setDraftMsg(false), 2500); };
  const sectionComponents = [<Section1 data={formData} set={set} />, <Section2 data={formData} set={set} />];
  const descriptions = ['Record the grounds and basis for the appeal', 'Conduct the internal review and record findings'];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'DM Sans', system-ui, sans-serif", backgroundColor: '#F3F4F8' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap'); * { box-sizing: border-box; }`}</style>
      <aside style={{ width: sidebarOpen ? '15rem' : '3.5rem', minWidth: sidebarOpen ? '15rem' : '3.5rem', backgroundColor: 'white', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', overflowX: 'hidden', transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: sidebarOpen ? 'space-between' : 'center', padding: sidebarOpen ? '0.75rem 0.75rem 0.75rem 1rem' : '0.75rem 0', borderBottom: '1px solid #F1F5F9', minHeight: '3.5rem', gap: '0.5rem' }}>
          {sidebarOpen && <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>
            <div><p style={{ fontSize: '0.625rem', fontWeight: 700, color: '#4F46E5', textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1, margin: 0 }}>Complaint</p><p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.3, margin: 0 }}>Appeal & Review</p></div>
          </div>}
          <button onClick={() => setSidebarOpen(o => !o)} style={{ width: '1.875rem', height: '1.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', flexShrink: 0 }}>
            {sidebarOpen ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M14 9l-3 3 3 3"/></svg> : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M13 9l3 3-3 3"/></svg>}
          </button>
        </div>
        <nav style={{ flex: 1, padding: sidebarOpen ? '0.875rem 0.625rem' : '0.875rem 0.375rem' }}>
          {SECTIONS.map((sec, i) => {
            const active = i === current;
            return <button key={sec.id} onClick={() => setCurrent(i)} title={!sidebarOpen ? sec.label : undefined} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.625rem', padding: sidebarOpen ? '0.6rem 0.75rem' : '0.6rem', borderRadius: '0.625rem', marginBottom: '0.125rem', border: 'none', cursor: 'pointer', justifyContent: sidebarOpen ? 'flex-start' : 'center', backgroundColor: active ? '#4F46E5' : 'transparent', color: active ? 'white' : '#475569' }}>
              <span style={{ width: '1.375rem', height: '1.375rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'inherit' }}>{sec.lineIcon}</span>
              {sidebarOpen && <span style={{ fontSize: '0.8rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sec.short}</span>}
            </button>;
          })}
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
              : <button onClick={() => onSubmit?.(formData)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#059669', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Record Appeal ✓</button>
            }
          </div>
        </main>
      </div>
    </div>
  );
}
