import React, { useState, useCallback, useEffect, type Dispatch, type SetStateAction } from 'react';

// ── Types ──────────────────────────────────────────────────────────────────────

export interface IntakeAttachmentRow {
  fileName: string;
  fileType: string;
  /** Shown when File type is "Other" */
  fileTypeOther: string;
  /** Data URL (base64) from FileReader — optional until user selects a file */
  fileDataBase64: string;
}

export interface IntakeFormData {
  s1_feedbackType: string;
  s1_dateReceived: string;
  s1_timeReceived: string;
  s1_methodReceived: string;
  s1_receivingStaff: string;
  s2_name: string;
  s2_email: string;
  s2_phone: string;
  s2_preferredContact: string;
  s2_accessibilityNeeds: string;
  s2_relationshipToClient: string;
  s2_clientName: string;
  s2_consentBasis: string;
  s2_anonymous: string;
  s3_summary: string;
  s3_serviceArea: string;
  /** Shown when Service area is "Other" */
  s3_serviceAreaOther: string;
  s3_severity: string;
  s3_desiredOutcome: string;
  s3_staffInvolved: string;
  s3_personPraised: string;
  s3_teamPraised: string;
  s3_permissionToShare: string;
  s3_proposedImprovement: string;
  s3_whyItHelps: string;
  s4_safeguarding: string;
  s4_safeguardingAction: string;
  s4_dutyOfCandour: string;
  s4_managerComplaint: string;
  s4_multiAgency: string;
  s4_multiAgencyOrg: string;
  s4_vulnerableComplainant: string;
  s4_accessibleFormatRequired: string;
  s4_immediateResolution: string;
  s4_immediateAction: string;
  s4_escalatedTo: string;
  s5_caseNotes: string;
  s5_detailsAccurate: string;
  /** Supporting files after summary (optional) */
  attachments: IntakeAttachmentRow[];
}

const ATTACHMENT_FILE_TYPES = [
  'Letter',
  'Photo / image',
  'Medical record',
  'Consent form',
  'Correspondence',
  'Policy document',
  'Other',
];

function nowDateAndTime(): { date: string; time: string } {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
  };
}

const INITIAL_DATA: IntakeFormData = {
  s1_feedbackType: '', s1_dateReceived: '', s1_timeReceived: '', s1_methodReceived: '', s1_receivingStaff: '',
  s2_name: '', s2_email: '', s2_phone: '', s2_preferredContact: '', s2_accessibilityNeeds: '',
  s2_relationshipToClient: '', s2_clientName: '', s2_consentBasis: '', s2_anonymous: '',
  s3_summary: '', s3_serviceArea: '', s3_serviceAreaOther: '', s3_severity: '', s3_desiredOutcome: '', s3_staffInvolved: '',
  s3_personPraised: '', s3_teamPraised: '', s3_permissionToShare: '',
  s3_proposedImprovement: '', s3_whyItHelps: '',
  s4_safeguarding: '', s4_safeguardingAction: '', s4_dutyOfCandour: '', s4_managerComplaint: '',
  s4_multiAgency: '', s4_multiAgencyOrg: '', s4_vulnerableComplainant: '', s4_accessibleFormatRequired: '',
  s4_immediateResolution: '', s4_immediateAction: '', s4_escalatedTo: '',
  s5_caseNotes: '', s5_detailsAccurate: '',
  attachments: [],
};

function mergeInitialIntake(
  initialData: Partial<IntakeFormData> | undefined,
  currentUserDisplayName: string | undefined,
): IntakeFormData {
  const { date, time } = nowDateAndTime();
  const user =
    (currentUserDisplayName || '').trim() ||
    (typeof localStorage !== 'undefined' ? localStorage.getItem('fh_current_user')?.trim() : undefined) ||
    'Current user';

  const merged: IntakeFormData = {
    ...INITIAL_DATA,
    ...initialData,
    attachments: Array.isArray(initialData?.attachments)
      ? initialData!.attachments.map(a => ({
          fileName: a.fileName ?? '',
          fileType: a.fileType ?? '',
          fileTypeOther: a.fileTypeOther ?? '',
          fileDataBase64: a.fileDataBase64 ?? '',
        }))
      : [],
    s3_serviceAreaOther: initialData?.s3_serviceAreaOther ?? '',
  };
  if (!merged.s1_dateReceived) merged.s1_dateReceived = date;
  if (!merged.s1_timeReceived) merged.s1_timeReceived = time;
  merged.s1_receivingStaff = user;
  return merged;
}

// ── Constants ──────────────────────────────────────────────────────────────────

const SECTIONS = [
  {
    id: 's1', label: 'Feedback Receipt', short: 'Receipt',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/>
      </svg>
    ),
  },
  {
    id: 's2', label: 'Person Details', short: 'Person',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
  {
    id: 's3', label: 'Feedback Details', short: 'Details',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    ),
  },
  {
    id: 's4', label: 'Risk & Compliance', short: 'Risk',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
    ),
  },
  {
    id: 's5', label: 'Review & Submit', short: 'Review',
    lineIcon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
];

// ── Primitives ─────────────────────────────────────────────────────────────────

const styles = {
  label: { display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#374151', marginBottom: '0.375rem' },
  input: { width: '100%', padding: '0.625rem 0.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#1E293B', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' as const, fontFamily: 'inherit' },
  textarea: { width: '100%', padding: '0.625rem 0.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#1E293B', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box' as const, resize: 'vertical' as const, fontFamily: 'inherit', minHeight: '5rem' },
  select: { width: '100%', padding: '0.625rem 2.25rem 0.625rem 0.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#1E293B', fontSize: '0.875rem', outline: 'none', appearance: 'none' as const, cursor: 'pointer', boxSizing: 'border-box' as const, fontFamily: 'inherit' },
  row: { marginBottom: '1.25rem' },
  card: { backgroundColor: 'white', border: '1px solid #E2E8F0', borderRadius: '1rem', padding: '1.5rem', marginBottom: '1.25rem' },
  cardTitle: { display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' },
  badge: { width: '2rem', height: '2rem', borderRadius: '50%', backgroundColor: '#4F46E5', color: 'white', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  hint: { fontSize: '0.75rem', color: '#94A3B8', marginBottom: '0.375rem', marginTop: '0.125rem' },
};

function Label({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label style={styles.label}>
      {children}
      {required && <span style={{ color: '#6366F1', marginLeft: '0.25rem' }}>*</span>}
    </label>
  );
}

function TextInput({
  id,
  placeholder,
  value,
  onChange,
  type = 'text',
  readOnly,
}: {
  id: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  readOnly?: boolean;
}) {
  return (
    <input
      type={type}
      id={id}
      placeholder={placeholder}
      value={value}
      readOnly={readOnly}
      onChange={e => onChange(e.target.value)}
      style={{
        ...styles.input,
        ...(readOnly
          ? { backgroundColor: '#F8FAFC', color: '#475569', cursor: 'default' }
          : {}),
      }}
    />
  );
}

function Textarea({ id, placeholder, value, onChange, rows = 3 }: { id: string; placeholder?: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return <textarea id={id} placeholder={placeholder} value={value} rows={rows} onChange={e => onChange(e.target.value)} style={styles.textarea} />;
}

function SelectField({ id, options, value, onChange, placeholder = 'Select…' }: { id: string; options: string[]; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div style={{ position: 'relative' }}>
      <select id={id} value={value} onChange={e => onChange(e.target.value)} style={styles.select}>
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
      <span style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', pointerEvents: 'none', fontSize: '0.7rem' }}>▾</span>
    </div>
  );
}

function YesNo({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return <SelectField id={id} options={['Yes', 'No']} value={value} onChange={onChange} />;
}

function Row({ label, children, hint, required }: { label: string; children: React.ReactNode; hint?: string; required?: boolean }) {
  return (
    <div style={styles.row}>
      <Label required={required}>{label}</Label>
      {hint && <p style={styles.hint}>{hint}</p>}
      {children}
    </div>
  );
}

function Card({ title, badge, children }: { title?: string; badge?: number; children: React.ReactNode }) {
  return (
    <div style={styles.card}>
      {title && (
        <div style={styles.cardTitle}>
          {badge !== undefined && <span style={styles.badge}>{badge}</span>}
          <h3 style={{ fontWeight: 600, color: '#1E293B', fontSize: '0.9375rem', margin: 0 }}>{title}</h3>
        </div>
      )}
      {children}
    </div>
  );
}

function TwoCol({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>{children}</div>;
}

// ── Section Components ─────────────────────────────────────────────────────────

function Section1({ data, set }: { data: IntakeFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="How was this feedback received?" badge={1}>
        <Row label="Feedback type" required>
          <SelectField id="s1_feedbackType" options={['Complaint', 'Compliment', 'Suggestion', 'Unsure — triage needed']} value={data.s1_feedbackType} onChange={v => set('s1_feedbackType', v)} />
        </Row>
        <TwoCol>
          <Row label="Date received" required>
            <TextInput id="s1_dateReceived" type="date" value={data.s1_dateReceived} onChange={v => set('s1_dateReceived', v)} />
          </Row>
          <Row label="Time received">
            <TextInput id="s1_timeReceived" type="time" value={data.s1_timeReceived} onChange={v => set('s1_timeReceived', v)} />
          </Row>
        </TwoCol>
        <Row label="Method received" required hint="How the feedback came in">
          <SelectField id="s1_methodReceived" options={['Phone', 'Email', 'Web form', 'In person', 'Staff reported', 'Letter', 'Other']} value={data.s1_methodReceived} onChange={v => set('s1_methodReceived', v)} />
        </Row>
        <Row label="Staff member receiving" hint="Current signed-in user (read only)">
          <TextInput id="s1_receivingStaff" placeholder="—" value={data.s1_receivingStaff} onChange={() => {}} readOnly />
        </Row>
      </Card>
    </>
  );
}

function Section2({ data, set }: { data: IntakeFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Who is submitting this feedback?" badge={1}>
        <Row label="Anonymous submission" hint="If yes, contact details are optional">
          <YesNo id="s2_anonymous" value={data.s2_anonymous} onChange={v => set('s2_anonymous', v)} />
        </Row>
        {data.s2_anonymous !== 'Yes' && (
          <>
            <Row label="Full name" required>
              <TextInput id="s2_name" placeholder="First and last name" value={data.s2_name} onChange={v => set('s2_name', v)} />
            </Row>
            <TwoCol>
              <Row label="Email address">
                <TextInput id="s2_email" type="email" placeholder="email@example.com" value={data.s2_email} onChange={v => set('s2_email', v)} />
              </Row>
              <Row label="Phone number">
                <TextInput id="s2_phone" placeholder="Phone number" value={data.s2_phone} onChange={v => set('s2_phone', v)} />
              </Row>
            </TwoCol>
            <Row label="Preferred communication method">
              <SelectField id="s2_preferredContact" options={['Email', 'Phone', 'Letter']} value={data.s2_preferredContact} onChange={v => set('s2_preferredContact', v)} />
            </Row>
          </>
        )}
        <Row label="Accessibility / language / support needs" hint="e.g. large print, interpreter, BSL, easy-read">
          <Textarea id="s2_accessibilityNeeds" placeholder="Describe any accessibility or communication needs" value={data.s2_accessibilityNeeds} onChange={v => set('s2_accessibilityNeeds', v)} />
        </Row>
      </Card>

      <Card title="Relationship to client" badge={2}>
        <Row label="Relationship" required>
          <SelectField id="s2_relationshipToClient" options={['I am the client / service user', 'Authorised representative', 'Family member / carer', 'Advocate', 'Staff member reporting on behalf', 'Third party', 'Other']} value={data.s2_relationshipToClient} onChange={v => set('s2_relationshipToClient', v)} />
        </Row>
        {data.s2_relationshipToClient !== '' && data.s2_relationshipToClient !== 'I am the client / service user' && (
          <>
            <Row label="Client / service user name" hint="Name of the person the feedback relates to" required>
              <TextInput id="s2_clientName" placeholder="Client full name" value={data.s2_clientName} onChange={v => set('s2_clientName', v)} />
            </Row>
            <Row label="Consent basis" hint="How consent to act on this person's behalf was established">
              <SelectField id="s2_consentBasis" options={['Written consent provided', 'Acting for person who cannot represent themselves', 'Formal advocate / legal representative', 'Other']} value={data.s2_consentBasis} onChange={v => set('s2_consentBasis', v)} />
            </Row>
          </>
        )}
      </Card>
    </>
  );
}

function Section3({
  data,
  set,
  setFormData,
}: {
  data: IntakeFormData;
  set: (k: string, v: string) => void;
  setFormData: Dispatch<SetStateAction<IntakeFormData>>;
}) {
  const type = data.s1_feedbackType;
  const isComplaint = type === 'Complaint';
  const isCompliment = type === 'Compliment';
  const isSuggestion = type === 'Suggestion';

  const updateAttachment = (index: number, row: IntakeAttachmentRow) => {
    setFormData(prev => {
      const next = [...prev.attachments];
      next[index] = row;
      return { ...prev, attachments: next };
    });
  };

  const removeAttachment = (index: number) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, j) => j !== index),
    }));
  };

  const onFileChange = (index: number, fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setFormData(prev => {
        const next = [...prev.attachments];
        const cur = next[index] ?? { fileName: '', fileType: '', fileTypeOther: '', fileDataBase64: '' };
        next[index] = {
          ...cur,
          fileName: file.name,
          fileDataBase64: dataUrl,
        };
        return { ...prev, attachments: next };
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <Card title="Summary of feedback" badge={1}>
        <Row label="Service area" required>
          <SelectField
            id="s3_serviceArea"
            options={['Adult social care', 'Community care', 'Residential care', 'Mental health', 'Learning disability support', 'Nursing', 'Domiciliary care', 'Administration', 'Management', 'Other']}
            value={data.s3_serviceArea}
            onChange={v => set('s3_serviceArea', v)}
          />
        </Row>
        {data.s3_serviceArea === 'Other' && (
          <Row label="Specify service area" required hint="Describe the area when &quot;Other&quot; is selected">
            <TextInput
              id="s3_serviceAreaOther"
              placeholder="e.g. Respite, transport, specialist service…"
              value={data.s3_serviceAreaOther}
              onChange={v => set('s3_serviceAreaOther', v)}
            />
          </Row>
        )}
        <Row label="Summary of feedback" required hint="Describe the complaint, compliment, or suggestion in the person's own words where possible">
          <Textarea id="s3_summary" placeholder="Describe what was said or raised…" value={data.s3_summary} onChange={v => set('s3_summary', v)} rows={5} />
        </Row>

        <div style={styles.row}>
          <Label>Supporting files (optional)</Label>
          <p style={styles.hint}>Add evidence or correspondence. Files are stored in this browser session for the test build.</p>
          {data.attachments.map((row, i) => (
            <div
              key={`att-${i}`}
              style={{
                border: '1px solid #E2E8F0',
                borderRadius: '0.5rem',
                padding: '0.75rem',
                marginBottom: '0.5rem',
                backgroundColor: '#FAFAFA',
              }}
            >
              <div style={{ marginBottom: '0.5rem' }}>
                <Label>File upload</Label>
                <input
                  type="file"
                  style={{ ...styles.input, padding: '0.45rem' }}
                  onChange={e => onFileChange(i, e.target.files)}
                />
                {row.fileName ? (
                  <p style={{ ...styles.hint, marginTop: '0.25rem', marginBottom: 0 }}>Selected: {row.fileName}</p>
                ) : null}
              </div>
              <Row label="File type">
                <SelectField
                  id={`att-type-${i}`}
                  options={ATTACHMENT_FILE_TYPES}
                  value={row.fileType}
                  onChange={v =>
                    updateAttachment(i, {
                      ...row,
                      fileType: v,
                      fileTypeOther: v === 'Other' ? row.fileTypeOther : '',
                    })
                  }
                  placeholder="Select file type…"
                />
              </Row>
              {row.fileType === 'Other' && (
                <Row label="Specify file type" required hint="Describe the type when &quot;Other&quot; is selected">
                  <TextInput
                    id={`att-type-other-${i}`}
                    placeholder="e.g. CCTV still, witness statement…"
                    value={row.fileTypeOther}
                    onChange={v => updateAttachment(i, { ...row, fileTypeOther: v })}
                  />
                </Row>
              )}
              <button
                type="button"
                onClick={() => removeAttachment(i)}
                style={{
                  marginTop: '0.5rem',
                  padding: '0.35rem 0.65rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: '#B91C1C',
                  background: 'white',
                  border: '1px solid #FECACA',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                }}
              >
                Remove file row
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setFormData(prev => ({
                ...prev,
                attachments: [
                  ...prev.attachments,
                  { fileName: '', fileType: '', fileTypeOther: '', fileDataBase64: '' },
                ],
              }))
            }
            style={{
              padding: '0.45rem 0.85rem',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: '#4F46E5',
              background: 'white',
              border: '1px dashed #A5B4FC',
              borderRadius: '0.5rem',
              cursor: 'pointer',
            }}
          >
            + Add another file
          </button>
        </div>
      </Card>

      {(isComplaint) && (
        <Card title="Complaint specifics" badge={2}>
          <Row label="Severity" required>
            <SelectField id="s3_severity" options={['Low', 'Medium', 'High', 'Critical']} value={data.s3_severity} onChange={v => set('s3_severity', v)} />
          </Row>
          <Row label="Category" hint="Select the closest match">
            <SelectField id="s3_staffInvolved" options={['Care quality', 'Communication', 'Staff conduct', 'Timeliness', 'Medication', 'Billing / admin', 'Safeguarding', 'Environment', 'Other']} value={data.s3_staffInvolved} onChange={v => set('s3_staffInvolved', v)} />
          </Row>
          <Row label="Desired outcome" hint="What does the complainant want as a result?">
            <Textarea id="s3_desiredOutcome" placeholder="Describe what resolution the complainant is seeking…" value={data.s3_desiredOutcome} onChange={v => set('s3_desiredOutcome', v)} />
          </Row>
        </Card>
      )}

      {isCompliment && (
        <Card title="Compliment specifics" badge={2}>
          <Row label="Person praised (if named)" hint="Name of the staff member or team being praised">
            <TextInput id="s3_personPraised" placeholder="Name of person or team" value={data.s3_personPraised} onChange={v => set('s3_personPraised', v)} />
          </Row>
          <Row label="Team / department praised">
            <TextInput id="s3_teamPraised" placeholder="e.g. Night shift team, Ward 3" value={data.s3_teamPraised} onChange={v => set('s3_teamPraised', v)} />
          </Row>
          <Row label="Permission to share this compliment" hint="Has the person giving the compliment agreed to it being shared with staff?">
            <YesNo id="s3_permissionToShare" value={data.s3_permissionToShare} onChange={v => set('s3_permissionToShare', v)} />
          </Row>
        </Card>
      )}

      {isSuggestion && (
        <Card title="Suggestion specifics" badge={2}>
          <Row label="Proposed improvement" required hint="Describe the suggestion in detail">
            <Textarea id="s3_proposedImprovement" placeholder="What change or improvement is being suggested?" value={data.s3_proposedImprovement} onChange={v => set('s3_proposedImprovement', v)} rows={4} />
          </Row>
          <Row label="Why would this help?">
            <Textarea id="s3_whyItHelps" placeholder="What problem does this solve or what benefit would it bring?" value={data.s3_whyItHelps} onChange={v => set('s3_whyItHelps', v)} />
          </Row>
        </Card>
      )}
    </>
  );
}

function Section4({ data, set }: { data: IntakeFormData; set: (k: string, v: string) => void }) {
  return (
    <>
      <Card title="Immediate risk assessment" badge={1}>
        <Row label="Immediate risk or safeguarding concern?" required hint="Does this feedback raise an urgent or safeguarding concern?">
          <YesNo id="s4_safeguarding" value={data.s4_safeguarding} onChange={v => set('s4_safeguarding', v)} />
        </Row>
        {data.s4_safeguarding === 'Yes' && (
          <Row label="Safeguarding action taken" hint="Describe what immediate action was taken">
            <Textarea id="s4_safeguardingAction" placeholder="Describe action taken immediately (referral, escalation, notification)…" value={data.s4_safeguardingAction} onChange={v => set('s4_safeguardingAction', v)} />
          </Row>
        )}
        <Row label="Can this be resolved immediately?" hint="Was an immediate resolution attempted at the point of receipt?">
          <YesNo id="s4_immediateResolution" value={data.s4_immediateResolution} onChange={v => set('s4_immediateResolution', v)} />
        </Row>
        {data.s4_immediateResolution === 'Yes' && (
          <Row label="Describe immediate action taken">
            <Textarea id="s4_immediateAction" placeholder="What was done or agreed at this stage?" value={data.s4_immediateAction} onChange={v => set('s4_immediateAction', v)} />
          </Row>
        )}
      </Card>

      <Card title="Compliance flags" badge={2}>
        <Row label="Duty of candour applies?" hint="Is there a legal obligation to be open and honest about an incident?">
          <YesNo id="s4_dutyOfCandour" value={data.s4_dutyOfCandour} onChange={v => set('s4_dutyOfCandour', v)} />
        </Row>
        <Row label="Complaint concerns the registered manager?">
          <YesNo id="s4_managerComplaint" value={data.s4_managerComplaint} onChange={v => set('s4_managerComplaint', v)} />
        </Row>
        <Row label="Multi-agency complaint?" hint="Does this involve another organisation or service?">
          <YesNo id="s4_multiAgency" value={data.s4_multiAgency} onChange={v => set('s4_multiAgency', v)} />
        </Row>
        {data.s4_multiAgency === 'Yes' && (
          <Row label="Other organisation involved">
            <TextInput id="s4_multiAgencyOrg" placeholder="Name of other organisation" value={data.s4_multiAgencyOrg} onChange={v => set('s4_multiAgencyOrg', v)} />
          </Row>
        )}
        <Row label="Vulnerable complainant?">
          <YesNo id="s4_vulnerableComplainant" value={data.s4_vulnerableComplainant} onChange={v => set('s4_vulnerableComplainant', v)} />
        </Row>
        <Row label="Accessible format or communication support required?">
          <YesNo id="s4_accessibleFormatRequired" value={data.s4_accessibleFormatRequired} onChange={v => set('s4_accessibleFormatRequired', v)} />
        </Row>
        <Row label="Escalated to" hint="Name of senior staff member this has been escalated to, if applicable">
          <TextInput id="s4_escalatedTo" placeholder="Name and role" value={data.s4_escalatedTo} onChange={v => set('s4_escalatedTo', v)} />
        </Row>
      </Card>
    </>
  );
}

function Section5({ data, set }: { data: IntakeFormData; set: (k: string, v: string) => void }) {
  const typeLabel = data.s1_feedbackType || '—';
  const received = data.s1_dateReceived || '—';

  const addWorkingDays = (dateStr: string, days: number): string => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    let added = 0;
    while (added < days) {
      d.setDate(d.getDate() + 1);
      const dow = d.getDay();
      if (dow !== 0 && dow !== 6) added++;
    }
    return d.toISOString().split('T')[0];
  };

  const ackDue = addWorkingDays(data.s1_dateReceived, 3);
  const responseDue = addWorkingDays(data.s1_dateReceived, 28);
  const isComplaint = data.s1_feedbackType === 'Complaint' || data.s1_feedbackType === 'Unsure — triage needed';

  const serviceAreaDisplay =
    data.s3_serviceArea === 'Other'
      ? data.s3_serviceAreaOther.trim()
        ? `Other (${data.s3_serviceAreaOther.trim()})`
        : 'Other'
      : data.s3_serviceArea || '—';
  const fileCount = data.attachments.filter(a => a.fileName || a.fileDataBase64).length;

  return (
    <>
      <Card title="Auto-generated reference information" badge={1}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '0.5rem' }}>
          {[
            { label: 'Feedback type', value: typeLabel },
            { label: 'Date received', value: received },
            { label: 'Service area', value: serviceAreaDisplay },
            { label: 'Supporting files', value: fileCount ? `${fileCount} file(s)` : 'None' },
            ...(isComplaint ? [
              { label: 'Acknowledgement due', value: ackDue },
              { label: 'Response due (28 days)', value: responseDue },
            ] : []),
          ].map(item => (
            <div key={item.label} style={{ backgroundColor: '#F8FAFC', borderRadius: '0.5rem', padding: '0.75rem' }}>
              <p style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 0.25rem' }}>{item.label}</p>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1E293B', margin: 0 }}>{item.value}</p>
            </div>
          ))}
        </div>
        <p style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '0.75rem' }}>
          A unique reference number will be generated automatically when this record is saved.
        </p>
      </Card>

      <Card title="Handover notes" badge={2}>
        <Row label="Notes for the case handler" hint="Any additional context, observations, or actions to note">
          <Textarea id="s5_caseNotes" placeholder="Add any notes relevant to case handling…" value={data.s5_caseNotes} onChange={v => set('s5_caseNotes', v)} rows={4} />
        </Row>
        <Row label="I confirm the details above are accurate to the best of my knowledge" required>
          <YesNo id="s5_detailsAccurate" value={data.s5_detailsAccurate} onChange={v => set('s5_detailsAccurate', v)} />
        </Row>
      </Card>

      <div style={{ backgroundColor: '#EEF2FF', border: '1px solid #C7D2FE', borderRadius: '1rem', padding: '1.25rem' }}>
        <h4 style={{ fontWeight: 600, color: '#3730A3', marginBottom: '0.5rem', fontSize: '0.875rem' }}>What happens next</h4>
        <ol style={{ fontSize: '0.8125rem', color: '#4338CA', paddingLeft: '1.25rem', margin: 0, lineHeight: 1.7 }}>
          <li>A unique feedback reference number will be assigned on submission.</li>
          {isComplaint && <li>A formal acknowledgement must be sent within <strong>3 working days</strong>.</li>}
          {isComplaint && <li>The complaint will be allocated to an investigator and moved to Triage.</li>}
          {data.s1_feedbackType === 'Compliment' && <li>The compliment will be reviewed and shared with the relevant team.</li>}
          {data.s1_feedbackType === 'Suggestion' && <li>The suggestion will be assigned to a service lead for review within 10 working days.</li>}
          {data.s4_safeguarding === 'Yes' && <li style={{ color: '#DC2626', fontWeight: 600 }}>A safeguarding task has been flagged — this requires urgent follow-up.</li>}
        </ol>
      </div>
    </>
  );
}

// ── Main Export ────────────────────────────────────────────────────────────────

interface Props {
  initialData?: Partial<IntakeFormData>;
  onSubmit?: (data: IntakeFormData) => void;
  onSaveDraft?: (data: IntakeFormData) => void;
  /** Shown read-only in “Staff member receiving”; falls back to localStorage `fh_current_user` */
  currentUserDisplayName?: string;
}

export default function IntakeFeedbackForm({
  initialData,
  onSubmit,
  onSaveDraft,
  currentUserDisplayName,
}: Props = {}) {
  const [formData, setFormData] = useState<IntakeFormData>(() =>
    mergeInitialIntake(initialData, currentUserDisplayName),
  );
  const [current, setCurrent] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [draftMsg, setDraftMsg] = useState(false);

  useEffect(() => {
    const u =
      (currentUserDisplayName || '').trim() ||
      (typeof localStorage !== 'undefined' ? localStorage.getItem('fh_current_user')?.trim() : undefined) ||
      'Current user';
    setFormData(prev => ({ ...prev, s1_receivingStaff: u }));
  }, [currentUserDisplayName]);

  const set = useCallback((key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleSaveDraft = () => {
    onSaveDraft?.(formData);
    setDraftMsg(true);
    setTimeout(() => setDraftMsg(false), 2500);
  };

  const handleSubmit = () => {
    onSubmit?.(formData);
  };

  const sectionComponents = [
    <Section1 data={formData} set={set} />,
    <Section2 data={formData} set={set} />,
    <Section3 data={formData} set={set} setFormData={setFormData} />,
    <Section4 data={formData} set={set} />,
    <Section5 data={formData} set={set} />,
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'DM Sans', system-ui, sans-serif", backgroundColor: '#F3F4F8' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap'); * { box-sizing: border-box; }`}</style>

      {/* Sidebar */}
      <aside style={{ width: sidebarOpen ? '15rem' : '3.5rem', minWidth: sidebarOpen ? '15rem' : '3.5rem', backgroundColor: 'white', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', overflowX: 'hidden', transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1), min-width 0.22s cubic-bezier(0.4,0,0.2,1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: sidebarOpen ? 'space-between' : 'center', padding: sidebarOpen ? '0.75rem 0.75rem 0.75rem 1rem' : '0.75rem 0', borderBottom: '1px solid #F1F5F9', minHeight: '3.5rem', gap: '0.5rem' }}>
          {sidebarOpen && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
              </svg>
              <div>
                <p style={{ fontSize: '0.625rem', fontWeight: 700, color: '#4F46E5', textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1, margin: 0 }}>Feedback Hub</p>
                <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.3, margin: 0 }}>New Intake</p>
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
          {SECTIONS.map((s, i) => {
            const active = i === current;
            return (
              <button key={s.id} onClick={() => setCurrent(i)} title={!sidebarOpen ? s.label : undefined} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.625rem', padding: sidebarOpen ? '0.6rem 0.75rem' : '0.6rem', borderRadius: '0.625rem', marginBottom: '0.125rem', border: 'none', cursor: 'pointer', justifyContent: sidebarOpen ? 'flex-start' : 'center', backgroundColor: active ? '#4F46E5' : 'transparent', color: active ? 'white' : '#475569', transition: 'background-color 0.15s, color 0.15s' }}>
                <span style={{ width: '1.375rem', height: '1.375rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'inherit' }}>{s.lineIcon}</span>
                {sidebarOpen && <span style={{ fontSize: '0.8rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.short}</span>}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top bar */}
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
            <button onClick={handleSaveDraft} style={{ padding: '0.4rem 0.875rem', borderRadius: '0.5rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#475569', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
              Save draft
            </button>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, padding: '2rem 1.5rem', maxWidth: '48rem', width: '100%', margin: '0 auto' }}>
          {/* Section heading */}
          <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '2.75rem', height: '2.75rem', borderRadius: '0.75rem', backgroundColor: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4F46E5', flexShrink: 0 }}>
              {SECTIONS[current].lineIcon}
            </div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1E293B', margin: 0 }}>{SECTIONS[current].label}</h1>
              <p style={{ fontSize: '0.875rem', color: '#64748B', margin: 0 }}>
                {['Record how and when this feedback was received', 'Details about who is submitting this feedback', 'The substance and specifics of the feedback', 'Risk flags and compliance checks (complaint pathway)', 'Review the information before submitting'][current]}
              </p>
            </div>
          </div>

          {sectionComponents[current]}

          {/* Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', paddingBottom: '3rem', marginTop: '0.5rem' }}>
            <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: '1px solid #E2E8F0', backgroundColor: 'white', color: '#475569', fontSize: '0.875rem', fontWeight: 600, cursor: current === 0 ? 'not-allowed' : 'pointer', opacity: current === 0 ? 0.4 : 1 }}>
              ← Previous
            </button>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 500 }}>{current + 1} / {SECTIONS.length}</span>
            {current < SECTIONS.length - 1
              ? <button onClick={() => setCurrent(c => c + 1)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#4F46E5', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
                  Next →
                </button>
              : <button onClick={handleSubmit} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem', borderRadius: '0.625rem', border: 'none', backgroundColor: '#059669', color: 'white', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
                  Submit Intake ✓
                </button>
            }
          </div>
        </main>
      </div>
    </div>
  );
}
