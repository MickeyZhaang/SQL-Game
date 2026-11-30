# SQL Game component and theme refactor audit

November 30, 2026 · Working tree compared with `a13e06f` (`consolidate visuals`), including the new theme and barrel files.

**Assessment: the refactor improves value reuse, but does not yet deliver the intended component-owned design system.** Most changes replace literals with shared constants. Components still assemble their visual rules independently, and some styling changes are mixed into the migration.

No implementation changes were made during the audit. Findings describe the working tree at review time, not subsequent changes.

## Findings

| Priority | Finding and evidence                                                                                                                                                                                                                                                                                                              | Recommended correction                                                                                                                                                                                                               |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| High     | **Component themes are incomplete.** [theme.ts](src/components/ui/theme.ts) defines component configuration only for buttons. Modal dimensions, backdrop, and shadow remain in [Modal.tsx](src/components/ui/Modal.tsx); progress dimensions remain in [ProgressBar.tsx](src/components/ui/ProgressBar.tsx).                      | Add dedicated component tokens for reusable visual contracts: button, modal, status token, progress bar, editor, and typography. Keep positioning and feature composition inside their owning components.                            |
| High     | **Shared editor typography has two sources.** [SqlEditor.tsx](src/components/ui/SqlEditor.tsx) uses `theme.fontSize.editor`; the solution display still hardcodes `0.93rem/1.65` and a different font stack in [QueryWorkspace.tsx](src/components/query/QueryWorkspace.tsx).                                                     | Make both consume one editor typography definition. Otherwise changing editor sizing leaves the revealed solution behind.                                                                                                            |
| Medium   | **Button ownership is split between theme, primitive, and feature.** [Button.tsx](src/components/ui/Button.tsx) owns hover, disabled opacity, and primary weight; [QueryToolbar.tsx](src/components/query/QueryToolbar.tsx) adds button weight and tracking. Primary also inherits padding from the secondary theme.              | Define shared button foundations plus primary/secondary appearances and their states. If toolbar typography is intentionally different, express it as a named reusable treatment. Preserve `0.6rem` as the shared button label size. |
| Medium   | **Status appearance remains scattered conditional logic.** [StatusToken.tsx](src/components/ui/StatusToken.tsx) separately branches on status for text, border, and background. It also imports game-specific `QueryStatus` into shared UI.                                                                                       | Put each appearance in one theme entry. Keep game labels/status mapping in an investigation component if this token is intended for reuse outside query status.                                                                      |
| Medium   | **Shared responsive rules remain duplicated.** `720px` breakpoints appear across App, schema, editor, header, and difficulty picker. `1440px` page width appears in [App.tsx](src/App.tsx), [RunHeader.tsx](src/components/run/RunHeader.tsx), and [InvestigationBrief.tsx](src/components/investigation/InvestigationBrief.tsx). | Centralize shared breakpoints and page width. Keep genuinely local dimensions local; moving every pixel into `theme.space` does not establish ownership.                                                                             |
| Medium   | **The migration changes existing colors.** Verified examples below.                                                                                                                                                                                                                                                               | Restore existing values for a behavior-preserving refactor, or separate intentional visual changes into a clearly reviewed commit.                                                                                                   |

## Verified visual changes

| Element                  | Previous  | Current   | Source                                                  |
| ------------------------ | --------- | --------- | ------------------------------------------------------- |
| Progress track           | `#2d322b` | `#3b4138` | [ProgressBar](src/components/ui/ProgressBar.tsx)        |
| Debrief story text       | `#b5baaf` | `#c3c6bd` | [DebriefModal](src/components/debrief/DebriefModal.tsx) |
| Data-model branch marker | `#596052` | `#7f8779` | [DataModel](src/components/debrief/DataModel.tsx)       |

These are verified value changes; their visual impact has not been assessed in-browser.

## Component structure worth preserving

| Existing structure                                      | Assessment                                                                                                                                                 |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Feature directories and App composition                 | Appropriate separation. App coordinates session data and feature components rather than implementing each view.                                            |
| Modal-owned listeners and cleanup                       | Correct ownership boundary: dismissal behavior resides in the shared modal.                                                                                |
| UI barrel with direct sibling imports inside primitives | Clear public entry point without making primitives import their own barrel.                                                                                |
| Local `Detail` component receiving `label` and children | Appropriate content inputs. This is not unnecessary presentation-prop forwarding.                                                                          |
| Styled `Stack`, headings, and table elements            | Useful primitives, but wrapping HTML alone does not create a responsibility boundary. Avoid extracting more components solely to increase component count. |

Sources: [App](src/App.tsx), [Modal](src/components/ui/Modal.tsx), [UI barrel](src/components/ui/index.ts), [Button](src/components/ui/Button.tsx), [DebriefModal](src/components/debrief/DebriefModal.tsx), and [Structure](src/components/ui/Structure.tsx).

## Recommended architecture

Keep the current static `theme` export. Runtime theme switching has not been requested; adding a provider now would expand the migration without resolving the ownership issues above.

Use three explicit layers:

| Layer              | Owns                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| Theme foundations  | Palette, typography, spacing, radii, breakpoints                                                 |
| Component themes   | Button appearances/states; modal sizes; status appearances; editor typography; progress variants |
| Feature components | Content, domain-specific labels, actions, arrangement, and local layout                          |

Extract reusable compositions where duplication already exists—for example, modal content padding and heading layout in the [debrief](src/components/debrief/DebriefModal.tsx) and [difficulty picker](src/components/run/DifficultyModal.tsx). Preserve explicit content and action props; avoid a universal component with arbitrary layout options.

## Suggested commit breakdown

| Commit                               | Scope                                                              | Acceptance                                                 |
| ------------------------------------ | ------------------------------------------------------------------ | ---------------------------------------------------------- |
| 1. Complete theme contracts          | Component tokens, shared breakpoints, preserve existing colors     | Visual changes are intentional and separately identifiable |
| 2. Migrate shared components         | Buttons, status, modal, progress, editor/solution typography       | Each reusable appearance has one owning definition         |
| 3. Consolidate repeated compositions | Shared modal content/header structure; remove superseded overrides | Feature components primarily express content and behavior  |

## Validation

| Check                  | Result                                                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| `npm run format:check` | Passed                                                                                                     |
| `npm run lint`         | Passed                                                                                                     |
| `npm run build`        | Passed, including TypeScript compilation and production build                                              |
| Browser verification   | Outstanding: mobile layout, button states, modal dismissal, editor/reveal typography, and loading progress |
