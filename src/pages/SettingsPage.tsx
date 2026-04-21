import type { ReactNode } from 'react';
import { useState } from 'react';
import { useFeedbackState } from '@/context/FeedbackContext';
import { theme } from '@/theme/tokens';

export function SettingsPage() {
  const { settings, dispatch } = useFeedbackState();
  const [local, setLocal] = useState(settings);

  const sync = () => setLocal(settings);

  const save = () => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: local });
  };

  const row = (label: string, child: ReactNode) => (
    <label style={{ display: 'block', marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 600 }}>
      {label}
      <div style={{ marginTop: '0.35rem', fontWeight: 400 }}>{child}</div>
    </label>
  );

  return (
    <main style={{ padding: '1.5rem 2rem', maxWidth: 640 }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0 0 1rem' }}>Settings</h1>
      <p style={{ color: theme.secondary, fontSize: '0.9rem', margin: '0 0 1.25rem' }}>
        Organisation profile, SLAs, and demo data. Changes persist in localStorage.
      </p>

      <div
        style={{
          background: theme.cardBg,
          border: theme.cardBorder,
          borderRadius: theme.cardRadius,
          padding: '1.25rem',
          marginBottom: '1rem',
        }}
      >
        {row(
          'Organisation name',
          <input
            value={local.orgName}
            onChange={e => setLocal(s => ({ ...s, orgName: e.target.value }))}
            style={{ width: '100%', padding: '0.5rem', borderRadius: 8, border: theme.cardBorder }}
          />,
        )}
        {row(
          'Registered manager',
          <input
            value={local.registeredManager}
            onChange={e => setLocal(s => ({ ...s, registeredManager: e.target.value }))}
            style={{ width: '100%', padding: '0.5rem', borderRadius: 8, border: theme.cardBorder }}
          />,
        )}
        {row(
          'Nominated individual',
          <input
            value={local.nominatedIndividual}
            onChange={e => setLocal(s => ({ ...s, nominatedIndividual: e.target.value }))}
            style={{ width: '100%', padding: '0.5rem', borderRadius: 8, border: theme.cardBorder }}
          />,
        )}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          {row(
            'Acknowledgement working days',
            <input
              type="number"
              min={1}
              value={local.acknowledgementDays}
              onChange={e => setLocal(s => ({ ...s, acknowledgementDays: Number(e.target.value) }))}
              style={{ width: '100%', padding: '0.5rem', borderRadius: 8, border: theme.cardBorder }}
            />,
          )}
          {row(
            'Investigation / response working days',
            <input
              type="number"
              min={1}
              value={local.investigationDays}
              onChange={e => setLocal(s => ({ ...s, investigationDays: Number(e.target.value) }))}
              style={{ width: '100%', padding: '0.5rem', borderRadius: 8, border: theme.cardBorder }}
            />,
          )}
        </div>
        {row(
          'Service areas (comma-separated)',
          <textarea
            value={local.serviceAreas.join(', ')}
            onChange={e =>
              setLocal(s => ({
                ...s,
                serviceAreas: e.target.value.split(',').map(x => x.trim()).filter(Boolean),
              }))
            }
            rows={3}
            style={{ width: '100%', padding: '0.5rem', borderRadius: 8, border: theme.cardBorder }}
          />,
        )}
        {row(
          'Staff list (comma-separated)',
          <textarea
            value={local.staff.join(', ')}
            onChange={e =>
              setLocal(s => ({
                ...s,
                staff: e.target.value.split(',').map(x => x.trim()).filter(Boolean),
              }))
            }
            rows={3}
            style={{ width: '100%', padding: '0.5rem', borderRadius: 8, border: theme.cardBorder }}
          />,
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <button
          type="button"
          onClick={save}
          style={{
            padding: '0.6rem 1.2rem',
            borderRadius: 8,
            border: 'none',
            background: theme.primary,
            color: 'white',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Save settings
        </button>
        <button
          type="button"
          onClick={sync}
          style={{
            padding: '0.6rem 1.2rem',
            borderRadius: 8,
            border: theme.cardBorder,
            background: theme.pageBg,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Reload from storage
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: 'SEED_DEMO' })}
          style={{
            padding: '0.6rem 1.2rem',
            borderRadius: 8,
            border: `1px solid ${theme.suggestion}`,
            background: '#FFFBEB',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Seed demo data
        </button>
      </div>
    </main>
  );
}
