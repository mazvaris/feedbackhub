import React, { useState, useCallback } from 'react';

export interface SuggestionDecisionFormData {
  s1_feedbackRef: string;
  s1_affectedArea: string;
  s1_suggestionSummary: string;
  s1_problemAddressed: string;
  s1_reviewedBy: string;
  s1_reviewDate: string;
  s1_feasibilityAssessment: string;
  s1_similarSuggestions: string;
  s2_decision: string;
  s2_decisionRationale: string;
  s2_implementationOwner: string;
  s2_implementationActions: string;
  s2_targetCompletionDate: string;
  s2_deferReviewDate: string;
  s2_feedbackProvidedToSuggester: string;
  s2_learningThemes: string;
  s2_qualityImprovementNoted: string;
  s3_implementationStatus: string;
  s3_outcomeDescription: string;
  s3_lessonsLearned: string;
  s3_caseClosed: string;
  s3_closeDate: string;
}

const INITIAL_DATA: SuggestionDecisionFormData = {
  s1_feedbackRef: '', s1_affectedArea: '', s1_suggestionSummary: '', s1_problemAddressed: '', s1_reviewedBy: '', s1_reviewDate: '', s1_feasibilityAssessment: '', s1_similarSuggestions: '',
  s2_decision: '', s2_decisionRationale: '', s2_implementationOwner: '', s2_implementationActions: '', s2_targetCompletionDate: '', s2_deferReviewDate: '', s2_feedbackProvidedToSuggester: '', s2_learningThemes: '', s2_qualityImprovementNoted: '',
  s3_implementationStatus: '', s3_outcomeDescription: '', s3_lessonsLearned: '', s3_caseClosed: '', s3_closeDate: '',
};

const SECTIONS = [
  {
    id: 's1', label: 'Suggestion Review', short: 'Review',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
      </svg>
    ),
  },
  {
    id: 's2', label: 'Decision & Planning', short: 'Decision',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M12 2v2M12 20v2M2 12h2M20 12h2M17.66 17.66l-1.41-1.41M6.34 17.66l1.41-1.41"/>
      </svg>
    ),
  },
  {
    id: 's3', label: 'Implementation & Closure', short: 'Closure',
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
  badge: { width: '2rem', height: '2rem', borderRadius: '50%', backgroundColor: '#D97706', color: 'white', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 } as React.CSSProperties,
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

const decisionColors: Record<string, { bg: string; border: string; text: string }> = {
  'Accept': { bg: '#ECFDF5', border: '#A7F3D0', text: '#065F46' },
  'Pilot': { bg: '#EFF6FF', border: '#BFDBFE', text: '#1E40AF' },
  'Defer': { bg: '#FFFBEB', border: '#FDE68A', text: '#92400E' },
  'Reject': { bg: '#FEF2F2', border: '#FECACA', text: '#991B1B' },
};

function Section1({ data, set }: { data: SuggestionDecisionFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Suggestion details" badge={1}>
        <TwoCol>
          <Row label="Feedback reference" required><TI id="s1_feedbackRef" placeholder="e.g. FB-0001" value={data.s1_feedbackRef} onChange={(v: string) => set('s1_feedbackRef', v)} /></Row>
          <Row label="Affected service area">
            <SF id="s1_affectedArea" options={['Adult social care', 'Community care', 'Residential care', 'Mental health', 'Learning disability support', 'Nursing', 'Domiciliary care', 'Administration', 'Management', 'Other']} value={data.s1_affectedArea} onChange={(v: string) => set('s1_affectedArea', v)} />
          </Row>
        </TwoCol>
        <Row label="Suggestion summary" required><TA id="s1_suggestionSummary" placeholder="Describe the suggestion…" rows={3} value={data.s1_suggestionSummary} onChange={(v: string) => set('s1_suggestionSummary', v)} /></Row>
        <Row label="Problem or opportunity addressed"><TA id="s1_problemAddressed" placeholder="What problem does this solve or what opportunity would it realise?" value={data.s1_problemAddressed} onChange={(v: string) => set('s1_problemAddressed', v)} /></Row>
      </Card>
      <Card title="Review" badge={2}>
        <TwoCol>
          <Row label="Reviewed by" required><TI id="s1_reviewedBy" placeholder="Name of service lead" value={data.s1_reviewedBy} onChange={(v: string) => set('s1_reviewedBy', v)} /></Row>
          <Row label="Review date" required><TI id="s1_reviewDate" type="date" value={data.s1_reviewDate} onChange={(v: string) => set('s1_reviewDate', v)} /></Row>
        </TwoCol>
        <Row label="Feasibility assessment" hint="Can this be done? What would it require?"><TA id="s1_feasibilityAssessment" placeholder="Assess feasibility, resource requirements, risks…" value={data.s1_feasibilityAssessment} onChange={(v: string) => set('s1_feasibilityAssessment', v)} /></Row>
        <Row label="Similar suggestions received previously?"><YN id="s1_similarSuggestions" value={data.s1_similarSuggestions} onChange={(v: string) => set('s1_similarSuggestions', v)} /></Row>
      </Card>
    </>
  );
}

function Section2({ data, set }: { data: SuggestionDecisionFormData; set: (k: string, v: string) => void }) {
  const dc = decisionColors[data.s2_decision];
  const isActionable = data.s2_decision === 'Accept' || data.s2_decision === 'Pilot';
  return (
    <>
      <Card title="Decision" badge={1}>
        <Row label="Decision" required>
          <SF id="s2_decision" options={['Accept', 'Pilot', 'Defer', 'Reject', 'Pending']} value={data.s2_decision} onChange={(v: string) => set('s2_decision', v)} />
        </Row>
        {dc && (
          <div style={{ backgroundColor: dc.bg, border: `1px solid ${dc.border}`, borderRadius: '0.5rem', padding: '0.75rem 1rem', marginTop: '-0.5rem', marginBottom: '1rem' }}>
            <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: dc.text, margin: 0 }}>Decision: {data.s2_decision}</p>
          </div>
        )}
        <Row label="Decision rationale" required hint="Explain why this decision was made — required for all decisions including rejections">
          <TA id="s2_decisionRationale" placeholder="Explain the reasoning behind this decision…" rows={4} value={data.s2_decisionRationale} onChange={(v: string) => set('s2_decisionRationale', v)} />
        </Row>
        {isActionable && (
          <>
            <Row label="Implementation owner" required><TI id="s2_implementationOwner" placeholder="Name and role" value={data.s2_implementationOwner} onChange={(v: string) => set('s2_implementationOwner', v)} /></Row>
            <Row label="Implementation actions"><TA id="s2_implementationActions" placeholder="Describe the steps to be taken…" rows={3} value={data.s2_implementationActions} onChange={(v: string) => set('s2_implementationActions', v)} /></Row>
            <Row label="Target completion date"><TI id="s2_targetCompletionDate" type="date" value={data.s2_targetCompletionDate} onChange={(v: string) => set('s2_targetCompletionDate', v)} /></Row>
          </>
        )}
        {data.s2_decision === 'Defer' && (
          <Row label="Review date for deferred suggestion"><TI id="s2_deferReviewDate" type="date" value={data.s2_deferReviewDate} onChange={(v: string) => set('s2_deferReviewDate', v)} /></Row>
        )}
      </Card>
      <Card title="Communication and learning" badge={2}>
        <Row label="Feedback provided to suggester?"><YN id="s2_feedbackProvidedToSuggester" value={data.s2_feedbackProvidedToSuggester} onChange={(v: string) => set('s2_feedbackProvidedToSuggester', v)} /></Row>
        <Row label="Learning / trend themes" hint="Are there recurring themes from multiple suggestions pointing to the same issue?"><TA id="s2_learningThemes" placeholder="e.g. Multiple suggestions about scheduling → trend emerging" value={data.s2_learningThemes} onChange={(v: string) => set('s2_learningThemes', v)} /></Row>
        <Row label="Quality improvement noted in dashboard?"><YN id="s2_qualityImprovementNoted" value={data.s2_qualityImprovementNoted} onChange={(v: string) => set('s2_qualityImprovementNoted', v)} /></Row>
      </Card>
    </>
  );
}

function Section3({ data, set }: { data: SuggestionDecisionFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Implementation progress" badge={1}>
        <Row label="Implementation status">
          <SF id="s3_implementationStatus" options={['Not started', 'In progress', 'Completed', 'Stalled', 'Cancelled']} value={data.s3_implementationStatus} onChange={(v: string) => set('s3_implementationStatus', v)} />
        </Row>
        <Row label="Outcome description" hint="What was the actual result of implementing (or not implementing) this suggestion?">
          <TA id="s3_outcomeDescription" placeholder="Describe the outcome…" rows={3} value={data.s3_outcomeDescription} onChange={(v: string) => set('s3_outcomeDescription', v)} />
        </Row>
        <Row label="Lessons learned"><TA id="s3_lessonsLearned" placeholder="What was learnt from reviewing and acting on this suggestion?" value={data.s3_lessonsLearned} onChange={(v: string) => set('s3_lessonsLearned', v)} /></Row>
      </Card>
      <Card title="Closure" badge={2}>
        <Row label="Case closed?"><YN id="s3_caseClosed" value={data.s3_caseClosed} onChange={(v: string) => set('s3_caseClosed', v)} /></Row>
        {data.s3_caseClosed === 'Yes' && (
          <Row label="Close date"><TI id="s3_closeDate" type="date" value={data.s3_closeDate} onChange={(v: string) => set('s3_closeDate', v)} /></Row>
        )}
      </Card>
      <div style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '1rem', padding: '1.25rem' }}>
        <h4 style={{ fontWeight: 600, color: '#92400E', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Note on ignored suggestions</h4>
        <p style={{ fontSize: '0.8125rem', color: '#B45309', margin: 0, lineHeight: 1.6 }}>The policy notes that suggestions which are consistently ignored can become complaints. Where a suggestion is rejected, ensure the rationale is clearly recorded and communicated to the suggester.</p>
      </div>
    </>
  );
}

interface Props {
  initialData?: Partial<SuggestionDecisionFormData>;
  onSubmit?: (data: SuggestionDecisionFormData) => void;
  onSaveDraft?: (data: SuggestionDecisionFormData) => void;
}

export default function SuggestionDecisionForm({ initialData, onSubmit, onSaveDraft }: Props = {}) {
  const [formData, setFormData] = useState<SuggestionDecisionFormData>({ ...INITIAL_DATA, ...initialData });
  const [current, setCurrent] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [draftMsg, setDraftMsg] = useState(false);
  const set = useCallback((key: string, value: string) => { setFormData(prev => ({ ...prev, [key]: value })); }, []);
  const handleSaveDraft = () => { onSaveDraft?.(formData); setDraftMsg(true); setTimeout(() => setDraftMsg(false), 2500); };
  const sectionComponents = [<Section1 data={formData} set={set} />, <Section2 data={formData} set={set} />, <Section3 data={formData} set={set} />];
  const descriptions = ['Review the suggestion and assess feasibility', 'Record the decision and plan implementation', 'Track progress and close the case'];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'DM Sans', system-ui, sans-serif", backgroundColor: '#F3F4F8' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap'); * { box-sizing: border-box; }`}</style>
      <aside style={{ width: sidebarOpen ? '15rem' : '3.5rem', minWidth: sidebarOpen ? '15rem' : '3.5rem', backgroundColor: 'white', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', overflowX: 'hidden', transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: sidebarOpen ? 'space-between' : 'center', padding: sidebarOpen ? '0.75rem 0.75rem 0.75rem 1rem' : '0.75rem 0', borderBottom: '1px solid #F1F5F9', minHeight: '3.5rem', gap: '0.5rem' }}>
          {sidebarOpen && <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M4.93 4.93l1.41 1.41M12 2v2M12 20v2M2 12h2M20 12h2M17.66 17.66l-1.41-1.41M6.34 17.66l1.41-1.41"/></svg><div><p style={{ fontSize: '0.625rem', fontWeight: 700, color: '#D97706', textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1, margin: 0 }}>Suggestion</p><p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.3, margin: 0 }}>Decision Record</p></div></div>}
          <button onClick={() => setSidebarOpen(o => !o)} style={{ width: '1.875rem', height: '1.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', flexShrink: 0 }}>
            {sidebarOpen ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M14 9l-3 3 3 3"/></svg> : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M13 9l3 3-3 3"/></svg>}
          </button>
        </div>
        <nav style={{ flex: 1, padding: sidebarOpen ? '0.875rem 0.625rem' : '0.875rem 0.375rem' }}>
          {SECTIONS.map((sec, i) => { const active = i === current; return <button key={sec.id} onClick={() => setCurrent(i)} title={!sidebarOpen ? sec.label : undefined} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.625rem', padding: sidebarOpen ? '0.6rem 0.75rem' : '0.6rem', borderRadius: '0.625rem', marginBottom: '0.125rem', border: 'none', cursor: 'pointer', justifyContent: sidebarOpen ? 'flex-start' : 'center', backgroundColor: active ? '#D97706' : 'transparent', color: active ? 'white' : '#475569' }}><span style={{ width: '1.375rem', height: '1.375rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'inherit' }}>{sec.lineIcon}</span>{sidebarOpen && <span style={{ fontSize: '0.8rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sec.short}</span>}</button>; })}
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
            <div style={{ width: '2.75rem', height: '2.75rem', borderRadius: '0.75rem', backgroundColor: '#FFFBEB', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D97706', flexShrink: 0 }}>{SECTIONS[current].lineIcon}</div>
            <div><h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1E293B', margin: 0 }}>{SECTIONS[current].label}</h1><p style={{ fontSize: '0.875rem', color: '#64748B', margin: 0 }}>{descriptions[current]}</p></div>
          </div>
          {sectionComponents[current]}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', paddingBottom: '3rem', marginTop: '0.5rem' }}>
            <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#475569', fontSize: '0.875rem', fontWeight: 600, cursor: current === 0 ? 'not-allowed' : 'pointer', opacity: current === 0 ? 0.4 : 1 }}>← Previous</button>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 500 }}>{current + 1} / {SECTIONS.length}</span>
            {current < SECTIONS.length - 1
              ? <button onClick={() => setCurrent(c => c + 1)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#D97706', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Next →</button>
              : <button onClick={() => onSubmit?.(formData)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#059669', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Save Decision ✓</button>
            }
          </div>
        </main>
      </div>
    </div>
  );
}
