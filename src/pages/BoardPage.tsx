import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { stagesForType } from '@/data/stages';
import { useFeedbackState } from '@/context/FeedbackContext';
import type { FeedbackType } from '@/types/feedback';
import { theme } from '@/theme/tokens';
import { isAwaitingApproval, isComplaintOverdue, ragForDueDate } from '@/utils/alertEngine';
import { todayIso } from '@/utils/workingDays';

type BoardType = FeedbackType;

export function BoardPage() {
  const { feedback, dispatch, settings } = useFeedbackState();
  const [columnSet, setColumnSet] = useState<BoardType>('complaint');
  const [ownerQ, setOwnerQ] = useState('');
  const [severityQ, setSeverityQ] = useState('');
  const [serviceQ, setServiceQ] = useState('');
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const today = todayIso();

  const stages = useMemo(() => [...stagesForType(columnSet)], [columnSet]);

  const filtered = useMemo(() => {
    return feedback.filter(f => {
      if (f.type !== columnSet) return false;
      if (ownerQ && !f.owner.toLowerCase().includes(ownerQ.toLowerCase())) return false;
      if (severityQ && f.severity !== severityQ) return false;
      if (serviceQ && !f.serviceArea.toLowerCase().includes(serviceQ.toLowerCase())) return false;
      if (onlyOverdue && f.type === 'complaint' && !isComplaintOverdue(f, today)) return false;
      return true;
    });
  }, [feedback, columnSet, ownerQ, severityQ, serviceQ, onlyOverdue, today]);

  const applyQuick = (key: string) => {
    setOwnerQ('');
    setSeverityQ('');
    setServiceQ('');
    setOnlyOverdue(false);
    if (key === 'overdue') {
      setColumnSet('complaint');
      setOnlyOverdue(true);
    }
    if (key === 'safeguarding') {
      setColumnSet('complaint');
      /* filter below via local state */
    }
    if (key === 'approval') setColumnSet('complaint');
    if (key === 'manager') setColumnSet('complaint');
  };

  const [quickExtra, setQuickExtra] = useState<string | null>(null);

  const listForColumn = (stage: string) => {
    let list = filtered.filter(f => f.stage === stage);
    if (quickExtra === 'safeguarding') list = list.filter(f => f.flags.safeguarding);
    if (quickExtra === 'approval') list = list.filter(f => isAwaitingApproval(f));
    if (quickExtra === 'manager')
      list = list.filter(
        f =>
          f.flags.managerComplaint &&
          f.owner.toLowerCase() === settings.registeredManager.toLowerCase(),
      );
    return list;
  };

  const card = (f: (typeof feedback)[0]) => {
    const rag = ragForDueDate(f.dates.responseDue, Boolean(f.dates.responseSent), today);
    const ragColor = rag === 'red' ? theme.complaint : rag === 'amber' ? theme.suggestion : theme.success;
    const typeColor =
      f.type === 'complaint' ? theme.complaint : f.type === 'compliment' ? theme.compliment : theme.suggestion;
    return (
      <div
        key={f.id}
        style={{
          backgroundColor: theme.cardBg,
          border: theme.cardBorder,
          borderRadius: '0.75rem',
          padding: '0.75rem',
          marginBottom: '0.65rem',
          fontSize: '0.8125rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontWeight: 700, color: typeColor }}>{f.type}</span>
          <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: ragColor }} title="RAG" />
        </div>
        <Link to={`/feedback/${f.id}`} style={{ fontWeight: 700, color: theme.primary, textDecoration: 'none' }}>
          {f.id}
        </Link>
        <p style={{ margin: '0.35rem 0', fontWeight: 600, lineHeight: 1.35 }}>{f.title}</p>
        <p style={{ margin: 0, color: theme.muted, fontSize: '0.75rem' }}>
          Owner: {f.owner || '—'} · Due {f.dates.responseDue || '—'}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '0.35rem' }}>
          {f.flags.safeguarding && (
            <span style={{ background: '#FEE2E2', color: '#B91C1C', padding: '0.1rem 0.35rem', borderRadius: 4, fontSize: '0.65rem', fontWeight: 700 }}>
              Safeguarding
            </span>
          )}
          {f.type === 'complaint' && isComplaintOverdue(f, today) && (
            <span style={{ background: '#FEE2E2', color: '#B91C1C', padding: '0.1rem 0.35rem', borderRadius: 4, fontSize: '0.65rem', fontWeight: 700 }}>
              Overdue
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => dispatch({ type: 'ADVANCE_STAGE', id: f.id })}
          style={{
            marginTop: '0.5rem',
            width: '100%',
            padding: '0.35rem',
            borderRadius: 6,
            border: `1px solid ${theme.inputBorder}`,
            background: theme.pageBg,
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Advance stage <ChevronRight size={14} style={{ verticalAlign: 'middle' }} />
        </button>
      </div>
    );
  };

  return (
    <main style={{ padding: '1.5rem', overflowX: 'auto' }}>
      <header style={{ marginBottom: '1rem', maxWidth: '1400px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>Board</h1>
        <p style={{ color: theme.secondary, fontSize: '0.9rem', margin: '0.35rem 0 0' }}>
          Columns follow the workflow for the selected feedback type. Advance moves one step (test build).
        </p>
      </header>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          alignItems: 'center',
          marginBottom: '1rem',
          maxWidth: '1400px',
        }}
      >
        <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>
          Type columns{' '}
          <select
            value={columnSet}
            onChange={e => setColumnSet(e.target.value as BoardType)}
            style={{ marginLeft: 6, padding: '0.35rem 0.5rem', borderRadius: 6, border: theme.cardBorder }}
          >
            <option value="complaint">Complaint</option>
            <option value="compliment">Compliment</option>
            <option value="suggestion">Suggestion</option>
          </select>
        </label>
        <input
          placeholder="Owner contains…"
          value={ownerQ}
          onChange={e => setOwnerQ(e.target.value)}
          style={{ padding: '0.4rem 0.6rem', borderRadius: 6, border: theme.cardBorder, fontSize: '0.85rem' }}
        />
        <select
          value={severityQ}
          onChange={e => setSeverityQ(e.target.value)}
          style={{ padding: '0.4rem 0.5rem', borderRadius: 6, border: theme.cardBorder }}
        >
          <option value="">All severities</option>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
          <option value="critical">critical</option>
        </select>
        <input
          placeholder="Service area…"
          value={serviceQ}
          onChange={e => setServiceQ(e.target.value)}
          style={{ padding: '0.4rem 0.6rem', borderRadius: 6, border: theme.cardBorder, fontSize: '0.85rem' }}
        />
        <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}>
          <input type="checkbox" checked={onlyOverdue} onChange={e => setOnlyOverdue(e.target.checked)} />
          Overdue SLA only
        </label>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        {[
          { k: 'overdue', label: 'Overdue' },
          { k: 'safeguarding', label: 'Safeguarding' },
          { k: 'approval', label: 'Awaiting approval' },
          { k: 'manager', label: 'Manager complaints' },
        ].map(b => (
          <button
            key={b.k}
            type="button"
            onClick={() => {
              applyQuick(b.k);
              setQuickExtra(b.k === 'overdue' ? null : b.k);
            }}
            style={{
              padding: '0.4rem 0.75rem',
              borderRadius: 8,
              border: `1px solid ${theme.primary}`,
              background: quickExtra === b.k || (b.k === 'overdue' && onlyOverdue) ? theme.primary : 'white',
              color: quickExtra === b.k || (b.k === 'overdue' && onlyOverdue) ? 'white' : theme.primary,
              fontWeight: 600,
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            {b.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setQuickExtra(null);
            setOnlyOverdue(false);
          }}
          style={{ padding: '0.4rem 0.75rem', borderRadius: 8, border: theme.cardBorder, background: theme.pageBg, cursor: 'pointer' }}
        >
          Clear quick filters
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        {stages.map(st => (
          <div
            key={st}
            style={{
              flex: '1 0 160px',
              minWidth: 160,
              maxWidth: 220,
              background: '#E2E8F0',
              borderRadius: 12,
              padding: '0.5rem',
            }}
          >
            <p style={{ fontSize: '0.75rem', fontWeight: 700, margin: '0 0 0.5rem', color: theme.secondary }}>
              {st}
              <span style={{ color: theme.muted, fontWeight: 500 }}> ({listForColumn(st).length})</span>
            </p>
            {listForColumn(st).map(card)}
          </div>
        ))}
      </div>
    </main>
  );
}
