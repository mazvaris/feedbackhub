# Feedback Hub — Build Plan

**Version:** 1.0  
**Date:** 2026-04-04  
**Status:** Planning  

---

## 1. Overview

A lean, test-ready **Feedback Hub** web app that manages Complaints, Compliments, and Suggestions for a care services provider. Modelled on the Draft Feedback App Specs and compliant with CQC Regulation 16 (complaints), Regulation 20 (duty of candour), the Accessible Information Standard, and UK GDPR.

**No database.** All data persists in browser **localStorage**. The app is a React SPA suitable for local testing and rapid iteration before a production backend is added.

---

## 2. App Name

**Feedback Hub**

---

## 3. Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | React 18 + TypeScript | Type safety, component model |
| Build tool | Vite | Fast dev server, minimal config |
| Styling | Inline styles / CSS-in-JS (design system from md-to-react-form skill) | Zero external deps |
| Routing | React Router v6 | SPA routing |
| State | React Context + useReducer | Lightweight, no Redux needed |
| Persistence | localStorage (JSON) | No backend required for test build |
| Icons | Lucide React | Lightweight SVG icons |
| Fonts | DM Sans (Google Fonts) | Matches md-to-react-form design system |

---

## 4. Design System (from md-to-react-form skill)

| Token | Value |
|---|---|
| Page background | `#F3F4F8` |
| Card background | `white` |
| Card border | `1px solid #E2E8F0` |
| Card border-radius | `1rem` |
| Primary accent | `#4F46E5` (indigo-600) |
| Primary hover | `#4338CA` (indigo-700) |
| Success accent | `#059669` (emerald-600) |
| Body font | DM Sans |
| Body text | `#1E293B` |
| Secondary text | `#475569` |
| Muted text | `#94A3B8` |
| Input border | `#E2E8F0` |
| Input focus ring | `indigo-400` 2px |
| Sidebar expanded | `15rem` |
| Sidebar collapsed | `3.5rem` |

**Type colour badges:**
- Complaint → `#EF4444` (red-500)
- Compliment → `#10B981` (emerald-500)
- Suggestion → `#F59E0B` (amber-500)

**Priority / deadline RAG:**
- Overdue → red
- Due ≤ 2 days → amber
- On track → green

---

## 5. Data Model (localStorage)

All items stored as JSON arrays in localStorage keys:

### `fh_feedback` — Main feedback records
```json
{
  "id": "FB-0001",
  "type": "complaint | compliment | suggestion",
  "stage": "string (see stage lists below)",
  "title": "string",
  "summary": "string",
  "dateReceived": "ISO date",
  "method": "phone | email | web | in-person | staff-reported",
  "complainantName": "string",
  "complainantContact": "string",
  "relationshipToClient": "self | representative | advocate | third-party",
  "clientName": "string",
  "serviceArea": "string",
  "category": "string",
  "severity": "low | medium | high | critical",
  "owner": "string",
  "anonymous": "boolean",
  "accessibilityNeeds": "string",
  "preferredContact": "email | phone | letter",
  "flags": {
    "safeguarding": "boolean",
    "dutyOfCandour": "boolean",
    "managerComplaint": "boolean",
    "multiAgency": "boolean",
    "vulnerableComplainant": "boolean"
  },
  "dates": {
    "acknowledgementDue": "ISO date",
    "acknowledgementSent": "ISO date",
    "responseDue": "ISO date",
    "responseSent": "ISO date",
    "closedDate": "ISO date"
  },
  "complaint": {
    "consentBasis": "self | written-consent | acting-for-incapable",
    "immediateResolutionAttempted": "boolean",
    "immediateAction": "string",
    "desiredOutcome": "string",
    "investigator": "string",
    "issues": ["string"],
    "evidenceReviewed": "string",
    "peopleInterviewed": "string",
    "findings": "string",
    "outcome": "upheld | partially-upheld | not-upheld | ineligible",
    "apologyGiven": "boolean",
    "remedialAction": "string",
    "learningPoints": "string",
    "delayReason": "string",
    "managerApproval": "string",
    "appealDate": "ISO date",
    "appealReason": "string",
    "appealReviewer": "string",
    "appealOutcome": "string",
    "externalBody": "string",
    "externalReferralDate": "ISO date"
  },
  "compliment": {
    "personPraised": "string",
    "teamPraised": "string",
    "permissionToShare": "boolean",
    "anonymised": "boolean",
    "recognitionAction": "string",
    "qualityTheme": "string"
  },
  "suggestion": {
    "proposedImprovement": "string",
    "whyItHelps": "string",
    "affectedArea": "string",
    "feasibility": "string",
    "decision": "accept | reject | defer | pilot | pending",
    "decisionRationale": "string",
    "implementationAction": "string",
    "reviewDate": "ISO date"
  },
  "auditTrail": [
    { "timestamp": "ISO", "action": "string", "user": "string", "detail": "string" }
  ],
  "createdAt": "ISO",
  "updatedAt": "ISO"
}
```

### `fh_tasks` — Tasks per feedback item
```json
{
  "id": "T-0001",
  "feedbackId": "FB-0001",
  "title": "string",
  "description": "string",
  "owner": "string",
  "dueDate": "ISO date",
  "status": "pending | in-progress | done | overdue",
  "createdAt": "ISO",
  "completedAt": "ISO"
}
```

### `fh_communications` — Communication log
```json
{
  "id": "C-0001",
  "feedbackId": "FB-0001",
  "type": "acknowledgement | holding-update | final-response | appeal-response | external-signposting",
  "sentDate": "ISO",
  "method": "email | letter | phone",
  "content": "string",
  "sentBy": "string"
}
```

### `fh_settings` — App configuration
```json
{
  "orgName": "string",
  "registeredManager": "string",
  "nominatedIndividual": "string",
  "workingDaysPerWeek": 5,
  "acknowledgementDays": 3,
  "investigationDays": 28,
  "categories": { "complaint": [], "compliment": [], "suggestion": [] },
  "serviceAreas": [],
  "staff": []
}
```

---

## 6. Stage Workflows

### Complaint Stages
1. **New** — received, not yet triaged
2. **Triage** — reviewing seriousness and route
3. **Acknowledged** — acknowledgement sent within 3 working days
4. **Investigating** — evidence gathering underway
5. **Response Drafted** — outcome prepared, awaiting approval
6. **Response Sent** — final response issued
7. **Resolved Pending Confirmation** — awaiting satisfaction confirmation
8. **Appeal** — second-stage internal review
9. **External Escalation** — referred to CQC / ombudsman / external body
10. **Closed**

### Compliment Stages
1. **New**
2. **Reviewed**
3. **Shared**
4. **Closed**

### Suggestion Stages
1. **New**
2. **Under Review**
3. **Decision Made**
4. **Implementing**
5. **Closed**

---

## 7. Screens & Components

### Screen 1 — Dashboard (`/`)
- Summary cards: Open complaints, Overdue complaints, Compliments (month), Suggestions pending decision
- Alert banner: overdue items, safeguarding flags, unapproved responses
- Charts (simple bar/donut using inline SVG or canvas): complaints by category, feedback by type, outcomes (upheld/not upheld)
- Top complaint themes, most praised areas, suggestions awaiting decision

### Screen 2 — Board View (`/board`)
- Kanban columns based on selected feedback type (All / Complaint / Compliment / Suggestion)
- Draggable cards (or button-based stage advancement for simplicity)
- Each card shows: ID, type badge, title, owner, due date, RAG indicator, flags (safeguarding, overdue)
- Filters: type, owner, severity, overdue, service area
- Saved quick-filter buttons: "Overdue", "Safeguarding", "Awaiting Approval", "Manager Complaints"

### Screen 3 — New Feedback Form (`/new`)
- Multi-page intake form built using md-to-react-form design system
- Page 1: Feedback type selector + common fields (who, when, how, what)
- Page 2: Type-specific fields (conditional rendering based on type selected)
- Page 3: Risk & compliance flags
- Page 4: Review & submit
- Auto-generates ID, timestamps acknowledgement due date (complaints: +3 working days, response due: +28 working days)
- Save Draft button (no validation gate)

### Screen 4 — Feedback Detail (`/feedback/:id`)
Tabbed detail page:
- **Overview** — key fields, current stage, advance stage button
- **Timeline** — audit trail / activity feed with timestamps
- **Tasks** — checklist of case tasks, add/complete tasks
- **Communications** — log of letters/emails sent, add communication record
- **Outcome** — findings, outcome decision, remedy, learning
- **Audit Trail** — immutable timestamped log of all changes

### Screen 5 — Register / List View (`/register`)
- Filterable table of all feedback items
- Columns: ID, type, complainant, client, stage, owner, severity, ack due, response due, days open, flags
- Export to CSV (localStorage → downloadable file)
- Search by ID, name, keyword

### Screen 6 — Reports (`/reports`)
- Complaint trends by month (last 6 months)
- Outcomes breakdown
- Average days to close
- Appeals rate
- Safeguarding-linked count
- Most complained-about service areas
- Top compliment themes
- Suggestions by decision status

### Screen 7 — Settings (`/settings`)
- Organisation details
- Staff/user list
- Service areas
- Categories (per feedback type)
- SLA settings (acknowledgement days, investigation days)
- Seed demo data button

---

## 8. Alerts & Triggers Logic (client-side computed)

All alerts are computed on-the-fly from localStorage data when the app loads and on a periodic 60-second refresh:

| Alert | Condition | Severity |
|---|---|---|
| Acknowledgement overdue | complaint.acknowledgementDue < today AND acknowledgementSent is null | Red |
| Acknowledgement due tomorrow | acknowledgementDue = tomorrow AND acknowledgementSent is null | Amber |
| Response overdue | responseDue < today AND responseSent is null | Red |
| Response due in 5 days | responseDue ≤ today+5 AND responseSent is null | Amber |
| No activity in 5 working days | last auditTrail entry > 5 working days ago, stage = Investigating | Amber |
| Safeguarding flagged, no task | flags.safeguarding = true AND no safeguarding task exists | Red |
| Manager complaint reassignment | flags.managerComplaint AND owner = registered manager | Red |
| Approved response waiting too long | stage = Response Drafted AND draft > 3 days old | Amber |
| Compliment not reviewed | compliment, stage = New, > 5 working days | Amber |
| Suggestion no decision | suggestion, stage = Under Review, > 10 working days | Amber |
| Accepted suggestion no owner | suggestion, decision = accept, implementationAction empty | Amber |

---

## 9. Forms Design (md-to-react-form Specification)

All forms follow the md-to-react-form visual design system:
- Collapsible left sidebar with section navigation
- Section headings with 44×44px icon tiles (indigo on white)
- Dropdowns (Select) for all Yes/No, categorical, and enum fields
- Textarea for narrative/open fields
- TextInput for short free-text and dates
- Conditional field visibility
- Previous/Next navigation
- Save Draft (no validation gate) with inline "Draft saved ✓" confirmation

**Intake Form Pages:**
1. Feedback Type & Basic Info
2. Complainant / Contact Details
3. Complaint / Compliment / Suggestion Details (conditional)
4. Risk & Compliance Flags (complaint only)
5. Review & Submit

---

## 10. Working Days Calculation

A utility function `addWorkingDays(date, n)` skips weekends (simple Mon–Fri model, no bank holiday list for test build). Used to auto-calculate:
- Acknowledgement due = received + 3 working days
- Response due = received + 28 working days

---

## 11. File Structure

```
src/
  components/
    layout/
      Sidebar.tsx
      TopBar.tsx (minimal — user instructed to ignore top nav design)
    ui/
      Card.tsx
      Badge.tsx
      Select.tsx
      TextInput.tsx
      Textarea.tsx
      Button.tsx
      Alert.tsx
      RAGIndicator.tsx
      Modal.tsx
    forms/
      IntakeForm.tsx         ← md-to-react-form style, multi-page
      OutcomeForm.tsx
      CommunicationForm.tsx
      TaskForm.tsx
    board/
      KanbanBoard.tsx
      FeedbackCard.tsx
      StageColumn.tsx
    detail/
      DetailTabs.tsx
      OverviewTab.tsx
      TimelineTab.tsx
      TasksTab.tsx
      CommunicationsTab.tsx
      OutcomeTab.tsx
      AuditTrailTab.tsx
    dashboard/
      MetricCard.tsx
      AlertBanner.tsx
      SimpleChart.tsx
  pages/
    DashboardPage.tsx
    BoardPage.tsx
    NewFeedbackPage.tsx
    FeedbackDetailPage.tsx
    RegisterPage.tsx
    ReportsPage.tsx
    SettingsPage.tsx
  context/
    FeedbackContext.tsx      ← global state, localStorage CRUD
  hooks/
    useFeedback.ts
    useAlerts.ts
    useWorkingDays.ts
  utils/
    localStorage.ts          ← read/write helpers
    workingDays.ts
    generateId.ts
    exportCSV.ts
    alertEngine.ts
  types/
    feedback.ts
    task.ts
    communication.ts
    settings.ts
  data/
    seedData.ts              ← demo feedback items
    categories.ts
    stages.ts
  App.tsx
  main.tsx
  index.css                  ← DM Sans import + minimal global reset
```

---

## 12. Build Phases

### Phase 1 — Scaffold & Core (Foundation)
- [ ] Initialise Vite + React + TypeScript project
- [ ] Install dependencies (react-router-dom, lucide-react)
- [ ] Set up DM Sans font + global CSS reset
- [ ] Implement localStorage utilities
- [ ] Define TypeScript types
- [ ] Implement FeedbackContext + useReducer
- [ ] Set up routing (App.tsx)
- [ ] Build UI primitives: Card, Badge, Button, Select, TextInput, Textarea, Alert, RAGIndicator
- [ ] Build Sidebar layout component

### Phase 2 — New Feedback Intake Form
- [ ] Build multi-page IntakeForm following md-to-react-form design system
- [ ] Conditional field rendering by feedback type
- [ ] Working days calculator utility
- [ ] Auto-generate Feedback ID, acknowledgement/response due dates
- [ ] Save to localStorage on submit
- [ ] Save Draft functionality

### Phase 3 — Board View
- [ ] KanbanBoard with stage columns
- [ ] FeedbackCard component with badges, RAG indicator, flag chips
- [ ] Stage advancement (button-click model)
- [ ] Filters: type, owner, severity, overdue, service area
- [ ] Quick-filter saved views (Overdue, Safeguarding, Awaiting Approval)

### Phase 4 — Feedback Detail Page
- [ ] Tabbed layout: Overview, Timeline, Tasks, Communications, Outcome, Audit Trail
- [ ] Overview tab: key fields + advance stage button
- [ ] Timeline/Audit trail: chronological activity log
- [ ] Tasks tab: add/complete/view tasks
- [ ] Communications tab: log sent comms
- [ ] Outcome tab: findings, outcome decision, remedy, learning

### Phase 5 — Dashboard
- [ ] Summary metric cards
- [ ] Alert banner (computed from alertEngine)
- [ ] Simple inline charts (complaints by category, feedback type split, outcome breakdown)
- [ ] Top themes panel

### Phase 6 — Register & Reports
- [ ] Filterable, searchable table view
- [ ] CSV export
- [ ] Reports page with trend data and key metrics

### Phase 7 — Settings & Seed Data
- [ ] Settings page (org details, SLAs, categories, service areas, staff)
- [ ] Seed demo data (5–10 feedback items in various stages)

### Phase 8 — Polish & Alerts
- [ ] Alert engine: compute all alerts on load
- [ ] Alert banner on dashboard + per-card indicators
- [ ] Closure validation (mandatory fields gate)
- [ ] Responsive layout adjustments

---

## 13. Key Constraints & Decisions

| Decision | Rationale |
|---|---|
| No database | Test build — localStorage is sufficient |
| No authentication | Test build — single-user, no login required |
| No email sending | Template content shown in UI only — copy/paste |
| Stage advancement via buttons | Simpler than drag-and-drop for test build |
| Alert engine is computed (not stored) | Avoids stale stored alerts; recomputed on each render/tick |
| Working days = Mon–Fri only | No bank holiday API needed for test |
| Top nav design ignored | Per user instruction |
| Forms use md-to-react-form design system | Per user instruction for UI design approach |
| CSV export instead of PDF | Simpler for test build |
| No multi-user / permissions | Single role for test build |

---

## 14. Compliance Coverage

| Requirement | How addressed |
|---|---|
| CQC Regulation 16 | Full complaint workflow, acknowledgement + response SLAs, outcome recording |
| CQC Regulation 20 (Duty of Candour) | `dutyOfCandour` flag on complaint record |
| Accessible Information Standard | `accessibilityNeeds` field, `preferredContact` field |
| Equality Act 2010 | Non-discriminatory process enforced by structured workflow |
| UK GDPR / Data Protection Act 2018 | Anonymous flag, learning anonymisation note, no data sent externally |
| Complaints about registered manager | `managerComplaint` flag triggers reassignment alert |
| Anonymous complaints | `anonymous` flag, handled same as named |
| Safeguarding linking | `safeguarding` flag, creates alert for urgent action |
| External escalation signposting | Dedicated External Escalation stage + external body recording |
| Learning from complaints | Learning points field, themes in reports, quality dashboard |

---

*Plan created: 2026-04-04*
