# CWP-66 menu, hover-card and navigation interaction contract

## Purpose and boundaries

- A workspace operator must invoke record actions, inspect short interactive details, and reach settings destinations with pointer, keyboard, or touch.
- Presentational components accept caller-provided labels, destinations and callbacks. The stories update only local state and URL fragments; they do not contact a service or persist settings.
- Use ActionMenu for commands and view options. Use DestinationNav for route links. Use HoverCard only when its preview contains an action or link; Tooltip remains for plain text hints.

## Anatomy and states

- ActionMenu: visible Actions button; optional focusable context target; one root menu, grouped entries, separators and nested menu branches.
- HoverCard: visible button trigger and a Popover dialog containing interactive content.
- DestinationNav: native links in either a flat bar or collapsible labeled groups in a sidebar.
- States: closed/open, active menu item, checked/checkable, chosen radio item, disabled entry, focused group, current route, expanded navigation group, hover/focus/tap preview.
- Loading, service error and persistence states are not applicable; these components perform no external work.
- Motion is not applicable. Disclosure and hover-card state changes are immediate; the group chevron has no transition.

## Transitions

| Trigger | From | To | Feedback and recovery |
| --- | --- | --- | --- |
| Menu button click, Enter or Space | closed | root menu open | Focus first enabled entry |
| Up/Down, Home/End | menu open | another enabled entry | Focus moves; disabled items and separators are skipped |
| Right Arrow, click or pointer hover on submenu | parent menu open | child menu open | Focus first enabled child; parent remains available |
| Left Arrow | submenu open | parent menu open | Focus returns to submenu trigger |
| Escape or action selection | menu open | closed | Focus returns to visible menu trigger |
| Right click or ContextMenu / Shift+F10 on target | closed | context menu open | Native page menu is prevented; first enabled action receives focus |
| Hover/focus/tap on HoverCard trigger | closed | preview open | Interactive dialog content becomes available |
| Escape from preview | open | closed | Focus returns to trigger; outside dismissal does not steal focus |
| Destination link activation | current section | linked section | Native hash/path navigation remains the source of truth |

## Keyboard, focus and accessibility

- ActionMenu exposes menu, menuitem, menuitemcheckbox, menuitemradio, group and separator roles. The visible button remains available when context activation is enabled, including at touch widths.
- Arrow keys move among enabled entries; Right/Left traverse submenu depth; Home/End choose the first/last enabled entry; Escape restores trigger focus.
- HoverCard is a button-triggered dialog, opens on pointer hover or focus, and also toggles on click for touch. Focus may enter the dialog and Escape returns to the trigger.
- DestinationNav uses native anchor links and aria-current=page. Each group uses native details/summary, preserving the browser's disclosure keyboard behavior.
- Focus indicators come from shared tokens. No live announcements are needed for these local actions.

## Responsive behavior and verification

- Menus remain bounded to the viewport; grouped side navigation stays in normal flow at 375px. Featured settings links wrap from one to three columns.
- Stable selectors use accessible roles, names, labels and real href values; no test IDs are needed.
- Browser checks cover nested/context menu traversal, disabled skipping, local callback feedback and focus return; hover-card pointer/focus/Escape and action; independent pressed/exclusive controls; grouped and featured navigation at 375px and 1440px. Existing reviewer disclosure and urgent acknowledgement tests remain part of the assigned suite.
- Example stories are reset by opening a fresh story; there is no persistent state.
