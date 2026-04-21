export type CommunicationType =
  | 'acknowledgement'
  | 'holding-update'
  | 'final-response'
  | 'appeal-response'
  | 'external-signposting';

export type CommunicationMethod = 'email' | 'letter' | 'phone';

export interface Communication {
  id: string;
  feedbackId: string;
  type: CommunicationType;
  sentDate: string;
  method: CommunicationMethod;
  content: string;
  sentBy: string;
  subjectLine?: string;
}
