# Incoming Workflow Plan

## Context
- Receiving captures all physical submissions, encodes intake, and routes to the correct department.
- Departments manage their own schemas (columns) and lifecycle but must not see other departments’ data.
- Receiving has global visibility but edits only intake fields; departments edit their own fields.

## Goals
- Single intake flow with required fields and department selection.
- Department-scoped dashboards with department-specific columns and CRUD.
- Global Receiving dashboard with filters (department, status, date) and read-only department fields.
- Notifications when a request is routed to a department.

## Non-Goals (for now)
- External user portal or uploads.
- Advanced SLAs or escalations.
- Analytics beyond counts/status by department.

## Roles
- Receiving: create, view all, edit intake fields only.
- Department Admins: view only their department, edit their fields, update status.
- Super Admin (if present): can view all and override.

## Departments (initial)
Receiving; Social Service; Barangay Affairs; Financial Assistance; Use of Facilities; Use of Vehicle/Ambulance; Appointment/Meeting; Other Request.

## Workflow Summary
1) Receiving encodes intake fields and selects target department.
2) Record is created with status Pending and routed.
3) Department is notified; department views only its scope.
4) Department updates its specific fields and status (Received → In Progress → Completed).
5) Receiving can monitor status but cannot edit department fields.

## Phase Plan
- Phase 1: Data model and Convex functions (schema, create, list, update intake, update department fields, status update, filters).
- Phase 2: Receiving UI (table + filters + add modal wired to Convex, department selector, status chips).
- Phase 3: Department UIs (scoped views per department, per-schema columns, edit forms).
- Phase 4: Notifications + polishing (badges/toasts, loading/empty states, access guards).
- Phase 5: QA (auth flows, RBAC, filters, pagination, status transitions).

## Key Decisions to Confirm
- Final department list and display names.
- Status enum values and allowed transitions.
- Notification mechanism (Convex action + subscription vs. poll).
- RBAC mapping (role → department scope) and how to store department ownership for a user.
