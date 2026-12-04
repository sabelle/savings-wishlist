# Plan: Ranking

Users rank their wishlist items by how much they want them. The top-ranked item
is their goal. They can change the order at any time. Later, the passed-on value
will show progress toward this goal, so the goal must stand out.

## Decisions

- New items go to the **bottom**. Adding an item never changes the goal by surprise.
- Only **active** items are ranked. When the decision feature adds "purchased" and
  "passed on", those items leave the ranking and the rest close the gap.
- **"Your ranking"** becomes the default sort. It replaces "Newest first".
- Cards always show the item's **overall** rank, even when a filter or another sort is on.
- Reordering happens in an **"Arrange ranking"** dialog. It always lists every
  item, so an item hidden by a filter can't move by accident.
- Reordering uses **Astryx `List` with `createReorderable`**, which is already installed.
  It supports drag, long-press on phones, arrow keys, and tap buttons. **No new library.**
- Deleting an item closes the gap. Undo puts it back in the same place.
- Editing an item (even its category) does not change its rank.

## Conflicts with AGENTS.md / DESIGN.md (please check)

1. The files are `AGENTS.md` and `DESIGN.md`. DESIGN.md has no exact colors,
   fonts, or spacing. Those are in `frontend/src/index.css` and `PLAN.md`. This plan uses those.
2. The brief says money "earned" from "skipped" items. DESIGN.md §11 says to call
   it **passed-on value** and never present it as cash. This plan uses DESIGN.md's words.
   No progress bar is built now.
3. **Move-to-top button on cards: changed.** You picked a "Make this my goal" button
   on each card. At 375px a card is about 154px wide. It already holds three 44px
   buttons (store link, edit, delete), and a fourth won't fit at 44px. So
   "Move to top" goes on each row of the Arrange dialog instead, where there is room.
   Tell me if you'd rather have a "More" menu (⋯) on cards. That would change edit and delete too.

## 1. What exists

- `items` table: name, price, link, image, category, `created_at`, `deleted_at` (soft delete for undo).
  No rank and no decision status.
- `GET /api/items` returns active items, newest first. Every route uses `requireAuth`
  and checks `user_id`.
- `HomePage` keeps `items` in state, sorted newest first. It adds new items to the
  front and puts restored items back with `sort(newestFirst)`.
- `ItemCard` is a 5-row subgrid card: image, name, price, meta, actions.
- `ItemToolbar` has category tabs (left) and a sort `Selector` (right).
- Patterns to reuse: `Dialog` (full screen on phones), discard `AlertDialog`,
  toasts with Undo (6s), sky-blue save glow, `Banner` for errors, 44px icon buttons.

What ranking touches: the table, the GET and POST queries, one new route,
`itemsApi.js`, `HomePage` sorting and insert logic, `ItemCard`, the grid CSS, and
one new component.

## 2. The experience

### Seeing the ranking
- Every card shows its rank as **"No. 3"** in the top-left corner of the image.
  It uses a small serif numeral on a cream tab, like a numbered list in a magazine.
- In "Your ranking" order, item No. 1 shows as a **goal card**. It spans the full
  width at the top of the grid, with a larger image and the label **"No. 1 · Your goal"**.
  The space under its price is where goal progress will go later. Nothing is built there now.
- With another sort or a category filter on, No. 1 is a normal card. Its label still
  says "No. 1 · Your goal". The rank numbers then appear out of order, which shows
  that this is not the ranking order.

### Changing the ranking
1. Tap **Arrange ranking** (in the toolbar, next to sort).
2. A dialog opens with every item in rank order. Each row shows: rank number,
   small image, name, price, a **Move to top** button, and a drag handle.
3. Move items:
   - **Mouse:** drag the handle.
   - **Touch:** press and hold the handle, then drag. A quick flick still scrolls.
   - **Keyboard:** Tab to a handle, press Space, use ↑/↓, then Space or Esc to finish.
   - **Tap only:** tap a handle. ↑, ↓, and Done buttons appear next to it.
   - **Move to top:** one tap sends that item to No. 1.
4. Rank numbers update as items move. Row No. 1 says "Your goal".
5. Tap **Save ranking**. The dialog closes and the toast says "Ranking saved."
   If the goal changed, it says "Ranking saved. New goal: Linen shirt." The goal card glows.

### Undo and recovery
- **Cancel** with no changes closes the dialog. With changes, it asks
  "Discard your new order?" (same pattern as the item form).
- The "Ranking saved." toast has **Undo** for 6 seconds. Undo saves the old order again.
- Moves are only saved when the user taps Save, so a wrong move inside the dialog is easy to fix.

### Errors
- **Save fails:** the dialog stays open. The new order is kept. A banner says
  "Couldn't save your ranking. Check your connection and try again." Save can be tapped again.
- **Wishlist changed elsewhere** (409, e.g. an item was added in another tab): the
  dialog loads the latest order and says "Your wishlist changed since you opened this.
  Here's the latest order."
- **Undo fails:** error toast "Couldn't undo that. Try again."
- **Session ended (401):** same as today. The app goes back to sign-in.

### Empty and small lists
- **0 items:** the empty state stays the same. No goal card, no Arrange button.
- **1 item:** it is the goal card. The Arrange button is hidden, since there is nothing to reorder.
- **2+ items:** everything shows.
- **Goal deleted:** No. 2 becomes the goal right away. Undo brings the old goal back.

### Copy

| Where | Text |
|---|---|
| Sort option | Your ranking |
| Toolbar button | Arrange ranking |
| Card rank | No. 3 |
| Goal label | No. 1 · Your goal |
| Dialog title | Arrange your *ranking* |
| Dialog subtitle | Your top item is your goal. |
| Dialog hint | Drag the handles, or tap one to move it with arrows. |
| Row button | Move to top (screen reader: "Move Linen shirt to top") |
| Row 1 note | Your goal |
| Buttons | Cancel · Save ranking |
| Discard | "Discard your new order?" · "Your ranking will stay as it was." · Keep arranging / Discard |
| Toasts | "Ranking saved." · "Ranking saved. New goal: Name." [Undo] · "Ranking restored." |
| Errors | "Couldn't save your ranking. Check your connection and try again." · "Your wishlist changed since you opened this. Here's the latest order." · "Couldn't undo that. Try again." |

## 3. Layout

### Desktop
```
My wishlist                                   [+ Add item]
8 items
───────────────────────────────────────── (cobalt rule)
All 8  Clothes 3  Tech 2 …      [Your ranking ▾] [Arrange ranking]

┌───────────────┐  No. 1 · Your goal
│  goal image   │  Linen shirt                   (serif, larger)
│  (~16rem)     │  $68
│               │  Clothes · Added Dec 3
└───────────────┘  zara.com ↗   ✎   🗑
                   (later: progress line goes here)

[No.2 img] [No.3 img] [No.4 img] [No.5 img]
 name       name       name       name
 …
```

### Mobile (375px)
```
My wishlist
8 items
[        + Add item        ]
All 8  Clothes 3  Tech 2 →   (scrolls sideways)
[Your ranking ▾]  [Arrange ranking]

[goal img ] No. 1 · Your goal
[ 7rem    ] Linen shirt
            $68
            ↗  ✎  🗑

[No.2]  [No.3]
[No.4]  [No.5]
```

Arrange dialog: full screen on phones. On desktop it is about 560px wide, with rows
about 64px tall.

### Hierarchy (what users notice first)
1. The goal card (largest image, first in the grid, "Your goal" label).
2. Other item images with their rank numbers.
3. Name and price.
4. Add item.
5. Filters, sort, Arrange ranking.
6. Meta and card actions.

### Components
- Existing: `Button`, `IconButton`, `Dialog`, `DialogHeader`, `AlertDialog`, `Banner`,
  toasts, `VisuallyHidden`, `Selector`.
- New from Astryx (already installed): `List`, `ListItem`, `createReorderable`.
  This saves us from building drag, touch, keyboard, and announcements ourselves.
  Alone, those would be the biggest risk before Dec 8.
- New Lucide icons: `ListOrdered` (Arrange button), `ArrowUpToLine` (Move to top).
- New CSS: `.item-rank` (rank tab), `.item-card.is-goal` (full-width goal layout),
  `.rank-list` rows. All use existing tokens (cream, butter, cobalt, ink, tan border, small radius).
- Why a dialog for arranging: it matches the add/edit form, it is full screen on phones,
  and it gives Save/Cancel and focus handling for free. The other option was an
  inline "arrange mode" on the page. That needs custom focus and exit handling, and it is cramped next to the grid.

### Accessibility
- **Keyboard:** every handle and Move to top button can be reached with Tab. Handles use
  Space/Enter, ↑/↓, and Esc (built into Astryx). Check that Esc ends reorder mode
  first and does not close the dialog.
- **Screen readers:**
  - Each card's heading starts with hidden text "Rank 3 of 8:". For the goal:
    "Rank 1 of 8, your goal:". The visible "No. 3" tab is `aria-hidden` so it isn't read twice.
  - Astryx announces each move, e.g. "Linen shirt, position 2 of 8, after Tote, before Lamp".
  - Move to top is announced through our own polite live region: "Linen shirt moved to No. 1."
  - The save toast is announced (already true for toasts).
- **Focus:** opening goes to the dialog title (Astryx default). Closing returns to the
  Arrange button. After Move to top, focus goes to the moved row's handle.
- **Tap targets:** Move to top is 44px (reuse `.item-action-button` sizing). Check the
  Astryx handle size and enlarge it to 44px with CSS if needed.
- **Not color alone:** the goal is marked by a text label and its size, not only color.
- **Contrast:** check ink on cream for the rank tab, and cobalt on cream for the goal label (both AA).
- **Reduced motion:** Astryx turns off row motion. Our goal glow already respects it.

## 4. Heuristics

| Design choice | Heuristic | Why |
|---|---|---|
| Live rank numbers in the dialog, "Saving…" button, "Ranking saved" toast, goal glow | 1. Visibility of system status | Users see each move and know when the new order is saved. |
| "No. 3", "Your goal", "Move to top" | 2. Match with the real world | Plain words for a numbered favorites list, not database terms like "priority index". |
| Cancel, discard prompt, Undo toast, save only on Save | 3. User control and freedom | Every wrong move can be undone before or after saving. |
| Same Dialog, toast, and banner patterns as add/edit/delete; standard drag handle | 4. Consistency and standards | Users already know how these pieces behave. |
| Arrange always shows all items; new items go to the bottom | 5. Error prevention | Hidden items can't move by accident, and adding never replaces the goal. |
| Rank shown on every card, even when filtered or sorted | 6. Recognition rather than recall | Users don't need to remember where an item ranks. |
| Drag, long-press, arrow keys, tap arrows, and Move to top | 7. Flexibility and efficiency | Fast for mouse users, and fine for touch, keyboard, and screen reader users. |
| One goal card, small rank tabs, no extra buttons on cards | 8. Aesthetic and minimalist design | The goal stands out and the cards stay clean. |
| Failed save keeps the new order with a plain message; 409 reloads with an explanation | 9. Help users recover from errors | Nothing is lost and the next step is clear. |
| One-line hint in the dialog; Astryx's built-in handle instructions for screen readers | 10. Help and documentation | Help sits where reordering happens. |

Plan for the evaluation: once built, run a short heuristic evaluation (mobile and
keyboard), fix one or two issues, and keep before/after screenshots for the video.

## 5. Build plan

### Backend

`backend/src/db/items.sql`, added at the end (safe to run again):

```sql
-- Ranking: 1 is the top. Gaps are fine; the order is what matters.
ALTER TABLE items ADD COLUMN IF NOT EXISTS position integer;

-- Existing items get positions in their current order (newest first), so nothing jumps.
UPDATE items SET position = ranked.n
FROM (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS n
  FROM items
) AS ranked
WHERE items.id = ranked.id AND items.position IS NULL;

ALTER TABLE items ALTER COLUMN position SET NOT NULL;
CREATE INDEX IF NOT EXISTS items_user_position_idx ON items (user_id, position);
```

- Ranks shown to users are computed, not stored: rank = place in `ORDER BY position, id`
  among active items. So delete leaves a gap that nobody sees, and restore puts the
  item back in its old place.
- No unique constraint on position. Two adds at the same moment could share a
  number. `id` breaks the tie, and the next save fixes it.

`backend/src/features/items/items.routes.js`:

- Add `position` to `ITEM_COLUMNS`.
- `GET /` orders by `position, id`.
- `POST /` sets `position` to the user's highest active position + 1 (or 1 if none), in the same INSERT.
- New route, **defined before `PUT /:id`**:

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| PUT | `/api/items/order` | `{ ids: [7, 3, 12] }`, every active item id, top first | 200 `{ items }` in the new order | 400 not a list of whole numbers, or has duplicates · 401 not signed in · 409 ids don't match the user's active items exactly · 415 not JSON |

- Steps: check the body, then in one transaction:
  `SELECT id … WHERE user_id = $1 AND deleted_at IS NULL FOR UPDATE`. If the ids
  don't match exactly, roll back and return 409. Otherwise run
  `UPDATE items SET position = o.n FROM unnest($2::int[]) WITH ORDINALITY AS o(id, n) WHERE items.id = o.id AND items.user_id = $1`.
- Auth: `requireAuth` already runs. The `user_id` check means another user's id
  can't be reordered. It returns 409, which reveals nothing.
- One endpoint covers drag, Move to top, and Undo, because each one just sends a full order.
  (Other option: `PATCH /api/items/:id/rank`. Smaller requests, but harder to keep
  ranks consistent.)

### Frontend

| File | Change |
|---|---|
| `features/items/itemsApi.js` | Add `saveOrder(ids)` → `PUT /order`, returns items. |
| `features/home/HomePage.jsx` | Add a `byRank` compare (`position`, then `id`). Add a "Your ranking" sort, now the default. Keep `items` in rank order: new items go to the end, and `putItemBack` sorts `byRank`. Compute `rank` and `total` for each card. Open and close the Arrange dialog. Save, Undo toast, goal glow. |
| `features/items/ItemCard.jsx` | New props `rank`, `total`, `isGoal`, `isFeatured`. Rank tab on the image, hidden "Rank X of Y" in the heading, goal label. |
| `features/items/ItemToolbar.jsx` | Add the **Arrange ranking** button (shown when there are 2+ items). |
| `features/items/RankDialog.jsx` (new) | Dialog with `List` + `createReorderable`. Local `order` state (copy of ids), Move to top, live region, Save/Cancel, discard prompt, save error banner, 409 reload. |
| `index.css` | `.item-rank`, goal card layout (desktop and 375px), rank list rows, 44px handle check. |

- State: `HomePage` owns `items` (the source of truth) and `isRankOpen`. `RankDialog`
  owns only the order being edited, until Save.
- Saving: `RankDialog` calls `onSave(ids)`. `HomePage` calls `saveOrder`, replaces
  `items` with the response, closes the dialog, and shows the toast. Undo calls
  `saveOrder(previousIds)`.

### Steps

| # | Step | Test |
|---|---|---|
| 1 | `position` column, backfill, index in `items.sql` | Run `npm run db:init:items` twice; no errors. `SELECT user_id, id, position FROM items ORDER BY user_id, position` shows 1..n, newest first. The wishlist page looks the same. |
| 2 | `position` in `ITEM_COLUMNS`; GET orders by position; POST adds at the bottom | curl: add an item, and it has the highest position. Delete and restore keeps its position. Add, edit, delete, and browse in the browser still work. |
| 3 | `PUT /api/items/order` | curl: a valid order returns 200 in the new order. Duplicates, `"abc"`, or a missing `ids` return 400. Missing an id, an extra id, a deleted id, or another user's id return 409. No cookie returns 401. `PUT /api/items/5` still edits. |
| 4 | `saveOrder` in `itemsApi.js`; `byRank`; "Your ranking" sort as default; new items at the end; `putItemBack` by rank | Add an item and it shows last. Delete then Undo returns it to the same spot. The other sorts still work. |
| 5 | Rank tab and hidden rank text on cards | 375px and desktop. Long names, placeholder image, a white product photo. The rank stays right under a category filter and under price sort. VoiceOver reads "Rank 2 of 5: Name". |
| 6 | Goal card | 1 item, 2 items, 9 items. Filter on: no full-width card, but the label stays. Delete the goal, see No. 2 take over, then Undo. No horizontal scroll at 375px. |
| 7 | `RankDialog` without saving: list, drag, keyboard, tap arrows, Move to top, Cancel, discard prompt | Mouse drag. Keyboard only. Tap only (DevTools touch mode, and a real phone if possible). Esc in reorder mode doesn't close the dialog. Cancel after moves asks first. |
| 8 | Save, toast with new goal, glow, Undo, error banner, 409 | Save and refresh: the order stays. Undo and refresh: the old order. Stop the backend and save: the banner shows and the order is kept. Add an item in another tab, then save: you see the 409 message. |
| 9 | Accessibility and polish: focus return, 44px targets, contrast, reduced motion, lint, build | Tab through the page and dialog. Check contrast. `npm run lint` and `npm run build`. Add a "Plan changes" log to this file. |

### Things that could break

- **Route order:** if `PUT /order` comes after `PUT /:id`, the id check turns "order" into a 404.
- **Newest-first assumptions:** `saveItem` adds to the front, and `putItemBack` sorts
  by date. Both must switch to rank order, or new and restored items show in the wrong place.
- **Default sort changes:** existing screenshots and any demo script that expects "Newest first" will change.
- **Grid layout:** cards use a 5-row subgrid. The full-width goal card needs its own
  layout so it doesn't stretch the rows of the cards below.
- **Delete focus:** focus moves to the next `li`. It must still work when the next card is the goal card.
- **Migration:** run `db:init:items` on every dev database before the new backend
  code, or inserts fail (`position` is NOT NULL).
- **Later decision feature:** when statuses are added, `GET /` and `PUT /order` must
  only count active items, and decided items lose their rank.
- **Esc key:** Astryx reorder mode and the Dialog both listen for Esc. This needs testing (step 7).

## Not in scope

- Goal progress bar and passed-on value (next feature).
- Purchased / passed-on statuses.
- Reordering by dragging directly in the grid.
- Typing a rank number.

## Status

Plan only. Waiting for approval.
