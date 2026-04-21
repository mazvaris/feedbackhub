import React, { useState, useCallback } from 'react';

// ── Types ──────────────────────────────────────────────────────────────────────

export interface ComplaintCaseFormData {
  s1_complaintRef: string;
  s1_investigator: string;
  s1_dateAcknowledged: string;
  s1_acknowledgementDue: string;
  s1_responseDue: string;
  s1_investigatorNotes: string;
  s2_issuesInvestigated: string;
  s2_actionsPlanned: string;
  s2_complainantClarificationNeeded: string;
  s2_clarificationNotes: string;
  s3_evidenceReviewed: string;
  s3_peopleInterviewed: string;
  s3_recordsChecked: string;
  s3_linkedIncidents: string;
  s3_progressNotes: string;
  s4_safeguardingTriggered: string;
  s4_safeguardingDetails: string;
  s4_dutyOfCandour: string;
  s4_dutyOfCandourDetails: string;
  s4_jointComplaint: string;
  s4_jointOrg: string;
  s4_delayReason: string;
  s4_investigationStatus: string;
  s4_managerReviewNotes: string;
}

const INITIAL_DATA: ComplaintCaseFormData = {
  s1_complaintRef: '', s1_investigator: '', s1_dateAcknowledged: '', s1_acknowledgementDue: '', s1_responseDue: '', s1_investigatorNotes: '',
  s2_issuesInvestigated: '', s2_actionsPlanned: '', s2_complainantClarificationNeeded: '', s2_clarificationNotes: '',
  s3_evidenceReviewed: '', s3_peopleInterviewed: '', s3_recordsChecked: '', s3_linkedIncidents: '', s3_progressNotes: '',
  s4_safeguardingTriggered: '', s4_safeguardingDetails: '', s4_dutyOfCandour: '', s4_dutyOfCandourDetails: '', s4_jointComplaint: '', s4_jointOrg: '', s4_delayReason: '', s4_investigationStatus: '', s4_managerReviewNotes: '',
};

// ── Constants ──────────────────────────────────────────────────────────────────

const SECTIONS = [
  {
    id: 's1', label: 'Case Assignment', short: 'Assignment',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>
      </svg>
    ),
  },
  {
    id: 's2', label: 'Issues & Scope', short: 'Issues',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/><path d="M11 8v6M8 11h6"/>
      </svg>
    ),
  },
  {
    id: 's3', label: 'Evidence & Investigation', short: 'Evidence',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/>
      </svg>
    ),
  },
  {
    id: 's4', label: 'Progress & Compliance', short: 'Progress',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
      </svg>
    ),
  },
];

// ── Primitives ─────────────────────────────────────────────────────────────────

const s = {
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
  return <label style={s.label}>{children}{required && <span style={{ color: '#6366F1', marginLeft: '0.25rem' }}>*</span>}</label>;
}
function TI({ id, placeholder, value, onChange, type = 'text' }: { id: string; placeholder?: string; value: string; onChange: (v: string) => void; type?: string }) {
  return <input type={type} id={id} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} style={s.input} />;
}
function TA({ id, placeholder, value, onChange, rows = 3 }: { id: string; placeholder?: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return <textarea id={id} placeholder={placeholder} value={value} rows={rows} onChange={e => onChange(e.target.value)} style={s.textarea} />;
}
function SF({ id, options, value, onChange, placeholder = 'Select…' }: { id: string; options: string[]; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div style={{ position: 'relative' }}>
      <select id={id} value={value} onChange={e => onChange(e.target.value)} style={s.select}>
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
    <div style={s.row}>
      <Label required={required}>{label}</Label>
      {hint && <p style={s.hint}>{hint}</p>}
      {children}
    </div>
  );
}
function Card({ title, badge, children }: { title?: string; badge?: number; children: React.ReactNode }) {
  return (
    <div style={s.card}>
      {title && <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}><span style={s.badge}>{badge}</span><h3 style={{ fontWeight: 600, color: '#1E293B', fontSize: '0.9375rem', margin: 0 }}>{title}</h3></div>}
      {children}
    </div>
  );
}
function TwoCol({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>{children}</div>;
}

// ── Sections ───────────────────────────────────────────────────────────────────

function Section1({ data, set }: { data: ComplaintCaseFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Case assignment details" badge={1}>
        <TwoCol>
          <Row label="Complaint reference" required>
            <TI id="s1_complaintRef" placeholder="e.g. FB-0001" value={data.s1_complaintRef} onChange={v => set('s1_complaintRef', v)} />
          </Row>
          <Row label="Assigned investigator" required>
            <TI id="s1_investigator" placeholder="Full name and role" value={data.s1_investigator} onChange={v => set('s1_investigator', v)} />
          </Row>
        </TwoCol>
        <TwoCol>
          <Row label="Date acknowledged">
            <TI id="s1_dateAcknowledged" type="date" value={data.s1_dateAcknowledged} onChange={v => set('s1_dateAcknowledged', v)} />
          </Row>
          <Row label="Acknowledgement due">
            <TI id="s1_acknowledgementDue" type="date" value={data.s1_acknowledgementDue} onChange={v => set('s1_acknowledgementDue', v)} />
          </Row>
        </TwoCol>
        <Row label="Response due date" hint="Target: 28 working days from receipt">
          <TI id="s1_responseDue" type="date" value={data.s1_responseDue} onChange={v => set('s1_responseDue', v)} />
        </Row>
        <Row label="Investigator notes" hint="Initial notes on the case, approach, or context">
          <TA id="s1_investigatorNotes" placeholder="Add any context or initial notes…" value={data.s1_investigatorNotes} onChange={v => set('s1_investigatorNotes', v)} />
        </Row>
      </Card>
    </>
  );
}

function Section2({ data, set }: { data: ComplaintCaseFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Issues under investigation" badge={1}>
        <Row label="Issues to be investigated" required hint="List each issue raised by the complainant, one per line">
          <TA id="s2_issuesInvestigated" placeholder="1. Issue one&#10;2. Issue two&#10;3. Issue three" rows={5} value={data.s2_issuesInvestigated} onChange={v => set('s2_issuesInvestigated', v)} />
        </Row>
        <Row label="Investigation actions planned" hint="What steps will the investigator take to address each issue?">
          <TA id="s2_actionsPlanned" placeholder="e.g. Review care records, Interview staff member, Contact complainant for clarification…" rows={4} value={data.s2_actionsPlanned} onChange={v => set('s2_actionsPlanned', v)} />
        </Row>
      </Card>
      <Card title="Complainant contact" badge={2}>
        <Row label="Complainant clarification needed?">
          <YN id="s2_complainantClarificationNeeded" value={data.s2_complainantClarificationNeeded} onChange={v => set('s2_complainantClarificationNeeded', v)} />
        </Row>
        {data.s2_complainantClarificationNeeded === 'Yes' && (
          <Row label="Clarification needed — details" hint="What needs to be clarified and with whom?">
            <TA id="s2_clarificationNotes" placeholder="Describe what clarification is needed…" value={data.s2_clarificationNotes} onChange={v => set('s2_clarificationNotes', v)} />
          </Row>
        )}
      </Card>
    </>
  );
}

function Section3({ data, set }: { data: ComplaintCaseFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Evidence gathered" badge={1}>
        <Row label="Evidence reviewed" hint="List all documents, records, and materials reviewed">
          <TA id="s3_evidenceReviewed" placeholder="e.g. Care records (01/01/2026–31/01/2026), Medication administration record, Incident report #42…" rows={4} value={data.s3_evidenceReviewed} onChange={v => set('s3_evidenceReviewed', v)} />
        </Row>
        <Row label="People spoken to / interviewed" hint="Names and roles of all individuals interviewed">
          <TA id="s3_peopleInterviewed" placeholder="e.g. Jane Smith (Care Worker), Dr A. Patel (GP), Client's daughter…" rows={3} value={data.s3_peopleInterviewed} onChange={v => set('s3_peopleInterviewed', v)} />
        </Row>
        <Row label="Records checked" hint="Specific records, logs, and files reviewed">
          <TA id="s3_recordsChecked" placeholder="e.g. Daily notes, Handover log, Risk assessment, Rotas…" rows={3} value={data.s3_recordsChecked} onChange={v => set('s3_recordsChecked', v)} />
        </Row>
      </Card>
      <Card title="Linked incidents and notes" badge={2}>
        <Row label="Linked incidents or previous complaints" hint="Reference numbers of any related incidents or prior complaints">
          <TI id="s3_linkedIncidents" placeholder="e.g. INC-234, FB-0098" value={data.s3_linkedIncidents} onChange={v => set('s3_linkedIncidents', v)} />
        </Row>
        <Row label="Investigation progress notes" hint="Running notes — what has been done, what is still to do">
          <TA id="s3_progressNotes" placeholder="Add ongoing investigation notes here…" rows={5} value={data.s3_progressNotes} onChange={v => set('s3_progressNotes', v)} />
        </Row>
      </Card>
    </>
  );
}

function Section4({ data, set }: { data: ComplaintCaseFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Compliance checks" badge={1}>
        <Row label="Safeguarding concern identified during investigation?">
          <YN id="s4_safeguardingTriggered" value={data.s4_safeguardingTriggered} onChange={v => set('s4_safeguardingTriggered', v)} />
        </Row>
        {data.s4_safeguardingTriggered === 'Yes' && (
          <Row label="Safeguarding action taken" hint="Describe the referral or action — this must also be recorded in the safeguarding log">
            <TA id="s4_safeguardingDetails" placeholder="Describe safeguarding actions taken…" value={data.s4_safeguardingDetails} onChange={v => set('s4_safeguardingDetails', v)} />
          </Row>
        )}
        <Row label="Duty of candour applies?">
          <YN id="s4_dutyOfCandour" value={data.s4_dutyOfCandour} onChange={v => set('s4_dutyOfCandour', v)} />
        </Row>
        {data.s4_dutyOfCandour === 'Yes' && (
          <Row label="Duty of candour — actions taken">
            <TA id="s4_dutyOfCandourDetails" placeholder="Describe how duty of candour has been fulfilled…" value={data.s4_dutyOfCandourDetails} onChange={v => set('s4_dutyOfCandourDetails', v)} />
          </Row>
        )}
        <Row label="Joint investigation with another organisation?">
          <YN id="s4_jointComplaint" value={data.s4_jointComplaint} onChange={v => set('s4_jointComplaint', v)} />
        </Row>
        {data.s4_jointComplaint === 'Yes' && (
          <Row label="Other organisation(s) involved">
            <TI id="s4_jointOrg" placeholder="Name of other organisation" value={data.s4_jointOrg} onChange={v => set('s4_jointOrg', v)} />
          </Row>
        )}
      </Card>
      <Card title="Investigation status" badge={2}>
        <Row label="Current investigation status" required>
          <SF id="s4_investigationStatus" options={['Open — in progress', 'On track', 'Delayed — within acceptable reason', 'Overdue — requires escalation', 'Awaiting information from complainant', 'Awaiting information from third party', 'Ready for outcome']} value={data.s4_investigationStatus} onChange={v => set('s4_investigationStatus', v)} />
        </Row>
        <Row label="Reason for delay (if response will exceed 28 days)" hint="Required if investigation is delayed — must be communicated to complainant">
          <TA id="s4_delayReason" placeholder="Explain reason for delay and any holding update sent to complainant…" value={data.s4_delayReason} onChange={v => set('s4_delayReason', v)} />
        </Row>
        <Row label="Manager review notes">
          <TA id="s4_managerReviewNotes" placeholder="Manager's notes following review of the investigation…" value={data.s4_managerReviewNotes} onChange={v => set('s4_managerReviewNotes', v)} />
        </Row>
      </Card>
    </>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────────

interface Props {
  initialData?: Partial<ComplaintCaseFormData>;
  onSubmit?: (data: ComplaintCaseFormData) => void;
  onSaveDraft?: (data: ComplaintCaseFormData) => void;
}

export default function ComplaintCaseForm({ initialData, onSubmit, onSaveDraft }: Props = {}) {
  const [formData, setFormData] = useState<ComplaintCaseFormData>({ ...INITIAL_DATA, ...initialData });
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
    <Section4 data={formData} set={set} />,
  ];

  const descriptions = [
    'Assign the investigator and record key dates',
    'Define the scope — what issues are being investigated',
    'Document evidence gathered and interviews conducted',
    'Record compliance checks and overall investigation status',
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'DM Sans', system-ui, sans-serif", backgroundColor: '#F3F4F8' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap'); * { box-sizing: border-box; }`}</style>

      <aside style={{ width: sidebarOpen ? '15rem' : '3.5rem', minWidth: sidebarOpen ? '15rem' : '3.5rem', backgroundColor: 'white', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', overflowX: 'hidden', transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: sidebarOpen ? 'space-between' : 'center', padding: sidebarOpen ? '0.75rem 0.75rem 0.75rem 1rem' : '0.75rem 0', borderBottom: '1px solid #F1F5F9', minHeight: '3.5rem', gap: '0.5rem' }}>
          {sidebarOpen && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>
              </svg>
              <div>
                <p style={{ fontSize: '0.625rem', fontWeight: 700, color: '#4F46E5', textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1, margin: 0 }}>Complaint</p>
                <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.3, margin: 0 }}>Case Record</p>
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
            {draftMsg && (
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#059669', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <svg viewBox="0 0 16 16" style={{ width: '0.875rem', height: '0.875rem' }} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M2 8l4 4 8-8"/></svg>
                Draft saved ✓
              </span>
            )}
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
            <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#475569', fontSize: '0.875rem', fontWeight: 600, cursor: current === 0 ? 'not-allowed' : 'pointer', opacity: current === 0 ? 0.4 : 1 }}>
              ← Previous
            </button>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 500 }}>{current + 1} / {SECTIONS.length}</span>
            {current < SECTIONS.length - 1
              ? <button onClick={() => setCurrent(c => c + 1)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#4F46E5', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Next →</button>
              : <button onClick={() => onSubmit?.(formData)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#059669', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Save Case Record ✓</button>
            }
          </div>
        </main>
      </div>
    </div>
  );
}
