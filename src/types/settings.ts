export interface AppSettings {
  orgName: string;
  registeredManager: string;
  nominatedIndividual: string;
  workingDaysPerWeek: number;
  acknowledgementDays: number;
  investigationDays: number;
  categories: {
    complaint: string[];
    compliment: string[];
    suggestion: string[];
  };
  serviceAreas: string[];
  staff: string[];
}

export const defaultSettings: AppSettings = {
  orgName: 'Demo Care Services Ltd',
  registeredManager: 'Alex Morgan',
  nominatedIndividual: 'Jordan Lee',
  workingDaysPerWeek: 5,
  acknowledgementDays: 3,
  investigationDays: 28,
  categories: {
    complaint: ['Care quality', 'Communication', 'Staff conduct', 'Timeliness', 'Medication', 'Billing / admin', 'Safeguarding', 'Environment', 'Other'],
    compliment: ['Kindness', 'Clinical excellence', 'Communication', 'Reliability', 'Teamwork', 'Other'],
    suggestion: ['Process', 'Environment', 'Technology', 'Scheduling', 'Training', 'Other'],
  },
  serviceAreas: [
    'Adult social care',
    'Community care',
    'Residential care',
    'Mental health',
    'Learning disability support',
    'Nursing',
    'Domiciliary care',
    'Administration',
    'Management',
    'Other',
  ],
  staff: ['Alex Morgan', 'Jordan Lee', 'Sam Taylor', 'Case Handler'],
};
