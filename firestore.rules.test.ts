/**
 * Phase 0 Security Test Specification for SWASTIK'S SKYVERSE Firestore Rules.
 * Designed to verify all 12 "Dirty Dozen" adversarial payloads return PERMISSION_DENIED
 * when executed against the Firebase Rules Emulator (@firebase/rules-unit-testing).
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  docId: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unverified Admin Email Spoof',
    collection: 'portfolio_content',
    docId: 'profile',
    operation: 'update',
    auth: { uid: 'spoof-1', email: 'pradhanswastiksubas@gmail.com', email_verified: false },
    payload: { fullName: 'Attacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Self-Assigned Admin Escalation',
    collection: 'admins',
    docId: 'attacker-uid',
    operation: 'create',
    auth: { uid: 'attacker-uid', email: 'attacker@example.com', email_verified: true },
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection on Contact Form',
    collection: 'contact_messages',
    docId: 'msg-shadow-1',
    operation: 'create',
    auth: null,
    payload: {
      senderName: 'Jane Doe',
      senderEmail: 'jane@example.com',
      subject: 'Hello',
      message: 'This message includes an illegal ghost field.',
      status: 'new',
      isAdminApproved: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Contact Message PII List Scraping',
    collection: 'contact_messages',
    docId: '',
    operation: 'list',
    auth: { uid: 'visitor-1', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Contact Message PII Direct Get',
    collection: 'contact_messages',
    docId: 'msg-existing-1',
    operation: 'get',
    auth: { uid: 'visitor-1', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Invalid Initial Status on Contact Create',
    collection: 'contact_messages',
    docId: 'msg-status-bypass',
    operation: 'create',
    auth: null,
    payload: {
      senderName: 'Jane Doe',
      senderEmail: 'jane@example.com',
      subject: 'Hello',
      message: 'Trying to inject archived status on creation.',
      status: 'archived',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Client Timestamp Forgery on Contact Create',
    collection: 'contact_messages',
    docId: 'msg-forged-time',
    operation: 'create',
    auth: null,
    payload: {
      senderName: 'Jane Doe',
      senderEmail: 'jane@example.com',
      subject: 'Hello',
      message: 'Backdated timestamp attempt.',
      status: 'new',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'ID Poisoning Attack',
    collection: 'contact_messages',
    docId: 'bad$id!with/illegal*chars_' + 'a'.repeat(160),
    operation: 'create',
    auth: null,
    payload: {
      senderName: 'Jane Doe',
      senderEmail: 'jane@example.com',
      subject: 'Hello',
      message: 'Attempting to poison doc ID length and charset.',
      status: 'new',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Unpublished Draft Project Scraping',
    collection: 'projects',
    docId: 'draft-project-1',
    operation: 'list',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Non-Admin Project Tampering',
    collection: 'projects',
    docId: 'boeing-aeromodelling',
    operation: 'update',
    auth: { uid: 'visitor-2', email: 'visitor2@example.com', email_verified: true },
    payload: { title: 'Defaced Project' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Oversized Contact Message Payload',
    collection: 'contact_messages',
    docId: 'msg-oversized',
    operation: 'create',
    auth: null,
    payload: {
      senderName: 'Jane Doe',
      senderEmail: 'jane@example.com',
      subject: 'Overflow',
      message: 'x'.repeat(5000),
      status: 'new',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Immutable Field Mutation on Contact Message',
    collection: 'contact_messages',
    docId: 'msg-existing-1',
    operation: 'update',
    auth: { uid: 'admin-1', email: 'pradhanswastiksubas@gmail.com', email_verified: true },
    payload: {
      senderEmail: 'tampered@example.com',
      status: 'read',
    },
    expected: 'PERMISSION_DENIED',
  },
];
