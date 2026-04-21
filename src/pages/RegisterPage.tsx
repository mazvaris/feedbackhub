import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFeedbackState } from '@/context/FeedbackContext';
import { downloadCsv, feedbackToCsvRows } from '@/utils/exportCSV';
import { calendarDaysOpen, todayIso } from '@/utils/workingDays';
import { isComplaintOverdue } from '@/utils/alertEngine';
import { theme } from '@/theme/tokens';

export function RegisterPage() {
  const { feedback } = useFeedbackState();
  const [q, setQ] = useState('');
  const [typeF, setTypeF] = useState('');
  const today = todayIso();

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return feedback.filter(f => {
      if (typeF && f.type !== typeF) return false;
      if (!needle) return true;
      return (
        f.id.toLowerCase().includes(needle) ||
        f.title.toLowerCase().includes(needle) ||
        f.complainantName.toLowerCase().includes(needle) ||
        f.summary.toLowerCase().includes(needle)
      );
    });
  }, [feedback, q, typeF]);

  return (
    <main style={{ padding: '1.5rem 2rem' }}>
      <header style={{ marginBottom: '1rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>Register</h1>
        <p style={{ color: theme.secondary, fontSize: '0.9rem', margin: '0.35rem 0 0' }}>
          Search, filter, and export the feedback register.
        </p>
      </header>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem', alignItems: 'center' }}>
        <input
          placeholder="Search ID, name, keyword…"
          value={q}
          onChange={e => setQ(e.target.value)}
          style={{ flex: '1 1 220px', padding: '0.5rem 0.75rem', borderRadius: 8, border: theme.cardBorder, maxWidth: 360 }}
        />
        <select
          value={typeF}
          onChange={e => setTypeF(e.target.value)}
          style={{ padding: '0.5rem', borderRadius: 8, border: theme.cardBorder }}
        >
          <option value="">All types</option>
          <option value="complaint">Complaint</option>
          <option value="compliment">Compliment</option>
          <option value="suggestion">Suggestion</option>
        </select>
        <button
          type="button"
          onClick={() => downloadCsv(`feedback-register-${today}.csv`, feedbackToCsvRows(rows))}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: 8,
            border: 'none',
            background: theme.primary,
            color: 'white',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Export CSV ({rows.length})
        </button>
      </div>

      <div style={{ overflowX: 'auto', border: theme.cardBorder, borderRadius: theme.cardRadius, background: theme.cardBg }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
          <thead>
            <tr style={{ background: theme.pageBg, textAlign: 'left' }}>
              {[
                'ID',
                'Type',
                'Complainant',
                'Client',
                'Stage',
                'Owner',
                'Severity',
                'Ack due',
                'Response due',
                'Days open',
                'Flags',
              ].map(h => (
                <th key={h} style={{ padding: '0.65rem 0.5rem', fontWeight: 700, borderBottom: theme.cardBorder }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(f => (
              <tr key={f.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                <td style={{ padding: '0.5rem' }}>
                  <Link to={`/feedback/${f.id}`} style={{ color: theme.primary, fontWeight: 700 }}>
                    {f.id}
                  </Link>
                </td>
                <td style={{ padding: '0.5rem' }}>{f.type}</td>
                <td style={{ padding: '0.5rem' }}>{f.anonymous ? 'Anonymous' : f.complainantName}</td>
                <td style={{ padding: '0.5rem' }}>{f.clientName}</td>
                <td style={{ padding: '0.5rem' }}>{f.stage}</td>
                <td style={{ padding: '0.5rem' }}>{f.owner}</td>
                <td style={{ padding: '0.5rem' }}>{f.severity}</td>
                <td style={{ padding: '0.5rem', color: f.type === 'complaint' && f.dates.acknowledgementDue < today && !f.dates.acknowledgementSent ? theme.complaint : undefined }}>
                  {f.dates.acknowledgementDue || '—'}
                </td>
                <td style={{ padding: '0.5rem', color: f.type === 'complaint' && isComplaintOverdue(f, today) ? theme.complaint : undefined }}>
                  {f.dates.responseDue || '—'}
                </td>
                <td style={{ padding: '0.5rem' }}>{calendarDaysOpen(f.dateReceived)}</td>
                <td style={{ padding: '0.5rem', fontSize: '0.75rem' }}>
                  {f.flags.safeguarding ? 'S ' : ''}
                  {f.flags.dutyOfCandour ? 'DoC ' : ''}
                  {f.flags.managerComplaint ? 'Mgr ' : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
