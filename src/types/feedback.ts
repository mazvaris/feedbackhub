export type FeedbackType = 'complaint' | 'compliment' | 'suggestion';

export type FeedbackMethod = 'phone' | 'email' | 'web' | 'in-person' | 'staff-reported';

export type RelationshipToClient = 'self' | 'representative' | 'advocate' | 'third-party';

export type Severity = 'low' | 'medium' | 'high' | 'critical';

export type ConsentBasis = 'self' | 'written-consent' | 'acting-for-incapable';

export type ComplaintOutcome =
  | 'upheld'
  | 'partially-upheld'
  | 'not-upheld'
  | 'ineligible';

export type SuggestionDecision = 'accept' | 'reject' | 'defer' | 'pilot' | 'pending';

export type ComplaintStage =
  | 'New'
  | 'Triage'
  | 'Acknowledged'
  | 'Investigating'
  | 'Response Drafted'
  | 'Response Sent'
  | 'Resolved Pending Confirmation'
  | 'Appeal'
  | 'External Escalation'
  | 'Closed';

export type ComplimentStage = 'New' | 'Reviewed' | 'Shared' | 'Closed';

export type SuggestionStage = 'New' | 'Under Review' | 'Decision Made' | 'Implementing' | 'Closed';

export type FeedbackStage = ComplaintStage | ComplimentStage | SuggestionStage;

export interface AuditTrailEntry {
  timestamp: string;
  action: string;
  user: string;
  detail: string;
}

export interface FeedbackFlags {
  safeguarding: boolean;
  dutyOfCandour: boolean;
  managerComplaint: boolean;
  multiAgency: boolean;
  vulnerableComplainant: boolean;
}

export interface FeedbackDates {
  acknowledgementDue: string;
  acknowledgementSent: string;
  responseDue: string;
  responseSent: string;
  closedDate: string;
}

export interface ComplaintPayload {
  consentBasis: ConsentBasis;
  immediateResolutionAttempted: boolean;
  immediateAction: string;
  desiredOutcome: string;
  investigator: string;
  issues: string[];
  evidenceReviewed: string;
  peopleInterviewed: string;
  findings: string;
  outcome: ComplaintOutcome;
  apologyGiven: boolean;
  remedialAction: string;
  learningPoints: string;
  delayReason: string;
  managerApproval: string;
  appealDate: string;
  appealReason: string;
  appealReviewer: string;
  appealOutcome: string;
  externalBody: string;
  externalReferralDate: string;
}

export interface ComplimentPayload {
  personPraised: string;
  teamPraised: string;
  permissionToShare: boolean;
  anonymised: boolean;
  recognitionAction: string;
  qualityTheme: string;
}

export interface SuggestionPayload {
  proposedImprovement: string;
  whyItHelps: string;
  affectedArea: string;
  feasibility: string;
  decision: SuggestionDecision;
  decisionRationale: string;
  implementationAction: string;
  reviewDate: string;
}

/** Files captured at intake (stored as data URLs in localStorage for this test build) */
export interface IntakeAttachmentStored {
  fileName: string;
  fileType: string;
  fileDataBase64?: string;
}

export interface FeedbackItem {
  id: string;
  type: FeedbackType;
  stage: string;
  title: string;
  summary: string;
  dateReceived: string;
  method: FeedbackMethod;
  complainantName: string;
  complainantContact: string;
  relationshipToClient: RelationshipToClient;
  clientName: string;
  serviceArea: string;
  category: string;
  severity: Severity;
  owner: string;
  anonymous: boolean;
  accessibilityNeeds: string;
  preferredContact: 'email' | 'phone' | 'letter';
  flags: FeedbackFlags;
  dates: FeedbackDates;
  complaint: ComplaintPayload;
  compliment: ComplimentPayload;
  suggestion: SuggestionPayload;
  auditTrail: AuditTrailEntry[];
  createdAt: string;
  updatedAt: string;
  /** ISO timestamp when stage became "Response Drafted" (for SLA alerts) */
  responseDraftedAt?: string;
  /** Optional intake uploads (e.g. evidence) */
  intakeAttachments?: IntakeAttachmentStored[];
}

export function emptyComplaintPayload(): ComplaintPayload {
  return {
    consentBasis: 'self',
    immediateResolutionAttempted: false,
    immediateAction: '',
    desiredOutcome: '',
    investigator: '',
    issues: [],
    evidenceReviewed: '',
    peopleInterviewed: '',
    findings: '',
    outcome: 'not-upheld',
    apologyGiven: false,
    remedialAction: '',
    learningPoints: '',
    delayReason: '',
    managerApproval: '',
    appealDate: '',
    appealReason: '',
    appealReviewer: '',
    appealOutcome: '',
    externalBody: '',
    externalReferralDate: '',
  };
}

export function emptyComplimentPayload(): ComplimentPayload {
  return {
    personPraised: '',
    teamPraised: '',
    permissionToShare: false,
    anonymised: false,
    recognitionAction: '',
    qualityTheme: '',
  };
}

export function emptySuggestionPayload(): SuggestionPayload {
  return {
    proposedImprovement: '',
    whyItHelps: '',
    affectedArea: '',
    feasibility: '',
    decision: 'pending',
    decisionRationale: '',
    implementationAction: '',
    reviewDate: '',
  };
}
