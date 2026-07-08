# Attorney Selection in Create-Documents — Design

**Date:** 2026-07-07
**Status:** Approved for planning

## Goal

Add an optional attorney picker to the create-documents page (`Index` → `SearchForm`).
The user searches an attorney by registration number **or** name via an API, picks one
match from the results, and the selection persists in `localStorage`. The persisted
attorney is pre-selected on subsequent visits/reloads until the user explicitly clears it.

## Scope & Constraints

- **Optional field.** Attorney selection does NOT gate the existing Submit button and does
  NOT change the document-generation request (the POST body to `GENERATE_DOC_URL` is
  unchanged). Selection is stored and displayed only, for now. Wiring into the payload is
  explicitly deferred.
- **API not built yet.** Build against a local mock now; the real endpoint is swapped in
  later by config, without touching the component.
- **No global state.** `localStorage` is the single source of truth for the selection;
  no context/provider changes.

## Data Model

`src/types/attorney.ts`

```ts
export interface Attorney {
  regNumber: string;   // registration number
  name: string;        // full name
  email?: string;
  phone?: string;
  address?: string;    // single pre-formatted string
}
```

## Components & Files

### 1. Mock API config — `src/config/attorneyApi.ts`
- `ATTORNEY_SEARCH_URL` — placeholder endpoint constant (documented as TODO to point at
  the real service).
- `USE_MOCK_ATTORNEY_API = true` — flag. When flipped to `false`, the search layer calls
  the real endpoint instead of the mock.

### 2. Search layer — `src/lib/attorneySearch.ts`
- `searchAttorneys(query: string): Promise<Attorney[]>`
- When `USE_MOCK_ATTORNEY_API` is true: filter an in-file mock dataset (~6 attorneys),
  case-insensitive substring match against `regNumber` OR `name`. Returns `[]` for empty
  query. Simulate latency with a small `setTimeout` (~200ms) so debounce/loading UX is real.
- When false: `fetch(`${ATTORNEY_SEARCH_URL}?query=...`)`, parse JSON array of `Attorney`.
- Errors surface as a rejected promise; the component shows a non-blocking inline message.

### 3. Persistence — `src/lib/attorneyStorage.ts`
- Key: `selectedAttorney`.
- `loadAttorney(): Attorney | null` — guarded `JSON.parse`; returns `null` on missing/invalid.
- `saveAttorney(a: Attorney): void`
- `clearAttorney(): void`

### 4. Picker component — `src/components/AttorneySelect.tsx`
- Self-contained; own local state; no props required.
- On mount: `loadAttorney()` → sets initial selection (pre-selection behavior).
- **Unselected state:** a combobox (shadcn `Popover` + `Command`). User types reg#/name;
  input is debounced (~300ms) → `searchAttorneys(query)` → dropdown lists matches
  (`name` — `regNumber`). Loading and empty ("No attorney found") states shown in the dropdown.
- **Selecting** a match: calls `saveAttorney(...)` and collapses to the selected state.
- **Selected state:** a summary card showing `name` + `regNumber` prominently, with
  `email` / `phone` / `address` on subtle sub-lines when present. A **Clear** (X) control
  calls `clearAttorney()` and returns to the unselected combobox.
- Reuses existing shadcn primitives already in the repo (`command.tsx`, `popover.tsx`,
  `button.tsx`, `input.tsx`).

### 5. Wire-in — `src/components/SearchForm.tsx`
- Add a labeled section **"Attorney (optional)"** rendering `<AttorneySelect />`, placed
  **after the PCT Number input, before the Document Type section**.
- No changes to `handleSearch`, `isSearchDisabled`, or the generate payload.

## Data Flow

```
mount ──> loadAttorney() ──> selected? ──yes──> render summary card
                                        └─no──> render combobox
type ──debounce 300ms──> searchAttorneys(q) ──> dropdown matches
pick ──> saveAttorney() + setState ──> summary card
clear ──> clearAttorney() + setState ──> combobox
```

## Error Handling

- `searchAttorneys` rejection: dropdown shows a small "Search failed, try again" line;
  never blocks the rest of the form.
- Corrupt `localStorage` value: `loadAttorney` returns `null` (treated as no selection).
- Empty query: no request; dropdown shows a hint to type reg#/name.

## Testing

- `attorneySearch` mock: matches by regNumber substring; matches by name substring;
  case-insensitive; empty query → `[]`.
- `attorneyStorage`: save→load round-trip; `clear` removes; invalid JSON → `null`.
- `AttorneySelect`: pre-selection from storage on mount; select persists + shows summary;
  clear wipes storage + returns to combobox; debounced search invoked with typed query.

## Out of Scope (YAGNI)

- No global/context state for the attorney.
- No change to the document-generation payload.
- No firm/organization field.
- No multi-attorney selection.
- No real API endpoint (mock only; flag-swappable later).
