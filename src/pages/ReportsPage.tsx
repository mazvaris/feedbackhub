import type { CSSProperties } from 'react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useFeedbackState } from '@/context/FeedbackContext';
import { theme } from '@/theme/tokens';
import { calendarDaysOpen } from '@/utils/workingDays';

export function ReportsPage() {
  const { feedback } = useFeedbackState();

  const metrics = useMemo(() => {
    const complaints = feedback.filter(f => f.type === 'complaint');
    const closed = complaints.filter(f => f.stage === 'Closed');
    let totalDays = 0;
    let appealCount = 0;
    let safeguard = 0;
    const areaCount = new Map<string, number>();

    for (const f of complaints) {
      if (f.flags.safeguarding) safeguard++;
      if (f.stage === 'Appeal' || f.complaint.appealDate) appealCount++;
      const area = f.serviceArea || 'Other';
      areaCount.set(area, (areaCount.get(area) ?? 0) + 1);
    }

    for (const f of closed) {
      if (f.dates.closedDate && f.dateReceived) {
        const a = new Date(f.dateReceived).getTime();
        const b = new Date(f.dates.closedDate).getTime();
        totalDays += Math.max(0, (b - a) / (24 * 60 * 60 * 1000));
      }
    }

    const avgClose = closed.length ? Math.round(totalDays / closed.length) : 0;

    const byMonth = new Map<string, number>();
    const cut = new Date();
    cut.setMonth(cut.getMonth() - 6);
    for (const f of complaints) {
      const d = new Date(f.dateReceived);
      if (d >= cut) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        byMonth.set(key, (byMonth.get(key) ?? 0) + 1);
      }
    }

    const topAreas = [...areaCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

    const sugByDec = new Map<string, number>();
    for (const f of feedback.filter(x => x.type === 'suggestion')) {
      const d = f.suggestion.decision;
      sugByDec.set(d, (sugByDec.get(d) ?? 0) + 1);
    }

    const complimentThemes = new Map<string, number>();
    for (const f of feedback.filter(x => x.type === 'compliment')) {
      const t = f.compliment.qualityTheme || f.serviceArea;
      complimentThemes.set(t, (complimentThemes.get(t) ?? 0) + 1);
    }
    const topCompliment = [...complimentThemes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

    const outcomes = { upheld: 0, partial: 0, notUpheld: 0, ineligible: 0 };
    for (const f of closed) {
      const o = f.complaint.outcome;
      if (o === 'upheld') outcomes.upheld++;
      else if (o === 'partially-upheld') outcomes.partial++;
      else if (o === 'not-upheld') outcomes.notUpheld++;
      else if (o === 'ineligible') outcomes.ineligible++;
    }

    return {
      complaints: complaints.length,
      closed: closed.length,
      avgClose,
      appealCount,
      safeguard,
      topAreas,
      byMonth: [...byMonth.entries()].sort((a, b) => a[0].localeCompare(b[0])),
      sugByDec: [...sugByDec.entries()],
      topCompliment,
      outcomes,
    };
  }, [feedback]);

  const card: CSSProperties = {
    backgroundColor: theme.cardBg,
    border: theme.cardBorder,
    borderRadius: theme.cardRadius,
    padding: '1.25rem',
    marginBottom: '1rem',
  };

  return (
    <main style={{ padding: '1.5rem 2rem', maxWidth: 900 }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 1rem' }}>Reports</h1>

      <section style={card}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.75rem' }}>Complaint volume (6 months)</h2>
        <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.9rem' }}>
          {metrics.byMonth.map(([m, n]) => (
            <li key={m}>
              {m}: {n}
            </li>
          ))}
          {!metrics.byMonth.length && <li>No data</li>}
        </ul>
      </section>

      <section style={card}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.75rem' }}>Outcomes (closed complaints)</h2>
        <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.9rem' }}>
          <li>Upheld: {metrics.outcomes.upheld}</li>
          <li>Partially upheld: {metrics.outcomes.partial}</li>
          <li>Not upheld: {metrics.outcomes.notUpheld}</li>
          <li>Ineligible: {metrics.outcomes.ineligible}</li>
        </ul>
        <p style={{ margin: '0.75rem 0 0', fontSize: '0.85rem', color: theme.secondary }}>
          Average days to close (closed cases): {metrics.avgClose}
        </p>
      </section>

      <section style={card}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.75rem' }}>Appeals & safeguarding</h2>
        <p style={{ margin: 0, fontSize: '0.9rem' }}>Appeals / appeal fields populated: {metrics.appealCount}</p>
        <p style={{ margin: '0.35rem 0 0', fontSize: '0.9rem' }}>Safeguarding-linked complaints: {metrics.safeguard}</p>
      </section>

      <section style={card}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.75rem' }}>Most complained-about service areas</h2>
        <ol style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.9rem' }}>
          {metrics.topAreas.map(([a, n]) => (
            <li key={a}>
              {a} ({n})
            </li>
          ))}
        </ol>
      </section>

      <section style={card}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.75rem' }}>Top compliment themes</h2>
        <ol style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.9rem' }}>
          {metrics.topCompliment.map(([t, n]) => (
            <li key={t}>
              {t} ({n})
            </li>
          ))}
        </ol>
      </section>

      <section style={card}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.75rem' }}>Suggestions by decision</h2>
        <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.9rem' }}>
          {metrics.sugByDec.map(([d, n]) => (
            <li key={d}>
              {d}: {n}
            </li>
          ))}
        </ul>
      </section>

      <section style={card}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.75rem' }}>Open cases — days open</h2>
        <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.9rem' }}>
          {feedback
            .filter(f => f.stage !== 'Closed')
            .slice(0, 12)
            .map(f => (
              <li key={f.id}>
                <Link to={`/feedback/${f.id}`}>{f.id}</Link> — {calendarDaysOpen(f.dateReceived)} days
              </li>
            ))}
        </ul>
      </section>
    </main>
  );
}
