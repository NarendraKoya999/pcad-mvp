# Product Requirements Document (PRD)

> Proposed strategy alignment, 3 December 2026. The controlling changes are recorded in [alignment](../founder/alignment.md) and [product decisions](decisions.md). Existing F01–F09 requirements, SQL acceptance criteria and historical milestones remain intact. The parent vision is broader personal activity/behaviour intelligence (Nivoloom, provisional); no finance, personal-life or routines modules are in this release. No requirement here implies implementation or legal approval.

# Personal Career Activity Dashboard (PCAD)

**Version:** 1.0.2 — proposed alignment (owner review pending)

**Status:** F01–F09 implemented; M5 verification and external validation pending

**Product Type:** Personal Learning, Career Development & Activity Reflection Platform  
**Initial Target Market:** India  
**Long-Term Market:** Global  
**Platform:** Responsive Web Application (Mobile + Desktop)  
**Product Philosophy:** Human-First, Evidence-Based, AI-Assisted  
**Development Approach:** Modular monolith; validate the existing MVP before further investment

---

## 1. Executive Summary

Personal Career Activity Dashboard (PCAD) is a human-first personal development platform designed to help individuals organize their learning activities, understand their learning behaviour, and convert information consumption into measurable skill development.

Today, self-directed learners consume educational information through multiple sources, including:

- YouTube videos
- Technical blogs
- Online courses
- Google searches
- Official documentation
- AI conversations
- Books and articles
- Personal projects

However, consuming information does not necessarily lead to skill acquisition.

Learners may struggle to understand what they have learned, which resources were useful, whether they are progressing toward their goals, and why they repeatedly change learning priorities.

PCAD addresses these challenges through structured activity tracking, personal reflection, practice evidence, and recurring progress reviews.

Unlike AI-first career assistants, PCAD prioritizes the user's independent thinking and decision-making.

The MVP will validate whether a structured learning activity and reflection workflow can improve learning organization, follow-through, and practical skill development.

## 2. Problem Statement

### 2.1 Primary Problem

Self-directed learners often lack a structured method to connect their learning resources, daily activities, personal reflections, and practical learning outcomes.

As a result, they may consume significant amounts of information without a clear understanding of their actual skill progress.

### 2.2 Supporting Problems

**P1 — Fragmented Learning Information**

Learning resources are distributed across multiple platforms, making it difficult to organize and revisit them in relation to specific goals.

**P2 — Information Consumption Without Practice**

Learners may spend time watching tutorials or reading articles without translating that knowledge into practical exercises or projects.

**P3 — Limited Behaviour Awareness**

Learners may experience repeated goal switching, difficulty following plans, unclear priorities, or inconsistent learning routines without systematically examining the circumstances.

**P4 — Lack of Structured Reflection**

Many learning tools focus on content delivery or task completion rather than helping users independently examine what they understood and why they made particular decisions.

**P5 — Unclear Skill Progress**

Time spent learning and the number of completed tutorials do not necessarily demonstrate practical skill acquisition.

### 2.3 Important Assumption

These problems remain hypotheses during development. On 19 November 2026 the product owner chose to build the first usable MVP before seeking participant feedback. See the [Milestone 0 decision](discovery.md).

The product must not assume that behavioural factors are the primary cause of an individual's skill gaps.

## 3. Product Vision

To help individuals understand how they learn, develop practical skills, and make better career-related decisions through structured activities, self-reflection, and evidence-based improvement.

### Product Mission

Transform fragmented learning activities into organized, measurable, and personally meaningful progress.

### Core Value Proposition

**Capture what you learn. Reflect on how you learn. Practice what you understand. Improve through evidence.**

## 4. Target Users

### 4.1 Primary User Segment

Self-directed technology learners aged approximately 18–28 in India.

Typical characteristics:

- Final-year college students
- Recent graduates
- Entry-level job seekers
- Self-taught developers
- Learners preparing for technical careers

These users commonly learn through online resources and manage their own learning schedules.

### 4.2 Secondary Users — Future

- Working professionals learning new technologies
- Career switchers
- Freelancers
- Students in non-technical disciplines
- Individuals pursuing personal development goals

### 4.3 Initial User Persona

**Persona:** Aspiring Software Developer

**Age:** 23

**Goal:** Learn SQL and build a portfolio project.

**Current Behaviour:**

- Watches YouTube tutorials
- Saves technical articles
- Searches for alternative learning resources
- Occasionally practices SQL queries
- Switches between learning topics
- Has difficulty evaluating practical progress

**Primary Need:**

A structured system that helps connect learning activities to practical outcomes and supports reflection on learning decisions.

## 5. Product Principles

### Principle 1 — Human Thinking First

Users should record their own understanding, observations, and conclusions before receiving optional AI-generated suggestions.

### Principle 2 — Evidence Over Assumptions

Behavioural insights must be grounded in recorded activities and user-confirmed observations.

### Principle 3 — Practice Over Consumption

The platform should distinguish learning content consumption from practical skill application.

### Principle 4 — Reflection Without Judgement

The system must not label users as lazy, undisciplined, overthinkers, or psychologically deficient.

### Principle 5 — User Ownership

Users retain control over their goals, reflections, activity records, and decisions.

### Principle 6 — Minimal Friction

Daily activity logging should be fast, understandable, and optional fields should not block completion.

### Principle 7 — Modular Expansion

The architecture should support future personal habits, career planning, and other personal activity modules without forcing all domains into the MVP.

---

## 6. MVP Scope

### 6.1 Included Features

| ID | Feature | Priority |
|---|---|---|
| F01 | User authentication | P0 |
| F02 | User profile and onboarding | P0 |
| F03 | Learning goal management | P0 |
| F04 | Learning activity logging | P0 |
| F05 | Learning resource management | P0 |
| F06 | Human-first reflection questionnaire | P0 |
| F07 | Practice and outcome tracking | P0 |
| F08 | Personal dashboard | P0 |
| F09 | Weekly review | P0 |
| F10 | Basic rule-based pattern insights | P1 — evidence-gated |
| F11 | 21-day behaviour experiment | P1 — manual validation before automation |
| F12 | Data export and account deletion | P0 operational gate; self-service P1 unless required earlier |
| F13 | Optional AI-generated summaries | P2 |

P0 = Required for first usable MVP.  
P1 = Add only when evidence or a release requirement justifies it. The first free usability pilot does not require automated F10/F11. The operational F12 notice, verified export/deletion route, and retention handling are mandatory before external recruitment/invitations; if manual fulfillment is infeasible, implement the necessary controls before inviting users.  
P2 = Optional enhancement after validation.

### 6.2 Excluded From MVP

- Automatic YouTube watch-history tracking
- Browser extension
- Automatic Google search-history collection
- Financial account integrations
- Advanced psychological profiling
- AI personality scoring
- AI-generated diagnoses
- Resume building
- Job matching
- Social networking
- Public leaderboards
- Gamification marketplaces
- Mobile-native applications
- Institutional analytics dashboards
- Payment subscriptions

---

## 7. Functional Requirements

## F01 — Authentication

### Description

Users must be able to securely create and access their personal accounts.

### Requirements

- Email and password registration
- Login and logout
- Password reset
- Secure session management
- Protected user-specific data
- Email verification where supported

### Acceptance Criteria

- A new user can register and log in.
- A user cannot access another user's data.
- A returning user can access previously saved information.
- A user can securely reset their password.

## F02 — Onboarding

### Description

Collect minimal information needed to personalize the initial experience.

### Fields

- Display name
- Current learning objective
- Skill category
- Optional target completion date

### User Flow

1. User creates an account.
2. User enters a display name.
3. User selects or enters a skill.
4. User creates their first learning goal.
5. User enters the dashboard.

### Acceptance Criteria

- Onboarding can be completed in approximately two minutes.
- Optional information can be skipped.
- The first goal is visible immediately after onboarding.

## F03 — Learning Goal Management

### Description

Users can define, track, update, and complete learning goals.

### Goal Fields

| Field | Type | Required |
|---|---|---|
| Goal ID | UUID | Yes |
| Title | Text | Yes |
| Description | Text | No |
| Skill Category | Text | Yes |
| Target Outcome | Text | Yes |
| Start Date | Date | Yes |
| Target Date | Date | No |
| Status | Enum | Yes |
| Created At | Timestamp | Yes |

### Goal Status Values

- Active
- Paused
- Completed
- Archived

### Example

**Goal:** Learn SQL

**Target Outcome:** Independently build a small SQL project using joins, aggregations, and filtering.

### Acceptance Criteria

- Users can create, edit, pause, complete, and archive goals.
- Users can associate activities and practice outputs with a goal.
- Goal completion is manually confirmed by the user.
- The system does not automatically declare a skill mastered based on time spent.

## F04 — Learning Activity Logging

### Description

Users can manually record learning activities from different information sources.

### Supported Activity Types

- Watching
- Reading
- Listening
- Researching
- Practicing
- Building
- Revising
- Other

### Activity Fields

| Field | Type | Required |
|---|---|---|
| Activity ID | UUID | Yes |
| Goal ID | UUID | Yes |
| Activity Type | Enum | Yes |
| Title | Text | Yes |
| Resource ID | UUID | No |
| Activity Date | Date | Yes |
| Duration Minutes | Integer | No |
| Notes | Text | No |
| Created At | Timestamp | Yes |

### Acceptance Criteria

- Users can create an activity without providing a resource URL.
- Activities can be edited or deleted.
- Activities appear in chronological order.
- Activities are associated with the correct learning goal.
- The dashboard distinguishes consumption activities from practical activities.

### UX Requirement

A basic activity should be loggable in approximately 30–60 seconds during usability testing.

## F05 — Learning Resource Management

### Description

Allow users to save learning sources and connect them with activities and goals.

### Resource Types

- YouTube
- Blog
- Documentation
- Online course
- Book
- AI conversation
- Other

### Resource Fields

- Resource ID
- User ID
- Title
- URL (optional)
- Resource Type
- Notes
- Created At

### Requirements

- A resource can be linked to multiple activities.
- Users can manually enter a title and source type.
- A resource does not automatically count as learned or completed.
- Users can edit or remove saved resources.

### Acceptance Criteria

- Users can save a resource without creating an activity.
- Users can link an existing resource to a new activity.
- Users can filter resources by type or goal.

## F06 — Human-First Reflection Engine

### Description

Users answer structured questions about their learning experience.

The MVP uses predefined questions and deterministic branching logic.

AI-generated follow-up questions are excluded from the initial release.

### Core Reflection Questions

**Q1. What was your intention for this activity?**

Options:

- Progress toward a career goal
- Explore a new topic
- Solve a specific problem
- Follow an interesting trend
- Other

**Q2. What did you understand or accomplish?**

Input: Free text.

**Q3. What made this activity difficult?**

Options:

- Unclear next step
- Difficulty understanding content
- Distractions
- Insufficient time or energy
- Too many resource choices
- No major difficulty
- Other

**Q4. What practical action did you complete?**

Options:

- No practical activity
- Small exercise
- Completed task
- Working project output
- Other

**Q5. What would you do differently next time?**

Input: Optional free text.

### Conditional Question Examples

If Q3 = Too many resource choices:

Ask:

"What information were you still looking for before starting practice?"

If Q3 = Unclear next step:

Ask:

"What was the next action you considered taking?"

If Q4 = No practical activity:

Ask:

"Was practice unnecessary for this session, or was something preventing you from starting?"

### Requirements

- Questions must use neutral language.
- Questions should focus on observable events and user interpretation.
- Users can skip optional questions.
- Reflections must remain editable.
- Follow-up questions must be based on explicit rules.
- The system must not diagnose psychological conditions.

### Acceptance Criteria

- Users can complete a reflection after an activity.
- Follow-up questions change correctly based on selected answers.
- User responses are saved and linked to the relevant activity.
- Users can review their previous reflections.

## F07 — Practice and Outcome Tracking

### Description

Record evidence of practical skill application.

### Supported Evidence Types

- Coding exercise
- Project
- Assignment
- Written explanation
- Quiz result
- Demonstration
- Other

### Evidence Fields

- Evidence ID
- Goal ID
- Related Activity ID (optional)
- Evidence Type
- Title
- Description
- External Link (optional)
- Completion Date
- User Confidence Rating (optional)

### Requirements

- Users can link practice evidence to a goal.
- Users can describe what they completed.
- Users can provide an optional GitHub or project link.
- Confidence is self-reported and must not be presented as verified skill mastery.

### Acceptance Criteria

- Practice evidence appears in the relevant goal.
- Users can distinguish saved resources from completed outputs.
- Users can edit or delete evidence.
- The dashboard displays the number of completed outputs.

## F08 — Personal Learning Dashboard

### Description

Provide an overview of learning activity, practical work, and goal progress.

### Dashboard Components

**A. Active Goals**

Display active learning goals and target outcomes.

**B. Weekly Activity Summary**

Display:

- Number of learning sessions
- Total recorded learning time
- Number of practice sessions
- Number of completed outputs

**C. Activity Distribution**

Display counts or duration by activity type.

**D. Recent Activity Timeline**

Show recent activities and associated goals.

**E. Reflection Summary**

Display the number of completed reflections and access to recent observations.

**F. Next Planned Action**

Allow the user to manually specify the next learning action.

### Important Constraints

- Do not calculate a psychological discipline score.
- Do not infer mastery from activity duration.
- Do not penalize users for missing days.
- Do not display unsupported causal conclusions.

### Acceptance Criteria

- Dashboard values match underlying records.
- Users can filter activity history by goal.
- Empty states explain how to add the first activity.
- Dashboard works on mobile and desktop.

## F09 — Weekly Review

### Description

Help users reflect on their learning progress over a seven-day period.

### Review Components

**Part 1 — Activity Summary**

- Planned versus completed activities, if a plan exists
- Learning sessions
- Practice sessions
- Completed outputs

**Part 2 — Personal Reflection**

Questions:

1. What did I learn this week?
2. What did I apply practically?
3. What repeatedly interrupted my progress?
4. What worked well?
5. What is one improvement I want to test next week?

**Part 3 — Next Action**

The user selects one specific action to attempt during the next week.

### Requirements

- Weekly review can be completed manually.
- Automatically calculated activity statistics are displayed separately from user-written reflections.
- Reviews remain accessible historically.
- The system clearly indicates when insufficient data exists.

### Acceptance Criteria

- Users can create and save a weekly review.
- Previously recorded activities are summarized accurately.
- Users can view prior reviews.
- Users can define their next action.

## F10 — Rule-Based Pattern Insights

### Description

Identify simple, explainable patterns from recorded activity data.

### Example Rules

**Rule 1 — Consumption Without Practice**

Condition:

At least three consumption activities and zero practice activities within a selected seven-day period.

Possible message:

"You recorded several content-consumption sessions this week but no practice sessions. Was this intentional, or would you like to plan a practical exercise?"

**Rule 2 — Frequent Goal Switching**

Condition:

Activities were recorded across three or more distinct goals during a seven-day period.

Possible message:

"You worked on several goals this week. Did this match your plan?"

**Rule 3 — Repeated Reported Blocker**

Condition:

The same blocker was selected in at least three reflections during a 14-day period.

Possible message:

"You selected 'unclear next step' several times recently. Would you like to review the situations where this occurred?"

### Requirements

- Every insight must have an explainable trigger.
- Insights must not be treated as diagnoses.
- Users can dismiss an insight.
- Users can mark an insight as inaccurate.
- Rules must not infer intent from missing data.

## F11 — 21-Day Behaviour Experiment

### Description

Allow users to test a small behavioural change over a defined 21-day period.

The 21-day period is an experiment window, not a guarantee of habit formation.

### Example Experiment

**Title:** Practice SQL after each tutorial.

**Target Behaviour:** Complete one SQL exercise after a learning session.

**Duration:** 21 days.

**Success Criteria:** User-defined, such as completing practice after at least 10 relevant learning sessions.

### Features

- Experiment creation
- Start and end dates
- Daily or event-based check-ins
- Optional notes
- Experiment progress
- Final reflection

### Acceptance Criteria

- Users can create and stop experiments.
- Missing days are not automatically treated as personal failures.
- Users can record reasons for missed activities.
- The final review distinguishes observations from conclusions.

## F12 — Privacy and Data Management

### Description

Users must understand and control the personal data they provide.

### Requirements

- Private user data by default
- User-specific authorization
- Secure data transmission
- Ability to export personal data
- Ability to request or initiate account deletion
- Clear privacy notice
- No public sharing of private reflections by default
- No third-party AI processing without clear disclosure and appropriate consent
- Avoid collecting unnecessary sensitive personal information

### Acceptance Criteria

- Users cannot access another user's private records.
- Export includes goals, activities, resources, reflections, evidence, and reviews.
- Account deletion removes or appropriately handles personal data according to the published retention policy.
- Privacy-sensitive actions require appropriate confirmation.

## F13 — Optional AI Assistance (Post-MVP)

### Description

AI may assist with summarizing user-provided information and suggesting alternative interpretations.

### Allowed AI Functions

- Summarize weekly activity records
- Organize user-written reflections
- Suggest possible follow-up questions
- Suggest optional learning experiments
- Highlight inconsistencies between stated goals and recorded activities

### Prohibited AI Behaviour

- Psychological diagnosis
- Unsupported personality labels
- Fabricated learning outcomes
- Automatic claims of skill mastery
- Making career decisions on behalf of the user
- Presenting uncertain interpretations as established facts

### AI Design Rule

**User Reflection → Evidence Summary → Optional AI Perspective → User Decision**

AI must never overwrite the original user reflection.

---

## 8. Core User Journey

### Journey: Learning SQL

**Step 1 — Registration**

User creates an account.

**Step 2 — Goal Creation**

User creates:

"Learn SQL and complete a portfolio project."

**Step 3 — Resource Collection**

User saves a YouTube tutorial and an SQL documentation page.

**Step 4 — Activity Logging**

User records watching a 30-minute tutorial.

**Step 5 — Reflection**

User records:

"I understood SELECT and WHERE, but I am confused about JOIN operations."

**Step 6 — Practice**

User completes a small SQL query exercise.

**Step 7 — Evidence**

User adds a GitHub link or description of the completed query.

**Step 8 — Weekly Review**

Dashboard displays recorded learning and practice activities.

**Step 9 — Improvement**

User decides to practice JOIN operations before watching another tutorial.

**Expected Result**

The user can understand what was learned, what was practiced, what remains unclear, and what action to take next.

---

## 9. Information Architecture

### Primary Navigation

1. Dashboard
2. My Goals
3. Activities
4. Resources
5. Reflections
6. Weekly Review
7. Settings

### Navigation Behaviour

**Dashboard:** Overall progress and recent activity.

**My Goals:** Create, edit, and manage learning goals.

**Activities:** Record and review learning sessions.

**Resources:** Organize saved learning materials.

**Reflections:** Review self-reported observations.

**Weekly Review:** Examine progress and plan improvements.

**Settings:** Profile, privacy, data export, and account management.

### Mobile Navigation

Prioritize:

- Dashboard
- Goals
- Add Activity
- Review

Less frequently used screens may be accessible through a secondary menu.

---

## 10. Proposed Technical Architecture

### Recommended MVP Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js with TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Backend | Next.js server-side application layer |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Database Hosting | Supabase |
| Form Validation | Zod |
| Charts | Recharts |
| Deployment | Vercel |
| Source Control | GitHub |
| Optional AI | OpenAI API, after validation |

### Architecture Approach

Use a modular monolith for the MVP.

Avoid microservices, message queues, complex event systems, and unnecessary infrastructure.

### Application Modules

- Authentication Module
- Goal Management Module
- Activity Management Module
- Resource Management Module
- Reflection Module
- Evidence Module
- Review Module
- Insights Module

### Architectural Principles

- Server-side authorization
- Database row-level security where appropriate
- Clear domain boundaries
- Type-safe data validation
- Database migrations
- Centralized error handling
- Minimal third-party dependencies

---

## 11. Proposed Database Schema

### users / profiles

- id: UUID (linked to authentication identity)
- display_name: TEXT
- created_at: TIMESTAMP
- updated_at: TIMESTAMP

### goals

- id: UUID
- user_id: UUID
- title: TEXT
- description: TEXT
- skill_category: TEXT
- target_outcome: TEXT
- status: ENUM
- start_date: DATE
- target_date: DATE
- created_at: TIMESTAMP
- updated_at: TIMESTAMP

### resources

- id: UUID
- user_id: UUID
- title: TEXT
- url: TEXT
- resource_type: ENUM
- notes: TEXT
- created_at: TIMESTAMP

### activities

- id: UUID
- user_id: UUID
- goal_id: UUID
- resource_id: UUID (nullable)
- title: TEXT
- activity_type: ENUM
- activity_date: DATE
- duration_minutes: INTEGER (nullable)
- notes: TEXT
- created_at: TIMESTAMP
- updated_at: TIMESTAMP

### reflections

- id: UUID
- user_id: UUID
- activity_id: UUID
- intention: TEXT
- understanding: TEXT
- blocker: TEXT
- practice_result: TEXT
- next_improvement: TEXT
- additional_answers: JSONB
- created_at: TIMESTAMP
- updated_at: TIMESTAMP

### practice_evidence

- id: UUID
- user_id: UUID
- goal_id: UUID
- activity_id: UUID (nullable)
- evidence_type: ENUM
- title: TEXT
- description: TEXT
- external_url: TEXT
- confidence_rating: INTEGER (nullable)
- completed_at: TIMESTAMP
- created_at: TIMESTAMP

### weekly_reviews

- id: UUID
- user_id: UUID
- week_start_date: DATE
- week_end_date: DATE
- learned_summary: TEXT
- practice_summary: TEXT
- challenges: TEXT
- what_worked: TEXT
- next_action: TEXT
- created_at: TIMESTAMP
- updated_at: TIMESTAMP

### behaviour_experiments

- id: UUID
- user_id: UUID
- goal_id: UUID (nullable)
- title: TEXT
- target_behaviour: TEXT
- success_criteria: TEXT
- start_date: DATE
- end_date: DATE
- status: ENUM
- final_reflection: TEXT
- created_at: TIMESTAMP

### experiment_checkins

- id: UUID
- experiment_id: UUID
- user_id: UUID
- checkin_date: DATE
- completed: BOOLEAN
- notes: TEXT
- created_at: TIMESTAMP

### insights

- id: UUID
- user_id: UUID
- rule_id: TEXT
- goal_id: UUID (nullable)
- period_start: DATE
- period_end: DATE
- evidence_snapshot: JSONB
- message: TEXT
- feedback_status: ENUM
- created_at: TIMESTAMP

### Data Integrity Requirements

- Enforce foreign-key relationships.
- Add indexes for user_id, goal_id, and date-based queries.
- Ensure a linked goal, resource, activity, or reflection belongs to the authenticated user.
- Apply ownership validation to all CRUD operations.
- Store timestamps consistently in UTC.
- Use the user's configured timezone for calendar grouping.
- Avoid storing passwords in application tables.

---

## 12. Dashboard Metrics

### Activity Metrics

**Total Learning Sessions**

Count of recorded learning activities during the selected period.

**Total Learning Time**

Sum of available activity durations.

**Practice Sessions**

Count of activities classified as practical work.

**Completed Outputs**

Count of recorded practice evidence items.

**Reflection Completion**

Number of activities with a completed reflection.

### Goal Metrics

**Active Goals**

Count of goals with Active status.

**Completed Goals**

Count of user-confirmed completed goals.

**Goal Activity Distribution**

Activity counts grouped by learning goal.

### Experimental Metrics

**Practice Conversion Rate**

Number of consumption sessions followed by linked practice activity within a defined period, divided by eligible consumption sessions.

For the MVP, only calculate this metric if the relevant relationships are explicitly recorded. Otherwise, display consumption and practice counts separately.

### Data Quality Rules

- Do not treat missing activity logs as zero learning.
- Do not treat time spent as skill mastery.
- Do not use an arbitrary productivity or discipline score.
- Clearly distinguish self-reported metrics from independently verified outcomes.

---

## 13. Non-Functional Requirements

### Performance

- Aim for primary dashboard rendering within approximately three seconds on a typical mobile connection.
- Use pagination or incremental loading for large activity histories.
- Optimize database queries for user-specific data.

### Accessibility

- Responsive layouts
- Keyboard navigation
- Accessible form labels
- Sufficient colour contrast
- Visible validation errors
- Do not rely on colour alone to communicate meaning

### Security

- HTTPS
- Secure authentication
- Server-side authorization
- Input validation
- Database access controls
- Dependency updates
- Rate limiting for sensitive endpoints

### Reliability

- User-friendly error states
- Loading states
- Save confirmation
- Protection against accidental duplicate submissions
- Recoverable form errors

### Privacy

- Data minimization
- Private reflections
- Clear data deletion process
- No behavioural profiling for advertising
- No hidden third-party data sharing

---

## 14. Success Metrics and Validation

### Primary MVP Objective

Determine whether self-directed learners find sufficient value in structured activity logging, practical evidence tracking, and reflection to use the product repeatedly.

### Pilot Audience

Start with 5–8 target users.

Expand only after resolving major usability issues.

### Suggested Pilot Duration

14 days of actual usage, with baseline interviews beforehand and exit interviews afterward.

### Activation Metric

Percentage of invited users who:

1. Create an account.
2. Create a learning goal.
3. Log at least three activities.
4. Complete at least one reflection.

### Engagement Metrics

- Weekly active pilot users
- Activities per active user
- Reflection completion
- Weekly review completion
- Practice evidence creation

### Outcome Metrics

- Number of practical outputs completed
- User-reported clarity about next learning actions
- Changes in observed practice behaviour
- Performance on a comparable, predefined skill task where feasible

### Qualitative Validation

Ask users:

- What was most useful?
- What was unnecessary?
- What did you stop using?
- What did the product help you notice?
- Did any insight lead to a different action?
- Would you continue using the product without reminders?
- What existing tool would you replace with this?

### Validation Decision

**Continue:** Users repeatedly use the core workflow and report or demonstrate meaningful value.

**Revise:** Users experience the problem but the proposed workflow is too complicated or does not address the most important need.

**Reconsider:** Users do not experience the problem frequently enough or show little willingness to use the workflow.

Do not claim that the product improves employability or learning outcomes until appropriate evidence supports that claim.

---

## 15. Development Milestones

### Milestone 0 — MVP build preparation

- Document the initial target learner and untested problem hypotheses.
- Trace the SQL learning journey to F01–F09 and the acceptance criteria in §19.
- Historical M0 decision (19 November 2026): build first. Preserve that record; proposed alignment now prioritizes research using the existing MVP before further feature investment.

### Milestone 1 — Project Foundation

- Repository setup
- Database setup
- Authentication
- Application layout
- Navigation
- Environment configuration

### Milestone 2 — Core Learning Workflow

- Goal CRUD
- Resource CRUD
- Activity CRUD
- Goal-linked activity history

### Milestone 3 — Reflection and Evidence

- Reflection forms
- Conditional questions
- Practice evidence
- Reflection history

### Milestone 4 — Dashboard and Review

- Dashboard metrics
- Activity visualization
- Weekly review
- Next-action planning

### Milestone 5 — Quality and Pilot

- Functional testing
- Authorization testing
- Mobile responsiveness
- Data integrity checks
- Error handling
- Pilot onboarding

### Milestone 6 — Post-Pilot Improvements

- Rule-based insights
- Behaviour experiments
- Data export
- Optional AI features remain F13/P2 and require a separate post-validation owner decision; they are not committed M6 work.

---

## 16. Testing Requirements

### Functional Tests

- Registration and login
- Goal creation and updates
- Activity creation and deletion
- Resource linking
- Reflection branching
- Practice evidence linking
- Weekly review creation
- Dashboard calculations

### Security Tests

- Cross-user data access prevention
- Unauthorized record modification
- Input validation
- Protected routes
- Account deletion safeguards

### Usability Tests

- First-time onboarding
- Creating the first goal
- Logging an activity
- Completing a reflection
- Finding previous records
- Understanding dashboard metrics

### Edge Cases

- User with no goals
- Goal with no activities
- Activity without a resource
- Activity without duration
- Activity without reflection
- Multiple goals
- Deleted linked resources
- Missing activity dates
- Timezone changes
- Insufficient data for insights

---

## 17. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Users abandon manual logging | Minimize required fields and test entry time |
| Too many features | Strict P0/P1/P2 prioritization |
| Incorrect behavioural conclusions | Explainable rules and user confirmation |
| AI replaces independent thinking | Human-first reflection workflow |
| Activity time mistaken for learning | Separate practice evidence and outcomes |
| Low retention | Test whether weekly review provides real value |
| Privacy concerns | Private-by-default records and data controls |
| Weak differentiation | Competitor workflow testing and user interviews |
| Scope expansion | Exclude finance and advanced career features from MVP |

---

## 18. Future Product Roadmap

### Version 1.1 — Behaviour Experiments

- Rule-based insights
- 21-day experiments
- Experiment check-ins
- Reflection comparisons

### Version 1.2 — Optional AI Assistance

- User-controlled summaries
- Suggested reflection questions
- Explainable pattern exploration
- AI usage controls

### Version 2.0 — Career Development

- Career goals
- Skill evidence portfolios
- Career project milestones
- Mentor review workflows

### Version 3.0 — Personal Growth Platform

- Personal habit management
- General activity tracking
- Cross-domain goal relationships
- Separate personal finance module, subject to privacy and security requirements

These versions are directional and should not be treated as committed delivery dates.

---

## 19. Definition of Done — First Usable MVP

The MVP is considered ready for its first pilot when:

1. A user can securely register and log in.
2. A user can create and manage a learning goal.
3. A user can save learning resources.
4. A user can log learning activities.
5. A user can complete a human-first reflection.
6. A user can record practice evidence.
7. The dashboard accurately displays activity and practice information.
8. A user can complete a weekly review.
9. User data is isolated and access-controlled.
10. Core workflows function on mobile and desktop.
11. Critical functional and security tests pass.
12. At least one complete end-to-end learning journey has been manually tested.

## 20. Final Product Statement

Personal Career Activity Dashboard is not intended to be another generic productivity tracker, habit application, or AI career chatbot.

It is a human-first learning and career development system that helps users connect their information sources, activities, reflections, and practical outcomes.

The product's core philosophy is:

**Observe → Understand → Practice → Reflect → Improve**

The MVP should demonstrate this loop with minimal complexity before expanding into advanced behavioural analytics, AI assistance, or additional personal development modules.

**End of PRD — Version 1.0.2 (proposed)**

## 21. Proposed validation and commercial boundaries

Before any external pilot, satisfy §19 plus the [release gates](../operations/release.md): privacy notice and verified rights handling, hosted signup/recovery/session and two-account isolation, backup restore, manual SQL journey, and owner approval. Experiment A is free, 5–8 adult learners, 14 days, preceded by discovery (15–20 interviews). Measure activation as defined in §14, use and observed friction; do not infer demand from free usage. Experiment B is conditional on A and is specified in [pilot.md](pilot.md): separate 20 qualified identical offers at ₹149 once; 20 enrolled adult SQL learners with independently recruited sponsored seats if needed; 7-day baseline and 21-day manual intervention; no AI required. Review actual payments after refunds and separately measure comparable practical tasks. The earlier Python example and December calendar are historical planning proposals, not commitments. No subscription, job guarantee, mastery claim, or 21-day habit guarantee. User chooses actions; no diagnosis, unconsented cross-domain processing, or coercive streaks. Do not add new generic abstractions until necessary. See the [founder business plan](../founder/business-plan.md) for unvalidated pricing/economics and the [evidence register](../founder/evidence-register.md).
