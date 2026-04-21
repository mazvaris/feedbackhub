import type { AppealReviewFormData } from '@assets/forms/AppealReviewForm';
import type { CommunicationLogFormData } from '@assets/forms/CommunicationLogForm';
import type { ComplaintCaseFormData } from '@assets/forms/ComplaintCaseForm';
import type { ComplimentRecognitionFormData } from '@assets/forms/ComplimentRecognitionForm';
import type { ExternalEscalationFormData } from '@assets/forms/ExternalEscalationForm';
import type { IntakeFormData } from '@assets/forms/IntakeFeedbackForm';
import type { OutcomeResponseFormData } from '@assets/forms/OutcomeResponseForm';
import type { SuggestionDecisionFormData } from '@assets/forms/SuggestionDecisionForm';
import type { TaskFormData } from '@assets/forms/TaskForm';
import type { CommunicationMethod, CommunicationType } from '@/types/communication';
import type { ConsentBasis, FeedbackItem, FeedbackMethod, FeedbackType, RelationshipToClient, Severity } from '@/types/feedback';
import {
  emptyComplaintPayload,
  emptyComplimentPayload,
  emptySuggestionPayload,
} from '@/types/feedback';
import type { Task, TaskStatus } from '@/types/task';
import { nextCommunicationId, nextTaskId } from '@/utils/generateId';
import { addWorkingDays } from '@/utils/workingDays';

const yn = (v: string) => v === 'Yes';

function resolveIntakeAttachmentFileType(a: { fileType: string; fileTypeOther?: string }): string {
  if (a.fileType === 'Other' && a.fileTypeOther?.trim()) {
    return `Other — ${a.fileTypeOther.trim()}`;
  }
  return a.fileType;
}

function mapMethod(m: string): FeedbackMethod {
  const x = m.toLowerCase();
  if (x.includes('phone')) return 'phone';
  if (x.includes('email')) return 'email';
  if (x.includes('web')) return 'web';
  if (x.includes('person')) return 'in-person';
  if (x.includes('staff')) return 'staff-reported';
  return 'email';
}

function mapType(t: string): FeedbackType {
  if (t === 'Compliment') return 'compliment';
  if (t === 'Suggestion') return 'suggestion';
  return 'complaint';
}

function mapRelationship(r: string): RelationshipToClient {
  if (r.includes('client') || r.includes('service user')) return 'self';
  if (r.includes('Advocate')) return 'advocate';
  if (r.includes('representative') || r.includes('Family') || r.includes('carer')) return 'representative';
  return 'third-party';
}

function mapConsent(c: string): ConsentBasis {
  if (c.includes('Written')) return 'written-consent';
  if (c.includes('cannot') || c.includes('incapable')) return 'acting-for-incapable';
  return 'self';
}

function mapSeverity(s: string): Severity {
  const x = s.toLowerCase();
  if (x === 'critical') return 'critical';
  if (x === 'high') return 'high';
  if (x === 'medium') return 'medium';
  return 'low';
}

function mapOutcome(label: string): FeedbackItem['complaint']['outcome'] {
  const m: Record<string, FeedbackItem['complaint']['outcome']> = {
    Upheld: 'upheld',
    'Partially upheld': 'partially-upheld',
    'Not upheld': 'not-upheld',
    Ineligible: 'ineligible',
  };
  return m[label] ?? 'not-upheld';
}

function mapCommType(t: string): CommunicationType {
  const m: Record<string, CommunicationType> = {
    Acknowledgement: 'acknowledgement',
    'Holding update': 'holding-update',
    'Final response': 'final-response',
    'Appeal response': 'appeal-response',
    'External signposting': 'external-signposting',
    Other: 'holding-update',
  };
  return m[t] ?? 'holding-update';
}

function mapCommMethod(m: string): CommunicationMethod {
  const x = m.toLowerCase();
  if (x.includes('letter')) return 'letter';
  if (x.includes('phone')) return 'phone';
  return 'email';
}

function mapTaskStatus(s: string): TaskStatus {
  if (s === 'Completed') return 'done';
  if (s === 'Overdue') return 'overdue';
  if (s === 'In progress') return 'in-progress';
  return 'pending';
}

export function buildFeedbackFromIntake(
  data: IntakeFormData,
  id: string,
  acknowledgementDays: number,
  investigationDays: number,
): FeedbackItem {
  const type = mapType(data.s1_feedbackType === 'Unsure — triage needed' ? 'Complaint' : data.s1_feedbackType);
  const isComplaint = type === 'complaint';
  const now = new Date().toISOString();
  const title =
    (data.s3_summary || 'New feedback').split('\n')[0]?.slice(0, 120) || 'New feedback';
  const contact = [data.s2_email, data.s2_phone].filter(Boolean).join(' / ');

  const preferred = data.s2_preferredContact.toLowerCase();
  const pref: FeedbackItem['preferredContact'] =
    preferred === 'phone' ? 'phone' : preferred === 'letter' ? 'letter' : 'email';

  const item: FeedbackItem = {
    id,
    type,
    stage: 'New',
    title,
    summary: data.s3_summary,
    dateReceived: data.s1_dateReceived,
    method: mapMethod(data.s1_methodReceived),
    complainantName: data.s2_anonymous === 'Yes' ? 'Anonymous' : data.s2_name,
    complainantContact: contact,
    relationshipToClient: mapRelationship(data.s2_relationshipToClient),
    clientName: data.s2_clientName,
    serviceArea:
      data.s3_serviceArea === 'Other'
        ? data.s3_serviceAreaOther.trim()
          ? `Other — ${data.s3_serviceAreaOther.trim()}`
          : 'Other'
        : data.s3_serviceArea,
    category: isComplaint ? data.s3_staffInvolved : data.s3_serviceArea,
    severity: isComplaint ? mapSeverity(data.s3_severity) : 'low',
    owner: data.s1_receivingStaff || '',
    anonymous: data.s2_anonymous === 'Yes',
    accessibilityNeeds: data.s2_accessibilityNeeds,
    preferredContact: pref,
    flags: {
      safeguarding: yn(data.s4_safeguarding),
      dutyOfCandour: yn(data.s4_dutyOfCandour),
      managerComplaint: yn(data.s4_managerComplaint),
      multiAgency: yn(data.s4_multiAgency),
      vulnerableComplainant: yn(data.s4_vulnerableComplainant),
    },
    dates: {
      acknowledgementDue: isComplaint ? addWorkingDays(data.s1_dateReceived, acknowledgementDays) : '',
      acknowledgementSent: '',
      responseDue: isComplaint ? addWorkingDays(data.s1_dateReceived, investigationDays) : '',
      responseSent: '',
      closedDate: '',
    },
    complaint: emptyComplaintPayload(),
    compliment: emptyComplimentPayload(),
    suggestion: emptySuggestionPayload(),
    auditTrail: [
      {
        timestamp: now,
        action: 'created',
        user: data.s1_receivingStaff || 'Intake',
        detail: `Feedback recorded via intake — ${data.s1_methodReceived}`,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  const files = (data.attachments ?? []).filter(a => a.fileName || a.fileDataBase64);
  if (files.length > 0) {
    item.intakeAttachments = files.map(a => ({
      fileName: a.fileName,
      fileType: resolveIntakeAttachmentFileType(a),
      fileDataBase64: a.fileDataBase64 || undefined,
    }));
    item.auditTrail.push({
      timestamp: now,
      action: 'attachments',
      user: data.s1_receivingStaff || 'Intake',
      detail: `${files.length} file(s) at intake: ${files.map(f => f.fileName || resolveIntakeAttachmentFileType(f) || 'file').join('; ')}`.slice(0, 500),
    });
  }

  item.complaint.consentBasis =
    data.s2_relationshipToClient === 'I am the client / service user'
      ? 'self'
      : mapConsent(data.s2_consentBasis);
  item.complaint.immediateResolutionAttempted = yn(data.s4_immediateResolution);
  item.complaint.immediateAction = data.s4_immediateAction;
  item.complaint.desiredOutcome = data.s3_desiredOutcome;

  if (type === 'compliment') {
    item.compliment.personPraised = data.s3_personPraised;
    item.compliment.teamPraised = data.s3_teamPraised;
    item.compliment.permissionToShare = yn(data.s3_permissionToShare);
  }
  if (type === 'suggestion') {
    item.suggestion.proposedImprovement = data.s3_proposedImprovement;
    item.suggestion.whyItHelps = data.s3_whyItHelps;
  }

  if (data.s5_caseNotes) {
    item.auditTrail.push({
      timestamp: now,
      action: 'note',
      user: 'Intake',
      detail: data.s5_caseNotes.slice(0, 500),
    });
  }

  return item;
}

export function feedbackToComplaintCaseInitial(f: FeedbackItem): Partial<ComplaintCaseFormData> {
  return {
    s1_complaintRef: f.id,
    s1_investigator: f.complaint.investigator,
    s1_dateAcknowledged: f.dates.acknowledgementSent,
    s1_acknowledgementDue: f.dates.acknowledgementDue,
    s1_responseDue: f.dates.responseDue,
    s2_issuesInvestigated: f.complaint.issues.join('\n'),
    s3_evidenceReviewed: f.complaint.evidenceReviewed,
    s3_peopleInterviewed: f.complaint.peopleInterviewed,
    s4_delayReason: f.complaint.delayReason,
  };
}

export function applyComplaintCaseForm(f: FeedbackItem, d: ComplaintCaseFormData): FeedbackItem {
  const issues = d.s2_issuesInvestigated
    .split(/\n+/)
    .map(s => s.trim())
    .filter(Boolean);
  return {
    ...f,
    complaint: {
      ...f.complaint,
      investigator: d.s1_investigator,
      issues: issues.length ? issues : f.complaint.issues,
      evidenceReviewed: d.s3_evidenceReviewed,
      peopleInterviewed: d.s3_peopleInterviewed,
      delayReason: d.s4_delayReason,
    },
    dates: {
      ...f.dates,
      acknowledgementSent: d.s1_dateAcknowledged || f.dates.acknowledgementSent,
    },
    owner: d.s1_investigator || f.owner,
    updatedAt: new Date().toISOString(),
  };
}

export function feedbackToOutcomeInitial(f: FeedbackItem): Partial<OutcomeResponseFormData> {
  const oc = ['upheld', 'partially-upheld', 'not-upheld', 'ineligible'].indexOf(f.complaint.outcome);
  const outcomeLabel = ['Upheld', 'Partially upheld', 'Not upheld', 'Ineligible'][oc] ?? '';
  return {
    s1_complaintRef: f.id,
    s1_investigator: f.complaint.investigator,
    s1_issuesSummary: f.complaint.issues.join('; '),
    s1_findingsByIssue: f.complaint.findings,
    s1_overallOutcome: outcomeLabel,
    s2_apologyNeeded: f.complaint.apologyGiven ? 'Yes' : 'No',
    s2_remedialAction: f.complaint.remedialAction,
    s2_learningPoints: f.complaint.learningPoints,
    s2_responseDraftContent: '',
    s3_approvedBy: f.complaint.managerApproval,
    s3_dateFinalResponseSent: f.dates.responseSent,
  };
}

export function applyOutcomeResponseForm(f: FeedbackItem, d: OutcomeResponseFormData): FeedbackItem {
  return {
    ...f,
    complaint: {
      ...f.complaint,
      investigator: d.s1_investigator || f.complaint.investigator,
      findings: d.s1_findingsByIssue,
      outcome: mapOutcome(d.s1_overallOutcome),
      apologyGiven: yn(d.s2_apologyNeeded),
      remedialAction: d.s2_remedialAction,
      learningPoints: d.s2_learningPoints,
      managerApproval: d.s3_approvedBy || d.s3_reviewedBy,
    },
    dates: {
      ...f.dates,
      responseSent: d.s3_dateFinalResponseSent || f.dates.responseSent,
    },
    updatedAt: new Date().toISOString(),
  };
}

export function feedbackToAppealInitial(f: FeedbackItem): Partial<AppealReviewFormData> {
  return {
    s1_complaintRef: f.id,
    s1_dateAppealReceived: f.complaint.appealDate,
    s1_appealReason: f.complaint.appealReason,
    s2_reviewerName: f.complaint.appealReviewer,
    s2_reviewOutcome: f.complaint.appealOutcome,
    s2_externalBody: f.complaint.externalBody,
  };
}

export function applyAppealForm(f: FeedbackItem, d: AppealReviewFormData): FeedbackItem {
  return {
    ...f,
    complaint: {
      ...f.complaint,
      appealDate: d.s1_dateAppealReceived,
      appealReason: d.s1_appealReason + (d.s1_appealReasonOther ? ` — ${d.s1_appealReasonOther}` : ''),
      appealReviewer: d.s2_reviewerName,
      appealOutcome: d.s2_reviewOutcome,
      externalBody: d.s2_externalBody || f.complaint.externalBody,
    },
    updatedAt: new Date().toISOString(),
  };
}

export function feedbackToExternalInitial(f: FeedbackItem): Partial<ExternalEscalationFormData> {
  return {
    s1_complaintRef: f.id,
    s1_externalBody: f.complaint.externalBody,
    s1_referralDate: f.complaint.externalReferralDate,
  };
}

export function applyExternalEscalationForm(f: FeedbackItem, d: ExternalEscalationFormData): FeedbackItem {
  return {
    ...f,
    complaint: {
      ...f.complaint,
      externalBody: d.s1_externalBodyOther || d.s1_externalBody,
      externalReferralDate: d.s1_referralDate,
    },
    updatedAt: new Date().toISOString(),
  };
}

export function feedbackToComplimentInitial(f: FeedbackItem): Partial<ComplimentRecognitionFormData> {
  return {
    s1_feedbackRef: f.id,
    s1_personPraised: f.compliment.personPraised,
    s1_teamPraised: f.compliment.teamPraised,
    s1_serviceArea: f.serviceArea,
    s1_qualityTheme: f.compliment.qualityTheme,
    s1_complimentSummary: f.summary,
    s2_recognitionActionTaken: f.compliment.recognitionAction,
    s2_permissionToShare: f.compliment.permissionToShare ? 'Yes' : 'No',
    s2_anonymised: f.compliment.anonymised ? 'Yes' : 'No',
  };
}

export function applyComplimentForm(f: FeedbackItem, d: ComplimentRecognitionFormData): FeedbackItem {
  return {
    ...f,
    compliment: {
      ...f.compliment,
      personPraised: d.s1_personPraised,
      teamPraised: d.s1_teamPraised,
      qualityTheme: d.s1_qualityTheme,
      recognitionAction: d.s2_recognitionActionTaken,
      permissionToShare: yn(d.s2_permissionToShare),
      anonymised: yn(d.s2_anonymised),
    },
    summary: d.s1_complimentSummary || f.summary,
    serviceArea: d.s1_serviceArea || f.serviceArea,
    updatedAt: new Date().toISOString(),
  };
}

function mapSuggestionDecision(label: string): FeedbackItem['suggestion']['decision'] {
  const m: Record<string, FeedbackItem['suggestion']['decision']> = {
    Accept: 'accept',
    Reject: 'reject',
    Defer: 'defer',
    Pilot: 'pilot',
    Pending: 'pending',
  };
  return m[label] ?? 'pending';
}

export function feedbackToSuggestionInitial(f: FeedbackItem): Partial<SuggestionDecisionFormData> {
  const dec = f.suggestion.decision;
  const label =
    dec === 'accept'
      ? 'Accept'
      : dec === 'reject'
        ? 'Reject'
        : dec === 'defer'
          ? 'Defer'
          : dec === 'pilot'
            ? 'Pilot'
            : 'Pending';
  return {
    s1_feedbackRef: f.id,
    s1_affectedArea: f.suggestion.affectedArea,
    s1_suggestionSummary: f.suggestion.proposedImprovement,
    s1_problemAddressed: f.suggestion.whyItHelps,
    s1_feasibilityAssessment: f.suggestion.feasibility,
    s2_decision: label,
    s2_decisionRationale: f.suggestion.decisionRationale,
    s2_implementationActions: f.suggestion.implementationAction,
    s2_targetCompletionDate: f.suggestion.reviewDate,
    s3_caseClosed: f.stage === 'Closed' ? 'Yes' : 'No',
    s3_closeDate: f.dates.closedDate,
  };
}

export function applySuggestionForm(f: FeedbackItem, d: SuggestionDecisionFormData): FeedbackItem {
  return {
    ...f,
    suggestion: {
      ...f.suggestion,
      affectedArea: d.s1_affectedArea,
      proposedImprovement: d.s1_suggestionSummary,
      whyItHelps: d.s1_problemAddressed,
      feasibility: d.s1_feasibilityAssessment,
      decision: mapSuggestionDecision(d.s2_decision),
      decisionRationale: d.s2_decisionRationale,
      implementationAction: d.s2_implementationActions,
      reviewDate: d.s2_targetCompletionDate || d.s2_deferReviewDate,
    },
    dates: {
      ...f.dates,
      closedDate: d.s3_closeDate || f.dates.closedDate,
    },
    updatedAt: new Date().toISOString(),
  };
}

export function taskFromForm(
  d: TaskFormData,
  feedbackId: string,
  existingTasks: Task[],
): Task {
  const id = nextTaskId(existingTasks);
  const now = new Date().toISOString();
  const done = d.s2_status === 'Completed';
  return {
    id,
    feedbackId: feedbackId || d.s1_feedbackRef,
    title: d.s1_taskTitle,
    description: d.s1_taskDescription,
    owner: d.s1_owner,
    dueDate: d.s1_dueDate,
    status: mapTaskStatus(d.s2_status),
    createdAt: now,
    completedAt: done && d.s2_completedDate ? d.s2_completedDate : '',
    taskType: d.s1_taskType,
    priority: d.s1_priority,
  };
}

export function communicationFromForm(
  d: CommunicationLogFormData,
  feedbackId: string,
  existing: { id: string }[],
): import('@/types/communication').Communication {
  const content = [d.s2_subjectLine, d.s2_content, d.s2_keyPointsCovered].filter(Boolean).join('\n\n');
  return {
    id: nextCommunicationId(existing),
    feedbackId,
    type: mapCommType(d.s1_communicationType),
    sentDate: d.s1_sentDate,
    method: mapCommMethod(d.s1_method),
    content,
    sentBy: d.s1_sentBy,
    subjectLine: d.s2_subjectLine,
  };
}
