import React, { useState, useCallback } from 'react';

// ── Types ──────────────────────────────────────────────────────────────────────

export interface OutcomeResponseFormData {
  s1_complaintRef: string;
  s1_investigator: string;
  s1_issuesSummary: string;
  s1_findingsByIssue: string;
  s1_overallOutcome: string;
  s1_rootCause: string;
  s2_apologyNeeded: string;
  s2_apologyDetails: string;
  s2_remedialAction: string;
  s2_learningPoints: string;
  s2_policyChangeNeeded: string;
  s2_policyChangeDetails: string;
  s2_escalationRightsIncluded: string;
  s2_responseDraftContent: string;
  s3_reviewedBy: string;
  s3_reviewDate: string;
  s3_approvedBy: string;
  s3_approvalDate: string;
  s3_dateFinalResponseSent: string;
  s3_methodSent: string;
  s3_managerNotes: string;
}

const INITIAL_DATA: OutcomeResponseFormData = {
  s1_complaintRef: '', s1_investigator: '', s1_issuesSummary: '', s1_findingsByIssue: '', s1_overallOutcome: '', s1_rootCause: '',
  s2_apologyNeeded: '', s2_apologyDetails: '', s2_remedialAction: '', s2_learningPoints: '', s2_policyChangeNeeded: '', s2_policyChangeDetails: '', s2_escalationRightsIncluded: '', s2_responseDraftContent: '',
  s3_reviewedBy: '', s3_reviewDate: '', s3_approvedBy: '', s3_approvalDate: '', s3_dateFinalResponseSent: '', s3_methodSent: '', s3_managerNotes: '',
};

const SECTIONS = [
  {
    id: 's1', label: 'Investigation Findings', short: 'Findings',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
      </svg>
    ),
  },
  {
    id: 's2', label: 'Response & Remedy', short: 'Response',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    ),
  },
  {
    id: 's3', label: 'Approval & Sign-off', short: 'Approval',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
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
function TI({ id, placeholder, value, onChange, type = 'text' }: { id: string; placeholder?: string; value: string; onChange: (v: string) => void; type?: string }) {
  return <input type={type} id={id} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} style={st.input} />;
}
function TA({ id, placeholder, value, onChange, rows = 3 }: { id: string; placeholder?: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return <textarea id={id} placeholder={placeholder} value={value} rows={rows} onChange={e => onChange(e.target.value)} style={st.textarea} />;
}
function SF({ id, options, value, onChange, placeholder = 'Select…' }: { id: string; options: string[]; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div style={{ position: 'relative' }}>
      <select id={id} value={value} onChange={e => onChange(e.target.value)} style={st.select}>
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <span style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none', fontSize: '0.7rem' }}>▾</span>
    </div>
  );
}
function YN({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return <SF id={id} options={['Yes', 'No']} value={value} onChange={onChange} />;
}
function Row({ label, children, hint, required }: { label: string; children: React.ReactNode; hint?: string; required?: boolean }) {
  return (
    <div style={st.row}>
      <Label required={required}>{label}</Label>
      {hint && <p style={st.hint}>{hint}</p>}
      {children}
    </div>
  );
}
function Card({ title, badge, children }: { title?: string; badge?: number; children: React.ReactNode }) {
  return (
    <div style={st.card}>
      {title && <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}><span style={st.badge}>{badge}</span><h3 style={{ fontWeight: 600, color: '#1E293B', fontSize: '0.9375rem', margin: 0 }}>{title}</h3></div>}
      {children}
    </div>
  );
}
function TwoCol({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>{children}</div>;
}

// ── Outcome colour helper ──────────────────────────────────────────────────────

const outcomeColors: Record<string, string> = {
  'Upheld': '#DC2626',
  'Partially upheld': '#D97706',
  'Not upheld': '#059669',
  'Ineligible': '#6B7280',
};

// ── Sections ───────────────────────────────────────────────────────────────────

function Section1({ data, set }: { data: OutcomeResponseFormData; set: (k: string, v: string) => void }) {
  const outcomeColor = outcomeColors[data.s1_overallOutcome] || '#1E293B';
  return (
    <>
      <Card title="Case identification" badge={1}>
        <TwoCol>
          <Row label="Complaint reference" required>
            <TI id="s1_complaintRef" placeholder="e.g. FB-0001" value={data.s1_complaintRef} onChange={v => set('s1_complaintRef', v)} />
          </Row>
          <Row label="Investigator" required>
            <TI id="s1_investigator" placeholder="Name of investigator" value={data.s1_investigator} onChange={v => set('s1_investigator', v)} />
          </Row>
        </TwoCol>
      </Card>
      <Card title="Findings" badge={2}>
        <Row label="Issues investigated" hint="Brief list of the issues that were investigated">
          <TA id="s1_issuesSummary" placeholder="1. Issue one&#10;2. Issue two" rows={3} value={data.s1_issuesSummary} onChange={v => set('s1_issuesSummary', v)} />
        </Row>
        <Row label="Findings by issue" required hint="For each issue, state what was found, the evidence, and the conclusion">
          <TA id="s1_findingsByIssue" placeholder="Issue 1: …&#10;Issue 2: …" rows={6} value={data.s1_findingsByIssue} onChange={v => set('s1_findingsByIssue', v)} />
        </Row>
        <Row label="Overall outcome" required>
          <SF id="s1_overallOutcome" options={['Upheld', 'Partially upheld', 'Not upheld', 'Ineligible']} value={data.s1_overallOutcome} onChange={v => set('s1_overallOutcome', v)} />
        </Row>
        {data.s1_overallOutcome && (
          <div style={{ backgroundColor: `${outcomeColor}10`, border: `1px solid ${outcomeColor}30`, borderRadius: '0.5rem', padding: '0.75rem 1rem', marginTop: '-0.5rem', marginBottom: '1rem' }}>
            <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: outcomeColor, margin: 0 }}>Outcome recorded: {data.s1_overallOutcome}</p>
          </div>
        )}
        <Row label="Root cause / contributing factors" hint="What underlying causes or systemic issues contributed to this complaint?">
          <TA id="s1_rootCause" placeholder="Describe root cause and any contributing factors…" rows={4} value={data.s1_rootCause} onChange={v => set('s1_rootCause', v)} />
        </Row>
      </Card>
    </>
  );
}

function Section2({ data, set }: { data: OutcomeResponseFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Apology and remedy" badge={1}>
        <Row label="Apology required?" hint="Is an apology warranted based on the findings?">
          <YN id="s2_apologyNeeded" value={data.s2_apologyNeeded} onChange={v => set('s2_apologyNeeded', v)} />
        </Row>
        {data.s2_apologyNeeded === 'Yes' && (
          <Row label="Apology details" hint="What will the apology cover and how will it be communicated?">
            <TA id="s2_apologyDetails" placeholder="Describe the nature of the apology…" value={data.s2_apologyDetails} onChange={v => set('s2_apologyDetails', v)} />
          </Row>
        )}
        <Row label="Remedial action required" hint="Specific steps to be taken to address the complaint and prevent recurrence">
          <TA id="s2_remedialAction" placeholder="e.g. Staff to receive additional training, Care plan to be reviewed, Process updated…" rows={4} value={data.s2_remedialAction} onChange={v => set('s2_remedialAction', v)} />
        </Row>
        <Row label="Learning points" hint="What can be learnt from this complaint to improve the service?">
          <TA id="s2_learningPoints" placeholder="Key lessons learned and how they will be applied…" rows={3} value={data.s2_learningPoints} onChange={v => set('s2_learningPoints', v)} />
        </Row>
        <Row label="Policy or process change required?">
          <YN id="s2_policyChangeNeeded" value={data.s2_policyChangeNeeded} onChange={v => set('s2_policyChangeNeeded', v)} />
        </Row>
        {data.s2_policyChangeNeeded === 'Yes' && (
          <Row label="Describe the policy or process change">
            <TA id="s2_policyChangeDetails" placeholder="Which policy or process needs to change and how?" value={data.s2_policyChangeDetails} onChange={v => set('s2_policyChangeDetails', v)} />
          </Row>
        )}
      </Card>
      <Card title="Final response content" badge={2}>
        <Row label="Escalation and appeal rights included in response?" required hint="The response must include the complainant's right to appeal or escalate">
          <YN id="s2_escalationRightsIncluded" value={data.s2_escalationRightsIncluded} onChange={v => set('s2_escalationRightsIncluded', v)} />
        </Row>
        <Row label="Response draft content" required hint="Draft the full text of the final response letter or email">
          <TA id="s2_responseDraftContent" placeholder="Dear [Name],&#10;&#10;Thank you for your complaint received on [date]…&#10;&#10;Summary of issues:&#10;Findings:&#10;Outcome:&#10;Actions we are taking:&#10;Your right to appeal:&#10;&#10;Yours sincerely,&#10;[Investigator]" rows={12} value={data.s2_responseDraftContent} onChange={v => set('s2_responseDraftContent', v)} />
        </Row>
      </Card>
    </>
  );
}

function Section3({ data, set }: { data: OutcomeResponseFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Review and approval" badge={1}>
        <TwoCol>
          <Row label="Reviewed by" required>
            <TI id="s3_reviewedBy" placeholder="Name and role of reviewer" value={data.s3_reviewedBy} onChange={v => set('s3_reviewedBy', v)} />
          </Row>
          <Row label="Review date" required>
            <TI id="s3_reviewDate" type="date" value={data.s3_reviewDate} onChange={v => set('s3_reviewDate', v)} />
          </Row>
        </TwoCol>
        <TwoCol>
          <Row label="Approved by" required>
            <TI id="s3_approvedBy" placeholder="Name and role of approver" value={data.s3_approvedBy} onChange={v => set('s3_approvedBy', v)} />
          </Row>
          <Row label="Approval date" required>
            <TI id="s3_approvalDate" type="date" value={data.s3_approvalDate} onChange={v => set('s3_approvalDate', v)} />
          </Row>
        </TwoCol>
        <Row label="Manager notes" hint="Any notes from the review or approval process">
          <TA id="s3_managerNotes" placeholder="Notes from the approving manager…" value={data.s3_managerNotes} onChange={v => set('s3_managerNotes', v)} />
        </Row>
      </Card>
      <Card title="Dispatch" badge={2}>
        <TwoCol>
          <Row label="Date final response sent">
            <TI id="s3_dateFinalResponseSent" type="date" value={data.s3_dateFinalResponseSent} onChange={v => set('s3_dateFinalResponseSent', v)} />
          </Row>
          <Row label="Method sent">
            <SF id="s3_methodSent" options={['Email', 'Letter (post)', 'Hand delivered', 'Phone (followed up in writing)']} value={data.s3_methodSent} onChange={v => set('s3_methodSent', v)} />
          </Row>
        </TwoCol>
      </Card>
      <div style={{ backgroundColor: '#EEF2FF', border: '1px solid #C7D2FE', borderRadius: '1rem', padding: '1.25rem' }}>
        <h4 style={{ fontWeight: 600, color: '#3730A3', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Closure checklist</h4>
        <ol style={{ fontSize: '0.8125rem', color: '#4338CA', paddingLeft: '1.25rem', margin: 0, lineHeight: 1.7 }}>
          <li>Findings recorded for all issues raised</li>
          <li>Outcome decision entered (upheld / partially upheld / not upheld / ineligible)</li>
          <li>Remedial actions assigned to owners</li>
          <li>Learning points captured</li>
          <li>Response approved by manager</li>
          <li>Escalation and appeal rights included</li>
          <li>Final response sent to complainant</li>
          <li>Register updated with close date and outcome</li>
        </ol>
      </div>
    </>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────────

interface Props {
  initialData?: Partial<OutcomeResponseFormData>;
  onSubmit?: (data: OutcomeResponseFormData) => void;
  onSaveDraft?: (data: OutcomeResponseFormData) => void;
}

export default function OutcomeResponseForm({ initialData, onSubmit, onSaveDraft }: Props = {}) {
  const [formData, setFormData] = useState<OutcomeResponseFormData>({ ...INITIAL_DATA, ...initialData });
  const [current, setCurrent] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [draftMsg, setDraftMsg] = useState(false);

  const set = useCallback((key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleSaveDraft = () => { onSaveDraft?.(formData); setDraftMsg(true); setTimeout(() => setDraftMsg(false), 2500); };

  const sectionComponents = [
    <Section1 data={formData} set={set} />,
    <Section2 data={formData} set={set} />,
    <Section3 data={formData} set={set} />,
  ];

  const descriptions = [
    'Record findings for each issue investigated and the overall outcome',
    'Draft the response, apology, remedy, and learning points',
    'Get approval and confirm the final response has been sent',
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'DM Sans', system-ui, sans-serif", backgroundColor: '#F3F4F8' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap'); * { box-sizing: border-box; }`}</style>

      <aside style={{ width: sidebarOpen ? '15rem' : '3.5rem', minWidth: sidebarOpen ? '15rem' : '3.5rem', backgroundColor: 'white', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', overflowX: 'hidden', transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: sidebarOpen ? 'space-between' : 'center', padding: sidebarOpen ? '0.75rem 0.75rem 0.75rem 1rem' : '0.75rem 0', borderBottom: '1px solid #F1F5F9', minHeight: '3.5rem', gap: '0.5rem' }}>
          {sidebarOpen && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
              <div>
                <p style={{ fontSize: '0.625rem', fontWeight: 700, color: '#4F46E5', textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1, margin: 0 }}>Complaint</p>
                <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.3, margin: 0 }}>Outcome & Response</p>
              </div>
            </div>
          )}
          <button onClick={() => setSidebarOpen(o => !o)} style={{ width: '1.875rem', height: '1.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', flexShrink: 0 }}>
            {sidebarOpen
              ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M14 9l-3 3 3 3"/></svg>
              : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/><path d="M13 9l3 3-3 3"/></svg>
            }
          </button>
        </div>
        <nav style={{ flex: 1, padding: sidebarOpen ? '0.875rem 0.625rem' : '0.875rem 0.375rem' }}>
          {SECTIONS.map((sec, i) => {
            const active = i === current;
            return (
              <button key={sec.id} onClick={() => setCurrent(i)} title={!sidebarOpen ? sec.label : undefined} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.625rem', padding: sidebarOpen ? '0.6rem 0.75rem' : '0.6rem', borderRadius: '0.625rem', marginBottom: '0.125rem', border: 'none', cursor: 'pointer', justifyContent: sidebarOpen ? 'flex-start' : 'center', backgroundColor: active ? '#4F46E5' : 'transparent', color: active ? 'white' : '#475569' }}>
                <span style={{ width: '1.375rem', height: '1.375rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'inherit' }}>{sec.lineIcon}</span>
                {sidebarOpen && <span style={{ fontSize: '0.8rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sec.short}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: 'rgba(255,255,255,0.95)', borderBottom: '1px solid #E2E8F0', padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backdropFilter: 'blur(8px)' }}>
          <div>
            <p style={{ fontSize: '0.6875rem', color: '#94A3B8', fontWeight: 500, margin: 0 }}>Step {current + 1} of {SECTIONS.length}</p>
            <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1E293B', margin: 0 }}>{SECTIONS[current].label}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {draftMsg && <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#059669', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><svg viewBox="0 0 16 16" style={{ width: '0.875rem', height: '0.875rem' }} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M2 8l4 4 8-8"/></svg>Draft saved ✓</span>}
            <button onClick={handleSaveDraft} style={{ padding: '0.4rem 0.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#475569', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>Save draft</button>
          </div>
        </header>
        <main style={{ flex: 1, padding: '2rem 1.5rem', maxWidth: '48rem', width: '100%', margin: '0 auto' }}>
          <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '2.75rem', height: '2.75rem', borderRadius: '0.75rem', backgroundColor: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4F46E5', flexShrink: 0 }}>{SECTIONS[current].lineIcon}</div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1E293B', margin: 0 }}>{SECTIONS[current].label}</h1>
              <p style={{ fontSize: '0.875rem', color: '#64748B', margin: 0 }}>{descriptions[current]}</p>
            </div>
          </div>
          {sectionComponents[current]}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', paddingBottom: '3rem', marginTop: '0.5rem' }}>
            <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#475569', fontSize: '0.875rem', fontWeight: 600, cursor: current === 0 ? 'not-allowed' : 'pointer', opacity: current === 0 ? 0.4 : 1 }}>← Previous</button>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 500 }}>{current + 1} / {SECTIONS.length}</span>
            {current < SECTIONS.length - 1
              ? <button onClick={() => setCurrent(c => c + 1)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#4F46E5', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Next →</button>
              : <button onClick={() => onSubmit?.(formData)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#059669', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Record Outcome ✓</button>
            }
          </div>
        </main>
      </div>
    </div>
  );
}
