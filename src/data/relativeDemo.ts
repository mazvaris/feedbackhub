export interface RelativeRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  relationship: string;
  anonymous: string;
  methodReceived: string;
}

export const DEMO_RELATIVE: RelativeRecord = {
  id: 'REL-001',
  name: 'Sarah Johnson',
  email: 'sarah.johnson@email.com',
  phone: '07700 900123',
  relationship: 'Family member / carer',
  anonymous: 'No',
  methodReceived: 'Web form',
};
