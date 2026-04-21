import type { CSSProperties, ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import AppealReviewForm from '@assets/forms/AppealReviewForm';
import CommunicationLogForm from '@assets/forms/CommunicationLogForm';
import ComplaintCaseForm from '@assets/forms/ComplaintCaseForm';
import ComplimentRecognitionForm from '@assets/forms/ComplimentRecognitionForm';
import ExternalEscalationForm from '@assets/forms/ExternalEscalationForm';
import OutcomeResponseForm from '@assets/forms/OutcomeResponseForm';
import SuggestionDecisionForm from '@assets/forms/SuggestionDecisionForm';
import TaskForm from '@assets/forms/TaskForm';
import type { ComplaintCaseFormData } from '@assets/forms/ComplaintCaseForm';
import { getNextStage } from '@/data/stages';
import { useFeedbackState } from '@/context/FeedbackContext';
import {
  applyAppealForm,
  applyComplaintCaseForm,
  applyComplimentForm,
  applyExternalEscalationForm,
  applyOutcomeResponseForm,
  applySuggestionForm,
  communicationFromForm,
  feedbackToAppealInitial,
  feedbackToComplaintCaseInitial,
  feedbackToComplimentInitial,
  feedbackToExternalInitial,
  feedbackToOutcomeInitial,
  feedbackToSuggestionInitial,
  taskFromForm,
} from '@/lib/formAdapters';
import { theme } from '@/theme/tokens';
import { isComplaintOverdue, ragForDueDate } from '@/utils/alertEngine';
import { todayIso } from '@/utils/workingDays';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'communications', label: 'Communications' },
  { id: 'outcome', label: 'Outcome' },
  { id: 'audit', label: 'Audit trail' },
] as const;

type FormOverlayId =
  | 'case'
  | 'task'
  | 'comm'
  | 'outcome'
  | 'appeal'
  | 'external'
  | 'compliment'
  | 'suggestion';

function FormWorkspace({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 400,
        background: '#F3F4F8',
        overflow: 'auto',
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 410,
          display: 'flex',
          justifyContent: 'flex-end',
          padding: '0.65rem 1rem',
          background: 'rgba(243,244,248,0.92)',
          borderBottom: '1px solid #E2E8F0',
          backdropFilter: 'blur(8px)',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            padding: '0.45rem 1rem',
            fontWeight: 700,
            borderRadius: 8,
            border: '1px solid #E2E8F0',
            background: 'white',
            cursor: 'pointer',
            fontSize: '0.875rem',
          }}
        >
          Close workspace
        </button>
      </div>
      {children}
    </div>,
    document.body,
  );
}

const overlayBtn: CSSProperties = {
  display: 'block',
  width: '100%',
  maxWidth: 420,
  padding: '0.65rem 1rem',
  marginBottom: '0.5rem',
  borderRadius: 10,
  border: '1px solid #4F46E5',
  background: '#EEF2FF',
  color: '#3730A3',
  fontWeight: 700,
  fontSize: '0.875rem',
  cursor: 'pointer',
  textAlign: 'left',
};

export function FeedbackDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { feedback, tasks, communications, dispatch } = useFeedbackState();
  const allTasks = tasks;
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('overview');
  const [formOverlay, setFormOverlay] = useState<FormOverlayId | null>(null);
  const today = todayIso();

  const f = feedback.find(x => x.id === id);

  const caseTasks = useMemo(() => tasks.filter(t => t.feedbackId === id), [tasks, id]);
  const caseComms = useMemo(() => communications.filter(c => c.feedbackId === id), [communications, id]);

  const timeline = useMemo(() => {
    const entries: { ts: string; label: string; detail: string }[] = [];
    if (!f) return entries;
    for (const a of f.auditTrail) {
      entries.push({ ts: a.timestamp, label: a.action, detail: a.detail });
    }
    for (const c of caseComms) {
      entries.push({
        ts: c.sentDate + 'T12:00:00.000Z',
        label: `Communication: ${c.type}`,
        detail: (c.subjectLine ? c.subjectLine + '\n' : '') + c.content.slice(0, 200),
      });
    }
    return entries.sort((a, b) => b.ts.localeCompare(a.ts));
  }, [f, caseComms]);

  if (!f) {
    return (
      <main style={{ padding: '2rem' }}>
        <p>Feedback not found.</p>
        <Link to="/register">Back to register</Link>
      </main>
    );
  }

  const nextStage = getNextStage(f.type, f.stage);
  const rag = ragForDueDate(f.dates.responseDue, Boolean(f.dates.responseSent), today);

  const logForm = (title: string) => {
    dispatch({
      type: 'ADD_AUDIT',
      id: f.id,
      entry: { action: 'form_saved', user: 'User', detail: title },
    });
  };

  const tryAdvance = () => {
    if (!nextStage) return;
    if (nextStage === 'Closed' && f.type === 'complaint') {
      if (!f.dates.responseSent) {
        window.alert('Set the final response sent date on the Outcome tab before closing.');
        return;
      }
    }
    dispatch({ type: 'ADVANCE_STAGE', id: f.id });
  };

  const tryClose = () => {
    if (f.type === 'complaint' && !f.dates.responseSent) {
      window.alert('Complaints should have a final response sent date before closure.');
      return;
    }
    if (f.type === 'suggestion' && f.suggestion.decision === 'pending') {
      window.alert('Record a decision on the Outcome tab before closing a suggestion.');
      return;
    }
    dispatch({ type: 'SET_STAGE', id: f.id, stage: 'Closed' });
    dispatch({
      type: 'UPDATE_FEEDBACK',
      id: f.id,
      updater: x => ({
        ...x,
        dates: { ...x.dates, closedDate: today },
        updatedAt: new Date().toISOString(),
      }),
    });
    logForm('Case marked closed');
  };

  const tabBar = (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1.25rem' }}>
      {tabs.map(t => (
        <button
          key={t.id}
          type="button"
          onClick={() => setTab(t.id)}
          style={{
            padding: '0.45rem 0.85rem',
            borderRadius: 8,
            border: tab === t.id ? 'none' : theme.cardBorder,
            background: tab === t.id ? theme.primary : 'white',
            color: tab === t.id ? 'white' : theme.body,
            fontWeight: 600,
            fontSize: '0.8rem',
            cursor: 'pointer',
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  );

  return (
    <main style={{ padding: '1rem 0 2rem' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 1rem' }}>
        <p style={{ margin: '0 0 0.25rem' }}>
          <Link to="/register" style={{ color: theme.primary, fontWeight: 600, fontSize: '0.85rem' }}>
            ← Register
          </Link>
        </p>
        <header style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 700, margin: 0 }}>
              {f.id} — {f.title}
            </h1>
            <span
              style={{
                padding: '0.2rem 0.6rem',
                borderRadius: 999,
                fontSize: '0.75rem',
                fontWeight: 700,
                background:
                  f.type === 'complaint' ? '#FEE2E2' : f.type === 'compliment' ? '#D1FAE5' : '#FEF3C7',
                color:
                  f.type === 'complaint' ? theme.complaint : f.type === 'compliment' ? theme.compliment : theme.suggestion,
              }}
            >
              {f.type}
            </span>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background:
                  rag === 'red' ? theme.complaint : rag === 'amber' ? theme.suggestion : theme.success,
              }}
              title="RAG (response due)"
            />
            {f.type === 'complaint' && isComplaintOverdue(f, today) && (
              <span style={{ color: theme.complaint, fontWeight: 700, fontSize: '0.8rem' }}>SLA overdue</span>
            )}
          </div>
          <p style={{ color: theme.secondary, margin: '0.35rem 0 0', fontSize: '0.9rem' }}>
            Stage: <strong>{f.stage}</strong> · Owner: {f.owner || '—'}
            {nextStage ? ` · Next: ${nextStage}` : ' · Terminal stage'}
          </p>
        </header>

        {tabBar}

        {tab === 'overview' && (
          <div
            style={{
              background: theme.cardBg,
              border: theme.cardBorder,
              borderRadius: theme.cardRadius,
              padding: '1.25rem',
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.875rem' }}>
              <div><strong>Received</strong><br />{f.dateReceived}</div>
              <div><strong>Method</strong><br />{f.method}</div>
              <div><strong>Service area</strong><br />{f.serviceArea}</div>
              <div><strong>Severity</strong><br />{f.severity}</div>
              <div><strong>Ack due</strong><br />{f.dates.acknowledgementDue || '—'}</div>
              <div><strong>Response due</strong><br />{f.dates.responseDue || '—'}</div>
            </div>
            <p style={{ marginTop: '1rem', fontSize: '0.9rem', lineHeight: 1.6 }}>{f.summary}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button
                type="button"
                onClick={tryAdvance}
                disabled={!nextStage}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: 8,
                  border: 'none',
                  background: nextStage ? theme.primary : theme.muted,
                  color: 'white',
                  fontWeight: 600,
                  cursor: nextStage ? 'pointer' : 'not-allowed',
                }}
              >
                Advance to next stage
              </button>
              {f.stage !== 'Closed' && (
                <button
                  type="button"
                  onClick={tryClose}
                  style={{
                    padding: '0.55rem 1rem',
                    borderRadius: 8,
                    border: theme.cardBorder,
                    background: theme.pageBg,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Mark closed
                </button>
              )}
            </div>

            {f.type === 'complaint' && (
              <>
                <hr style={{ margin: '1.5rem 0', border: 'none', borderTop: theme.cardBorder }} />
                <p style={{ fontWeight: 700, margin: '0 0 0.75rem', fontSize: '0.9rem' }}>Case record</p>
                <button type="button" style={overlayBtn} onClick={() => setFormOverlay('case')}>
                  Open complaint case record form (full workspace)
                </button>
              </>
            )}
          </div>
        )}

        {tab === 'timeline' && (
          <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.9rem', lineHeight: 1.7 }}>
            {timeline.map((e, i) => (
              <li key={i}>
                <strong>{e.ts.slice(0, 16).replace('T', ' ')}</strong> — {e.label}: {e.detail}
              </li>
            ))}
            {!timeline.length && <li>No events yet.</li>}
          </ul>
        )}

        {tab === 'tasks' && (
          <div>
            <ul style={{ fontSize: '0.875rem', margin: '0 0 1rem', paddingLeft: '1.1rem' }}>
              {caseTasks.map(t => (
                <li key={t.id}>
                  <strong>{t.id}</strong> {t.title} — {t.status} (due {t.dueDate || '—'})
                </li>
              ))}
              {!caseTasks.length && <li>No tasks</li>}
            </ul>
            <button type="button" style={overlayBtn} onClick={() => setFormOverlay('task')}>
              Add / update task (full workspace)
            </button>
          </div>
        )}

        {tab === 'communications' && (
          <div>
            <ul style={{ fontSize: '0.875rem', margin: '0 0 1rem', paddingLeft: '1.1rem' }}>
              {caseComms.map(c => (
                <li key={c.id}>
                  <strong>{c.sentDate}</strong> · {c.type} · {c.method}
                  <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem', margin: '0.25rem 0' }}>{c.content.slice(0, 400)}</pre>
                </li>
              ))}
              {!caseComms.length && <li>No communications logged</li>}
            </ul>
            <button type="button" style={overlayBtn} onClick={() => setFormOverlay('comm')}>
              Log communication (full workspace)
            </button>
          </div>
        )}

        {tab === 'outcome' && (
          <div style={{ fontSize: '0.9rem' }}>
            {f.type === 'complaint' && (
              <>
                <p style={{ color: theme.secondary, marginTop: 0 }}>Open each md-to-react-form workspace as needed.</p>
                <button type="button" style={overlayBtn} onClick={() => setFormOverlay('outcome')}>
                  Outcome & response form
                </button>
                <button type="button" style={overlayBtn} onClick={() => setFormOverlay('appeal')}>
                  Appeal review form
                </button>
                <button type="button" style={overlayBtn} onClick={() => setFormOverlay('external')}>
                  External escalation form
                </button>
              </>
            )}
            {f.type === 'compliment' && (
              <button type="button" style={overlayBtn} onClick={() => setFormOverlay('compliment')}>
                Compliment recognition form
              </button>
            )}
            {f.type === 'suggestion' && (
              <button type="button" style={overlayBtn} onClick={() => setFormOverlay('suggestion')}>
                Suggestion decision form
              </button>
            )}
          </div>
        )}

        {tab === 'audit' && (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: theme.cardBorder }}>
                <th style={{ padding: '0.5rem' }}>Time</th>
                <th style={{ padding: '0.5rem' }}>Action</th>
                <th style={{ padding: '0.5rem' }}>User</th>
                <th style={{ padding: '0.5rem' }}>Detail</th>
              </tr>
            </thead>
            <tbody>
              {[...f.auditTrail].reverse().map((a, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '0.5rem', whiteSpace: 'nowrap' }}>{a.timestamp}</td>
                  <td style={{ padding: '0.5rem' }}>{a.action}</td>
                  <td style={{ padding: '0.5rem' }}>{a.user}</td>
                  <td style={{ padding: '0.5rem' }}>{a.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {formOverlay === 'case' && f.type === 'complaint' && (
        <FormWorkspace onClose={() => setFormOverlay(null)}>
          <ComplaintCaseForm
            key={`cc-${f.id}-${f.updatedAt}`}
            initialData={{ ...feedbackToComplaintCaseInitial(f), s1_complaintRef: f.id } as ComplaintCaseFormData}
            onSubmit={data => {
              dispatch({ type: 'UPDATE_FEEDBACK', id: f.id, updater: x => applyComplaintCaseForm(x, data) });
              logForm('Complaint case form submitted');
              setFormOverlay(null);
            }}
          />
        </FormWorkspace>
      )}

      {formOverlay === 'task' && (
        <FormWorkspace onClose={() => setFormOverlay(null)}>
          <TaskForm
            key={`tf-${f.id}`}
            initialData={{ s1_feedbackRef: f.id }}
            onSubmit={data => {
              const task = taskFromForm(data, f.id, allTasks);
              dispatch({ type: 'ADD_TASK', payload: task });
              logForm(`Task added: ${task.id}`);
              setFormOverlay(null);
            }}
          />
        </FormWorkspace>
      )}

      {formOverlay === 'comm' && (
        <FormWorkspace onClose={() => setFormOverlay(null)}>
          <CommunicationLogForm
            key={`cl-${f.id}`}
            initialData={{ s1_feedbackRef: f.id }}
            onSubmit={data => {
              const c = communicationFromForm(data, f.id, communications);
              dispatch({ type: 'ADD_COMMUNICATION', payload: c });
              if (data.s1_communicationType === 'Acknowledgement' && f.type === 'complaint') {
                dispatch({
                  type: 'UPDATE_FEEDBACK',
                  id: f.id,
                  updater: x => ({
                    ...x,
                    dates: { ...x.dates, acknowledgementSent: data.s1_sentDate || x.dates.acknowledgementSent },
                    updatedAt: new Date().toISOString(),
                  }),
                });
              }
              if (data.s1_communicationType === 'Final response' && f.type === 'complaint') {
                dispatch({
                  type: 'UPDATE_FEEDBACK',
                  id: f.id,
                  updater: x => ({
                    ...x,
                    dates: { ...x.dates, responseSent: data.s1_sentDate || x.dates.responseSent },
                    updatedAt: new Date().toISOString(),
                  }),
                });
              }
              logForm(`Communication logged: ${c.id}`);
              setFormOverlay(null);
            }}
          />
        </FormWorkspace>
      )}

      {formOverlay === 'outcome' && f.type === 'complaint' && (
        <FormWorkspace onClose={() => setFormOverlay(null)}>
          <OutcomeResponseForm
            key={`or-${f.id}-${f.updatedAt}`}
            initialData={{ ...feedbackToOutcomeInitial(f), s1_complaintRef: f.id }}
            onSubmit={data => {
              dispatch({ type: 'UPDATE_FEEDBACK', id: f.id, updater: x => applyOutcomeResponseForm(x, data) });
              logForm('Outcome / response form submitted');
              setFormOverlay(null);
            }}
          />
        </FormWorkspace>
      )}

      {formOverlay === 'appeal' && f.type === 'complaint' && (
        <FormWorkspace onClose={() => setFormOverlay(null)}>
          <AppealReviewForm
            key={`ar-${f.id}`}
            initialData={{ ...feedbackToAppealInitial(f), s1_complaintRef: f.id }}
            onSubmit={data => {
              dispatch({ type: 'UPDATE_FEEDBACK', id: f.id, updater: x => applyAppealForm(x, data) });
              logForm('Appeal review saved');
              setFormOverlay(null);
            }}
          />
        </FormWorkspace>
      )}

      {formOverlay === 'external' && f.type === 'complaint' && (
        <FormWorkspace onClose={() => setFormOverlay(null)}>
          <ExternalEscalationForm
            key={`ex-${f.id}`}
            initialData={{ ...feedbackToExternalInitial(f), s1_complaintRef: f.id }}
            onSubmit={data => {
              dispatch({ type: 'UPDATE_FEEDBACK', id: f.id, updater: x => applyExternalEscalationForm(x, data) });
              logForm('External escalation saved');
              setFormOverlay(null);
            }}
          />
        </FormWorkspace>
      )}

      {formOverlay === 'compliment' && f.type === 'compliment' && (
        <FormWorkspace onClose={() => setFormOverlay(null)}>
          <ComplimentRecognitionForm
            key={`cr-${f.id}-${f.updatedAt}`}
            initialData={{ ...feedbackToComplimentInitial(f), s1_feedbackRef: f.id }}
            onSubmit={data => {
              dispatch({ type: 'UPDATE_FEEDBACK', id: f.id, updater: x => applyComplimentForm(x, data) });
              logForm('Compliment recognition saved');
              setFormOverlay(null);
            }}
          />
        </FormWorkspace>
      )}

      {formOverlay === 'suggestion' && f.type === 'suggestion' && (
        <FormWorkspace onClose={() => setFormOverlay(null)}>
          <SuggestionDecisionForm
            key={`sd-${f.id}-${f.updatedAt}`}
            initialData={{ ...feedbackToSuggestionInitial(f), s1_feedbackRef: f.id }}
            onSubmit={data => {
              dispatch({ type: 'UPDATE_FEEDBACK', id: f.id, updater: x => applySuggestionForm(x, data) });
              logForm('Suggestion decision saved');
              setFormOverlay(null);
            }}
          />
        </FormWorkspace>
      )}
    </main>
  );
}
