import React, { useState, useCallback } from 'react';

export interface ComplimentRecognitionFormData {
  s1_feedbackRef: string;
  s1_personPraised: string;
  s1_teamPraised: string;
  s1_serviceArea: string;
  s1_qualityTheme: string;
  s1_complimentSummary: string;
  s2_reviewedBy: string;
  s2_reviewDate: string;
  s2_teamLeadNotified: string;
  s2_recognitionActionTaken: string;
  s2_permissionToShare: string;
  s2_anonymised: string;
  s2_sharedWithStaff: string;
  s2_howShared: string;
  s2_addedToDashboard: string;
  s2_bestPracticeTag: string;
  s2_repeatPraise: string;
}

const INITIAL_DATA: ComplimentRecognitionFormData = {
  s1_feedbackRef: '', s1_personPraised: '', s1_teamPraised: '', s1_serviceArea: '', s1_qualityTheme: '', s1_complimentSummary: '',
  s2_reviewedBy: '', s2_reviewDate: '', s2_teamLeadNotified: '', s2_recognitionActionTaken: '', s2_permissionToShare: '', s2_anonymised: '', s2_sharedWithStaff: '', s2_howShared: '', s2_addedToDashboard: '', s2_bestPracticeTag: '', s2_repeatPraise: '',
};

const SECTIONS = [
  {
    id: 's1', label: 'Compliment Details', short: 'Details',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    ),
  },
  {
    id: 's2', label: 'Recognition & Sharing', short: 'Recognition',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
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
  badge: { width: '2rem', height: '2rem', borderRadius: '50%', backgroundColor: '#059669', color: 'white', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 } as React.CSSProperties,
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

function Section1({ data, set }: { data: ComplimentRecognitionFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Who received this compliment?" badge={1}>
        <Row label="Feedback reference" required><TI id="s1_feedbackRef" placeholder="e.g. FB-0001" value={data.s1_feedbackRef} onChange={(v: string) => set('s1_feedbackRef', v)} /></Row>
        <TwoCol>
          <Row label="Person praised"><TI id="s1_personPraised" placeholder="Name of staff member" value={data.s1_personPraised} onChange={(v: string) => set('s1_personPraised', v)} /></Row>
          <Row label="Team / service praised"><TI id="s1_teamPraised" placeholder="e.g. Night team, Ward B" value={data.s1_teamPraised} onChange={(v: string) => set('s1_teamPraised', v)} /></Row>
        </TwoCol>
        <Row label="Service area">
          <SF id="s1_serviceArea" options={['Adult social care', 'Community care', 'Residential care', 'Mental health', 'Learning disability support', 'Nursing', 'Domiciliary care', 'Administration', 'Management', 'Other']} value={data.s1_serviceArea} onChange={(v: string) => set('s1_serviceArea', v)} />
        </Row>
        <Row label="Quality theme" hint="What aspect of the service is being praised?">
          <SF id="s1_qualityTheme" options={['Staff kindness', 'Responsiveness', 'Professionalism', 'Quality of care', 'Communication', 'Reliability', 'Going above and beyond', 'Other']} value={data.s1_qualityTheme} onChange={(v: string) => set('s1_qualityTheme', v)} />
        </Row>
        <Row label="Compliment summary" required hint="Summarise what was said">
          <TA id="s1_complimentSummary" placeholder="Describe the compliment in the person's own words where possible…" rows={4} value={data.s1_complimentSummary} onChange={(v: string) => set('s1_complimentSummary', v)} />
        </Row>
      </Card>
    </>
  );
}

function Section2({ data, set }: { data: ComplimentRecognitionFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Review" badge={1}>
        <TwoCol>
          <Row label="Reviewed by" required><TI id="s2_reviewedBy" placeholder="Name of reviewer" value={data.s2_reviewedBy} onChange={(v: string) => set('s2_reviewedBy', v)} /></Row>
          <Row label="Review date" required><TI id="s2_reviewDate" type="date" value={data.s2_reviewDate} onChange={(v: string) => set('s2_reviewDate', v)} /></Row>
        </TwoCol>
        <Row label="Team lead / manager notified?">
          <YN id="s2_teamLeadNotified" value={data.s2_teamLeadNotified} onChange={(v: string) => set('s2_teamLeadNotified', v)} />
        </Row>
        <Row label="Recognition action taken" hint="e.g. Shared in team meeting, Added to staff notice board, Included in newsletter">
          <TA id="s2_recognitionActionTaken" placeholder="Describe how the compliment was recognised…" value={data.s2_recognitionActionTaken} onChange={(v: string) => set('s2_recognitionActionTaken', v)} />
        </Row>
        <Row label="Repeat praise for this person/team?" hint="Is this part of a pattern of positive feedback for the same person or area?">
          <YN id="s2_repeatPraise" value={data.s2_repeatPraise} onChange={(v: string) => set('s2_repeatPraise', v)} />
        </Row>
        {data.s2_repeatPraise === 'Yes' && (
          <Row label="Best practice tag" hint="Tag this pattern for the quality dashboard — e.g. 'Medication management excellence'">
            <TI id="s2_bestPracticeTag" placeholder="e.g. Staff communication — Ward B" value={data.s2_bestPracticeTag} onChange={(v: string) => set('s2_bestPracticeTag', v)} />
          </Row>
        )}
      </Card>
      <Card title="Sharing" badge={2}>
        <Row label="Permission to share?" hint="Has the person giving the compliment agreed it can be shared?">
          <YN id="s2_permissionToShare" value={data.s2_permissionToShare} onChange={(v: string) => set('s2_permissionToShare', v)} />
        </Row>
        <Row label="Anonymised before sharing?" hint="Required if sharing publicly or with wider staff without explicit permission">
          <YN id="s2_anonymised" value={data.s2_anonymised} onChange={(v: string) => set('s2_anonymised', v)} />
        </Row>
        <Row label="Shared with staff?">
          <YN id="s2_sharedWithStaff" value={data.s2_sharedWithStaff} onChange={(v: string) => set('s2_sharedWithStaff', v)} />
        </Row>
        {data.s2_sharedWithStaff === 'Yes' && (
          <Row label="How was it shared?">
            <SF id="s2_howShared" options={['Team meeting', 'Staff notice board', 'Team email', 'Newsletter', 'Supervision session', 'Internal intranet / portal', 'Other']} value={data.s2_howShared} onChange={(v: string) => set('s2_howShared', v)} />
          </Row>
        )}
        <Row label="Added to monthly quality dashboard?">
          <YN id="s2_addedToDashboard" value={data.s2_addedToDashboard} onChange={(v: string) => set('s2_addedToDashboard', v)} />
        </Row>
      </Card>
      <div style={{ backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '1rem', padding: '1.25rem' }}>
        <h4 style={{ fontWeight: 600, color: '#065F46', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Why recording compliments matters</h4>
        <p style={{ fontSize: '0.8125rem', color: '#047857', margin: 0, lineHeight: 1.6 }}>
          Compliments are logged as part of the quality assurance process. They identify best practice, support staff recognition, and feed into the monthly dashboard and trend analysis. They are equally valuable to the service as complaint and suggestion data.
        </p>
      </div>
    </>
  );
}

interface Props {
  initialData?: Partial<ComplimentRecognitionFormData>;
  onSubmit?: (data: ComplimentRecognitionFormData) => void;
  onSaveDraft?: (data: ComplimentRecognitionFormData) => void;
}

export default function ComplimentRecognitionForm({ initialData, onSubmit, onSaveDraft }: Props = {}) {
  const [formData, setFormData] = useState<ComplimentRecognitionFormData>({ ...INITIAL_DATA, ...initialData });
  const [current, setCurrent] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [draftMsg, setDraftMsg] = useState(false);
  const set = useCallback((key: string, value: string) => { setFormData(prev => ({ ...prev, [key]: value })); }, []);
  const handleSaveDraft = () => { onSaveDraft?.(formData); setDraftMsg(true); setTimeout(() => setDraftMsg(false), 2500); };
  const sectionComponents = [<Section1 data={formData} set={set} />, <Section2 data={formData} set={set} />];
  const descriptions = ['Record who and what received the compliment', 'Document recognition actions and how the compliment was shared'];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'DM Sans', system-ui, sans-serif", backgroundColor: '#F3F4F8' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap'); * { box-sizing: border-box; }`}</style>
      <aside style={{ width: sidebarOpen ? '15rem' : '3.5rem', minWidth: sidebarOpen ? '15rem' : '3.5rem', backgroundColor: 'white', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', overflowX: 'hidden', transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: sidebarOpen ? 'space-between' : 'center', padding: sidebarOpen ? '0.75rem 0.75rem 0.75rem 1rem' : '0.75rem 0', borderBottom: '1px solid #F1F5F9', minHeight: '3.5rem', gap: '0.5rem' }}>
          {sidebarOpen && <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg><div><p style={{ fontSize: '0.625rem', fontWeight: 700, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1, margin: 0 }}>Compliment</p><p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.3, margin: 0 }}>Recognition Record</p></div></div>}
          <button onClick={() => setSidebarOpen(o => !o)} style={{ width: '1.875rem', height: '1.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', flexShrink: 0 }}>
            {sidebarOpen ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M14 9l-3 3 3 3"/></svg> : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M13 9l3 3-3 3"/></svg>}
          </button>
        </div>
        <nav style={{ flex: 1, padding: sidebarOpen ? '0.875rem 0.625rem' : '0.875rem 0.375rem' }}>
          {SECTIONS.map((sec, i) => { const active = i === current; return <button key={sec.id} onClick={() => setCurrent(i)} title={!sidebarOpen ? sec.label : undefined} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.625rem', padding: sidebarOpen ? '0.6rem 0.75rem' : '0.6rem', borderRadius: '0.625rem', marginBottom: '0.125rem', border: 'none', cursor: 'pointer', justifyContent: sidebarOpen ? 'flex-start' : 'center', backgroundColor: active ? '#059669' : 'transparent', color: active ? 'white' : '#475569' }}><span style={{ width: '1.375rem', height: '1.375rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'inherit' }}>{sec.lineIcon}</span>{sidebarOpen && <span style={{ fontSize: '0.8rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sec.short}</span>}</button>; })}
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
            <div style={{ width: '2.75rem', height: '2.75rem', borderRadius: '0.75rem', backgroundColor: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#059669', flexShrink: 0 }}>{SECTIONS[current].lineIcon}</div>
            <div><h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1E293B', margin: 0 }}>{SECTIONS[current].label}</h1><p style={{ fontSize: '0.875rem', color: '#64748B', margin: 0 }}>{descriptions[current]}</p></div>
          </div>
          {sectionComponents[current]}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', paddingBottom: '3rem', marginTop: '0.5rem' }}>
            <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#475569', fontSize: '0.875rem', fontWeight: 600, cursor: current === 0 ? 'not-allowed' : 'pointer', opacity: current === 0 ? 0.4 : 1 }}>← Previous</button>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 500 }}>{current + 1} / {SECTIONS.length}</span>
            {current < SECTIONS.length - 1
              ? <button onClick={() => setCurrent(c => c + 1)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#059669', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Next →</button>
              : <button onClick={() => onSubmit?.(formData)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#059669', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Save Compliment ✓</button>
            }
          </div>
        </main>
      </div>
    </div>
  );
}
