import React, { useState, useCallback } from 'react';

export interface TaskFormData {
  s1_feedbackRef: string;
  s1_taskTitle: string;
  s1_taskDescription: string;
  s1_taskType: string;
  s1_owner: string;
  s1_dueDate: string;
  s1_priority: string;
  s2_status: string;
  s2_progressNotes: string;
  s2_completedDate: string;
  s2_completionNotes: string;
  s2_linkedStage: string;
}

const INITIAL_DATA: TaskFormData = {
  s1_feedbackRef: '', s1_taskTitle: '', s1_taskDescription: '', s1_taskType: '', s1_owner: '', s1_dueDate: '', s1_priority: '',
  s2_status: '', s2_progressNotes: '', s2_completedDate: '', s2_completionNotes: '', s2_linkedStage: '',
};

const SECTIONS = [
  {
    id: 's1', label: 'Task Details', short: 'Task',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
  {
    id: 's2', label: 'Progress & Completion', short: 'Progress',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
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

const priorityColors: Record<string, { bg: string; text: string; border: string }> = {
  'Low': { bg: '#F0FDF4', text: '#166534', border: '#BBF7D0' },
  'Medium': { bg: '#FFFBEB', text: '#92400E', border: '#FDE68A' },
  'High': { bg: '#FFF7ED', text: '#9A3412', border: '#FED7AA' },
  'Critical': { bg: '#FEF2F2', text: '#991B1B', border: '#FECACA' },
};

const statusColors: Record<string, { bg: string; text: string; border: string }> = {
  'Pending': { bg: '#F8FAFC', text: '#475569', border: '#E2E8F0' },
  'In progress': { bg: '#EFF6FF', text: '#1E40AF', border: '#BFDBFE' },
  'Completed': { bg: '#ECFDF5', text: '#065F46', border: '#A7F3D0' },
  'Overdue': { bg: '#FEF2F2', text: '#991B1B', border: '#FECACA' },
  'Blocked': { bg: '#FFF7ED', text: '#9A3412', border: '#FED7AA' },
};

function Label({ children, required }: any) { return <label style={st.label}>{children}{required && <span style={{ color: '#6366F1', marginLeft: '0.25rem' }}>*</span>}</label>; }
function TI({ id, placeholder, value, onChange, type = 'text' }: any) { return <input type={type} id={id} placeholder={placeholder} value={value} onChange={(e: any) => onChange(e.target.value)} style={st.input} />; }
function TA({ id, placeholder, value, onChange, rows = 3 }: any) { return <textarea id={id} placeholder={placeholder} value={value} rows={rows} onChange={(e: any) => onChange(e.target.value)} style={st.textarea} />; }
function SF({ id, options, value, onChange, placeholder = 'Select…' }: any) {
  return <div style={{ position: 'relative' }}><select id={id} value={value} onChange={(e: any) => onChange(e.target.value)} style={st.select}><option value="">{placeholder}</option>{options.map((o: string) => <option key={o} value={o}>{o}</option>)}</select><span style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none', fontSize: '0.7rem' }}>▾</span></div>;
}
function Row({ label, children, hint, required }: any) { return <div style={st.row}><Label required={required}>{label}</Label>{hint && <p style={st.hint}>{hint}</p>}{children}</div>; }
function Card({ title, badge, children }: any) { return <div style={st.card}>{title && <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}><span style={st.badge}>{badge}</span><h3 style={{ fontWeight: 600, color: '#1E293B', fontSize: '0.9375rem', margin: 0 }}>{title}</h3></div>}{children}</div>; }
function TwoCol({ children }: any) { return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>{children}</div>; }

function Section1({ data, set }: { data: TaskFormData; set: (k: string, v: string) => void }) {
  const pc = priorityColors[data.s1_priority];
  return (
    <>
      <Card title="Task details" badge={1}>
        <Row label="Feedback reference" required><TI id="s1_feedbackRef" placeholder="e.g. FB-0001" value={data.s1_feedbackRef} onChange={(v: string) => set('s1_feedbackRef', v)} /></Row>
        <Row label="Task title" required><TI id="s1_taskTitle" placeholder="Brief task title" value={data.s1_taskTitle} onChange={(v: string) => set('s1_taskTitle', v)} /></Row>
        <Row label="Task type" required>
          <SF id="s1_taskType" options={['Send acknowledgement', 'Gather evidence', 'Interview staff', 'Review records', 'Contact complainant', 'Draft response', 'Get manager approval', 'Send final response', 'Complete action plan', 'Share learning', 'Safeguarding referral', 'External cooperation', 'Close case', 'Other']} value={data.s1_taskType} onChange={(v: string) => set('s1_taskType', v)} />
        </Row>
        <Row label="Description" hint="Describe what needs to be done in enough detail for the owner to act without further briefing">
          <TA id="s1_taskDescription" placeholder="Describe the task in detail…" rows={3} value={data.s1_taskDescription} onChange={(v: string) => set('s1_taskDescription', v)} />
        </Row>
      </Card>
      <Card title="Assignment and deadline" badge={2}>
        <TwoCol>
          <Row label="Owner" required><TI id="s1_owner" placeholder="Name of person responsible" value={data.s1_owner} onChange={(v: string) => set('s1_owner', v)} /></Row>
          <Row label="Due date" required><TI id="s1_dueDate" type="date" value={data.s1_dueDate} onChange={(v: string) => set('s1_dueDate', v)} /></Row>
        </TwoCol>
        <Row label="Priority" required>
          <SF id="s1_priority" options={['Low', 'Medium', 'High', 'Critical']} value={data.s1_priority} onChange={(v: string) => set('s1_priority', v)} />
        </Row>
        {pc && (
          <div style={{ backgroundColor: pc.bg, border: `1px solid ${pc.border}`, borderRadius: '0.5rem', padding: '0.5rem 0.875rem', marginTop: '-0.5rem' }}>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: pc.text, margin: 0 }}>Priority: {data.s1_priority}</p>
          </div>
        )}
      </Card>
    </>
  );
}

function Section2({ data, set }: { data: TaskFormData; set: (k: string, v: string) => void }) {
  const sc = statusColors[data.s2_status];
  return (
    <>
      <Card title="Task status" badge={1}>
        <Row label="Linked stage" hint="Which case stage does this task belong to?">
          <SF id="s2_linkedStage" options={['New', 'Triage', 'Acknowledged', 'Investigating', 'Response Drafted', 'Response Sent', 'Resolved Pending Confirmation', 'Appeal', 'External Escalation', 'Closed']} value={data.s2_linkedStage} onChange={(v: string) => set('s2_linkedStage', v)} />
        </Row>
        <Row label="Status" required>
          <SF id="s2_status" options={['Pending', 'In progress', 'Completed', 'Overdue', 'Blocked']} value={data.s2_status} onChange={(v: string) => set('s2_status', v)} />
        </Row>
        {sc && (
          <div style={{ backgroundColor: sc.bg, border: `1px solid ${sc.border}`, borderRadius: '0.5rem', padding: '0.5rem 0.875rem', marginTop: '-0.5rem', marginBottom: '1.25rem' }}>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: sc.text, margin: 0 }}>Status: {data.s2_status}</p>
          </div>
        )}
        <Row label="Progress notes" hint="Running notes on what has been done and what remains"><TA id="s2_progressNotes" placeholder="Add progress notes here…" rows={4} value={data.s2_progressNotes} onChange={(v: string) => set('s2_progressNotes', v)} /></Row>
      </Card>
      {(data.s2_status === 'Completed') && (
        <Card title="Completion" badge={2}>
          <Row label="Date completed"><TI id="s2_completedDate" type="date" value={data.s2_completedDate} onChange={(v: string) => set('s2_completedDate', v)} /></Row>
          <Row label="Completion notes" hint="Describe how the task was completed and any relevant outcome"><TA id="s2_completionNotes" placeholder="Describe the outcome of this task…" value={data.s2_completionNotes} onChange={(v: string) => set('s2_completionNotes', v)} /></Row>
        </Card>
      )}
    </>
  );
}

interface Props {
  initialData?: Partial<TaskFormData>;
  onSubmit?: (data: TaskFormData) => void;
  onSaveDraft?: (data: TaskFormData) => void;
}

export default function TaskForm({ initialData, onSubmit, onSaveDraft }: Props = {}) {
  const [formData, setFormData] = useState<TaskFormData>({ ...INITIAL_DATA, ...initialData });
  const [current, setCurrent] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [draftMsg, setDraftMsg] = useState(false);
  const set = useCallback((key: string, value: string) => { setFormData(prev => ({ ...prev, [key]: value })); }, []);
  const handleSaveDraft = () => { onSaveDraft?.(formData); setDraftMsg(true); setTimeout(() => setDraftMsg(false), 2500); };
  const sectionComponents = [<Section1 data={formData} set={set} />, <Section2 data={formData} set={set} />];
  const descriptions = ['Define the task, assign it to an owner, and set a deadline', 'Track progress and record completion'];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'DM Sans', system-ui, sans-serif", backgroundColor: '#F3F4F8' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap'); * { box-sizing: border-box; }`}</style>
      <aside style={{ width: sidebarOpen ? '15rem' : '3.5rem', minWidth: sidebarOpen ? '15rem' : '3.5rem', backgroundColor: 'white', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', overflowX: 'hidden', transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: sidebarOpen ? 'space-between' : 'center', padding: sidebarOpen ? '0.75rem 0.75rem 0.75rem 1rem' : '0.75rem 0', borderBottom: '1px solid #F1F5F9', minHeight: '3.5rem', gap: '0.5rem' }}>
          {sidebarOpen && <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg><div><p style={{ fontSize: '0.625rem', fontWeight: 700, color: '#4F46E5', textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1, margin: 0 }}>Feedback Hub</p><p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.3, margin: 0 }}>Task</p></div></div>}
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
              : <button onClick={() => onSubmit?.(formData)} style={{ padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#059669', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>Save Task ✓</button>
            }
          </div>
        </main>
      </div>
    </div>
  );
}
