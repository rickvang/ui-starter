# ui-starter

`packages/ui` is the catalog. `apps/web` is the demo page. Use this page to decide where a change goes, then change that place.

## Where to go

| Job | Open first | Change |
| --- | --- | --- |
| Mock up a screen | `Patterns/Overview`, then the closest pattern story | A story beside that pattern |
| Pick a workflow | `Patterns/Overview`, "How to choose a workflow" | Copy that pattern. Keep `Shell` as the frame |
| Build a table | `Modules/Table` Overview | The smallest table story that matches the task |
| Add a control that does not exist | The matching story under Components, Layout, or Modules | `packages/ui/src/components`, export from `packages/ui/src/index.ts`, and add a story beside the file. A module that already has a `stories/` folder gets the story there |
| Change color, type, or space | Foundations stories | Semantic tokens in `packages/ui/src/styles/theme.css`. Primitive ramps stay fixed |
| Show the mock in the running app | `apps/web/src/App.tsx` | That file. It stays the home page. This app has no router |
| Hold a workspace, client, or project | `apps/web/src/areas.ts` | Add one entry to `areas`. Add its page only when asked |
| Show one of those areas | `apps/web/src/area-pages.tsx` | Register a page there when one is requested. The URL is `/<kind>/<id>` |

The workflow chooser in `Patterns/Overview` maps user tasks to their story. Keep it current when adding a distinct workflow.

## Use the space

The catalog is where a screen is tried. The app holds workspaces, clients, and projects. Try the screen in the catalog first.

- Mock the screen as a story. Put it in the app only when asked.
- One entry holds one area. A workspace is where people iterate, collaborate, or design. A client is one client's area. A project is one project's area.
- Set `id` to one path segment, such as `north`. Set `label` to the name on screen. The URL is `/<kind>/<id>`.
- The app can hold many entries. The screen shows one area at a time.
- When a page is requested, copy the closest pattern. Keep `Shell` as the frame: navigation, settings, help, and the account stay. That area's content is the page inside the frame.
- Register the page in `areaPages` under `areaPageKey(area)`. The component takes `{ area }`. An entry with no page still shows the home demo in `App.tsx`.
- A second area is a new entry and its own page.
- Product copy stays in `apps/web`. Reusable controls stay in `packages/ui`. Do not add a router.

## How to change

- Follow Use the space before adding an area or a page.
- Import reusable components from `@ui-starter/ui`. The public list is `packages/ui/src/index.ts`.
- A pattern story shows a composition. Check that list before importing the pattern as a component.
- Run `bun run typecheck`.
- Review the screen or story at desktop (1440px) and mobile (375px). The Storybook toolbar switches light and dark.

## Validate component choices and behavior

### When adding a story

1. Put the story beside its component or workflow pattern. Use the module’s existing `stories/` folder and Storybook title when they fit. For a visual example of covered behavior, reuse the existing tests and open the exact story at 375px and 1440px. Check both themes when appearance changes.
2. When the story introduces an interaction or state the tests do not cover, extend the closest Playwright spec in `packages/ui/validation/`. Open the exact Storybook ID, perform the user’s action, and assert the visible outcome or focus at both configured widths. The catalog check opens one example per title, so a sibling can pass while the new story is broken.
3. When a story changes which component someone should choose or fills a known gap, add or revise a neutral brief in `packages/ui/validation/briefs.ts`. Match its stable case ID in `expectations.ts` to the public export and evidence. Run `bun run packages/ui/validation/run.ts coverage` and review affected claims before updating changed source hashes in `reviewed-sources.ts`.
4. Give each story a `Meta.title` and a named export. Set `name` when its catalog label should differ from the export. Storybook derives its canonical ID from the title and export; never copy an ID. For library examples, export a copyable constant ending in `Snippet` through `.storybook/story-snippets.ts` or `.storybook/copyable-snippets.ts` and import it from that same module in the story. The snippet compiler checks these named exports against `@ui-starter/ui`. Mark compositions as copy-and-adapt guidance. Attach the consumer example to the exact story with `docsFromSnippet(example)` or display it using `DocCodeSection code={example}`; both readers then see the same code. `bun run validate:ui` checks MCP discoverability and public imports dynamically.

Run `bun run validate:ui` from the repository root.

The optional Markdown reader and editor are imported from `@ui-starter/ui/rich-content`. Consumers that use that entry install its declared Markdown renderer peer. The core entry has an independent dependency graph. Search for Modules/Markdown note or Patterns/Support handoff for keyboard interaction, paste behavior and app-owned saving.

### Checking a component choice

Before writing code, use the live Storybook MCP catalog to find candidates: call `docs-list` with `withStoryIds: true`, then look up a promising component/group with `docs-show` and inspect the exact example with `docs-show-story`. Use canonical story IDs from the running Storybook index; a title can contain several stories. Compare package import examples with `packages/ui/src/index.ts`. A story composition is useful guidance to adapt, but it is not a public package export. If the catalog has no ready-made export for the whole request, adapt the closest composition. Add a missing reusable control to the library when needed, then use it in the original screen and verify the complete interaction there.

Start the MCP-enabled local catalog with `bun run storybook:mcp`. Connect an MCP client to `http://127.0.0.1:6026/mcp`. Use `stories-preview` with a discovered story ID to open its exact preview. The server fails if the port is already occupied. Keep it running while using MCP; stop only the process you started.

From the repository root, run `bun run packages/ui/validation/run.ts briefs --pilot` to get the pilot. Use the public entrypoint, component source and stories to decide which ready-made export supplies the full interaction. Enter JSON null for a gap and give the evidence for your choice. Save all answers before scoring them.

Run `bun run packages/ui/validation/run.ts score answers.json --pilot` to see the expected and observed choices. A changed source or newly available candidate needs review. The report is advisory. Run `bun run validate:ui` for the required type, catalog and browser checks. Omit `--pilot` to use the full case set.

For a feature, find the brief closest to the user's task and use `--case ui-001` (substitute its ID) on both commands. If the control is missing or you compose a solution, record where the consumer will test the complete interaction. The reason should explain what the user can do and which code or story supports that conclusion. The scorer checks the pattern and export; a reviewer evaluates the reason.

After recording answers, `bun run packages/ui/validation/run.ts coverage` lists every runtime export, its selection cases and any evidence that needs review. An empty case list identifies an export without a direct selection case. The browser suite renders an example for every Storybook title at both widths and tests specific interactions in the named specs. Put route, persistence, permissions and end-to-end user outcomes in the consuming app's tests.

## Commands

```bash
bun install
bun run dev         # http://localhost:5173
bun run storybook   # http://localhost:6006
bun run typecheck
```

## Catalog folders

- `foundations` — token stories
- `base`, `layout`, `navigation`, `modules` — product components
- `patterns` — workflows
- `templates` — catalog prose (`DocPage`), not product controls

Storybook groups: Foundations, Layout, Components, Modules, and Patterns. Navigation controls sit with Components.
