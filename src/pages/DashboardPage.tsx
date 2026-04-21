import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, MessageCircle } from 'lucide-react';
import { useFeedbackState } from '@/context/FeedbackContext';
import { useAlerts } from '@/hooks/useAlerts';
import { theme } from '@/theme/tokens';
import { isComplaintOverdue } from '@/utils/alertEngine';
import { todayIso } from '@/utils/workingDays';

function countComplaintsByCategory(feedback: ReturnType<typeof useFeedbackState>['feedback']) {
  const map = new Map<string, number>();
  for (const f of feedback) {
    if (f.type !== 'complaint') continue;
    const k = f.category || 'Other';
    map.set(k, (map.get(k) ?? 0) + 1);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
}

export function DashboardPage() {
  const { feedback } = useFeedbackState();
  const alerts = useAlerts();
  const today = todayIso();

  const openComplaints = feedback.filter(f => f.type === 'complaint' && f.stage !== 'Closed');
  const overdueComplaints = openComplaints.filter(f => isComplaintOverdue(f, today));

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  const monthStr = startOfMonth.toISOString().slice(0, 10);
  const complimentsMonth = feedback.filter(
    f => f.type === 'compliment' && f.dateReceived >= monthStr,
  ).length;

  const sugPending = feedback.filter(
    f =>
      f.type === 'suggestion' &&
      (f.stage === 'Under Review' || (f.stage === 'New' && f.suggestion.decision === 'pending')),
  ).length;

  const catCounts = countComplaintsByCategory(feedback);
  const maxCat = Math.max(1, ...catCounts.map(([, n]) => n));

  const typeSplit = {
    complaint: feedback.filter(f => f.type === 'complaint').length,
    compliment: feedback.filter(f => f.type === 'compliment').length,
    suggestion: feedback.filter(f => f.type === 'suggestion').length,
  };
  const totalTypes = typeSplit.complaint + typeSplit.compliment + typeSplit.suggestion || 1;

  const outcomes = { upheld: 0, partial: 0, notUpheld: 0, other: 0 };
  for (const f of feedback) {
    if (f.type !== 'complaint' || f.stage !== 'Closed') continue;
    const o = f.complaint.outcome;
    if (o === 'upheld') outcomes.upheld++;
    else if (o === 'partially-upheld') outcomes.partial++;
    else if (o === 'not-upheld') outcomes.notUpheld++;
    else outcomes.other++;
  }

  const topThemes = catCounts.map(([name]) => name);
  const praised = feedback
    .filter(f => f.type === 'compliment')
    .map(f => f.compliment.teamPraised || f.serviceArea)
    .filter(Boolean);
  const praiseTally = new Map<string, number>();
  for (const p of praised) praiseTally.set(p, (praiseTally.get(p) ?? 0) + 1);
  const topPraise = [...praiseTally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);

  const cardStyle: CSSProperties = {
    backgroundColor: theme.cardBg,
    border: theme.cardBorder,
    borderRadius: theme.cardRadius,
    padding: '1.25rem',
  };

  return (
    <main style={{ padding: '1.5rem 2rem 3rem', maxWidth: '1200px', margin: '0 auto' }}>
      <header style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>Dashboard</h1>
        <p style={{ color: theme.secondary, margin: '0.35rem 0 0', fontSize: '0.9rem' }}>
          Quality improvement signals, SLAs, and triage alerts (refreshed every minute).
        </p>
      </header>

      {alerts.length > 0 && (
        <div
          style={{
            ...cardStyle,
            marginBottom: '1.25rem',
            borderLeft: `4px solid ${theme.complaint}`,
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'flex-start',
          }}
        >
          <AlertTriangle color={theme.complaint} size={22} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 700, margin: '0 0 0.5rem', fontSize: '0.9rem' }}>Active alerts</p>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.85rem', lineHeight: 1.6 }}>
              {alerts.slice(0, 8).map(a => (
                <li key={a.id}>
                  <span style={{ color: a.severity === 'red' ? theme.complaint : theme.suggestion }}>
                    {a.severity === 'red' ? '●' : '●'}{' '}
                  </span>
                  {a.feedbackId ? (
                    <Link to={`/feedback/${a.feedbackId}`} style={{ color: theme.primary, fontWeight: 600 }}>
                      {a.message}
                    </Link>
                  ) : (
                    a.message
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        {[
          { label: 'Open complaints', value: openComplaints.length },
          { label: 'Overdue complaints', value: overdueComplaints.length, warn: overdueComplaints.length > 0 },
          { label: 'Compliments (this month)', value: complimentsMonth },
          { label: 'Suggestions pending decision', value: sugPending },
        ].map(m => (
          <div key={m.label} style={cardStyle}>
            <p style={{ fontSize: '0.75rem', color: theme.muted, fontWeight: 600, margin: 0 }}>{m.label}</p>
            <p
              style={{
                fontSize: '1.75rem',
                fontWeight: 700,
                margin: '0.35rem 0 0',
                color: m.warn ? theme.complaint : theme.body,
              }}
            >
              {m.value}
            </p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
        <div style={cardStyle}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 700, margin: '0 0 1rem' }}>
            Complaints by category
          </h2>
          <svg width="100%" height="160" viewBox="0 0 400 160">
            {catCounts.map(([label, n], i) => {
              const w = (n / maxCat) * 320;
              const y = i * 26 + 8;
              return (
                <g key={label}>
                  <text x={0} y={y + 14} fontSize="11" fill={theme.secondary}>
                    {label.slice(0, 18)}
                  </text>
                  <rect x={120} y={y} width={w} height={18} rx={4} fill={theme.primary} opacity={0.85} />
                  <text x={125 + w} y={y + 13} fontSize="11" fill={theme.body} fontWeight={600}>
                    {n}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <div style={cardStyle}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 700, margin: '0 0 1rem' }}>Feedback by type</h2>
          <svg width="160" height="160" viewBox="0 0 160 160" style={{ margin: '0 auto', display: 'block' }}>
            {(() => {
              const cx = 80;
              const cy = 80;
              const r = 60;
              let angle = -Math.PI / 2;
              const parts = [
                { src: 'c', v: typeSplit.complaint, color: theme.complaint },
                { src: 'm', v: typeSplit.compliment, color: theme.compliment },
                { src: 's', v: typeSplit.suggestion, color: theme.suggestion },
              ];
              return parts.map(p => {
                const frac = p.v / totalTypes;
                const a = frac * 2 * Math.PI;
                const x1 = cx + r * Math.cos(angle);
                const y1 = cy + r * Math.sin(angle);
                angle += a;
                const x2 = cx + r * Math.cos(angle);
                const y2 = cy + r * Math.sin(angle);
                const large = a > Math.PI ? 1 : 0;
                const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
                return <path key={p.src} d={d} fill={p.color} stroke="white" strokeWidth={1} />;
              });
            })()}
          </svg>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '0.75rem', fontSize: '0.8rem' }}>
            <span>
              <span style={{ color: theme.complaint }}>●</span> Complaint {typeSplit.complaint}
            </span>
            <span>
              <span style={{ color: theme.compliment }}>●</span> Compliment {typeSplit.compliment}
            </span>
            <span>
              <span style={{ color: theme.suggestion }}>●</span> Suggestion {typeSplit.suggestion}
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        <div style={cardStyle}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 700, margin: '0 0 0.75rem' }}>
            Closed complaint outcomes
          </h2>
          <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.875rem', lineHeight: 1.7 }}>
            <li>Upheld: {outcomes.upheld}</li>
            <li>Partially upheld: {outcomes.partial}</li>
            <li>Not upheld: {outcomes.notUpheld}</li>
            <li>Other / ineligible: {outcomes.other}</li>
          </ul>
        </div>
        <div style={cardStyle}>
          <h2 style={{ fontSize: '0.9375rem', fontWeight: 700, margin: '0 0 0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <MessageCircle size={18} />
            Praise & themes
          </h2>
          <p style={{ fontSize: '0.8125rem', color: theme.muted, margin: '0 0 0.5rem' }}>
            Top complaint themes: {topThemes.join(', ') || '—'}
          </p>
          <p style={{ fontSize: '0.8125rem', margin: 0, fontWeight: 600 }}>Most praised areas</p>
          <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.1rem', fontSize: '0.85rem' }}>
            {topPraise.map(([k, v]) => (
              <li key={k}>
                {k} ({v})
              </li>
            ))}
            {!topPraise.length && <li>—</li>}
          </ul>
        </div>
      </div>

      <section style={{ ...cardStyle, marginTop: '1.25rem' }}>
        <h2 style={{ fontSize: '0.9375rem', fontWeight: 700, margin: '0 0 0.75rem' }}>
          Suggestions awaiting decision
        </h2>
        <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.875rem' }}>
          {feedback
            .filter(f => f.type === 'suggestion' && f.stage === 'Under Review')
            .map(f => (
              <li key={f.id}>
                <Link to={`/feedback/${f.id}`} style={{ color: theme.primary, fontWeight: 600 }}>
                  {f.id}
                </Link>{' '}
                — {f.title}
              </li>
            ))}
          {!feedback.some(f => f.type === 'suggestion' && f.stage === 'Under Review') && <li>None</li>}
        </ul>
      </section>
    </main>
  );
}
