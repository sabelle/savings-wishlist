# Plan: Ranking

Users rank their wishlist items by how much they want them. The top-ranked item
is the one they want most. They can change the order at any time. Later, the passed-on value
will be compared with this item's price, so the top item must stand out.

## Decisions

- New items go to the **bottom**. Adding an item never changes the top item by surprise.
- Only **active** items are ranked. When the decision feature adds "purchased" and
  "passed on", those items leave the ranking and the rest close the gap.
- **"Your ranking"** becomes the default sort. It replaces "Newest first".
- Cards always show the item's **overall** rank, even when a filter or another sort is on.
- Reordering happens in a ranking dialog, opened by **"Rank items"**. It always lists every
  item, so an item hidden by a filter can't move by accident.
- Reordering uses **Astryx `List` with `createReorderable`**, which is already installed.
  It supports drag, long-press on phones, arrow keys, and tap buttons. **No new library.**
- Deleting an item closes the gap. Undo puts it back in the same place.
- Editing an item (even its category) does not change its rank.

## Ranking and top item rules

1. **Every item always has a rank.** There is no "unranked" state. New items go to the
   bottom. Users who never reorder still have a working order (the order they added
   items). Ranking is never a required step.
2. **The top-ranked item is the one the user wants most.** There is no separate step to
   pick it. Reordering is how it changes.
3. **The top item can change, and the app says so.** The Rank items button sits right under the
   top card, and the dialog's subtitle says "Put the items you want most at the top." The top card has no
   heading or hint of its own: its place at the top, its larger panel and the ★ 1 tab already
   mark it, so a heading repeated them (aesthetic and minimalist design).
4. **Edge cases**
   - No items: "Nothing here yet." / "Add your first item to start your wishlist."
   - Deleting the top item: the next item moves up, and the toast says
     "Deleted “Linen shirt”. AirPods is now your top item." Undo brings the old top item back.
   - Saving a new ranking that changes the top item: "Ranking saved. AirPods is now your top item."
   - **Later (needs purchase and pass-on decisions, built in PLAN-decisions.md):**
     - The top item is bought or passed on: the next item moves up, with the toast
       "AirPods is now your top item."
     - Only decided items left: "Your wishlist is empty. Add something you're thinking about buying."
       Still show the passed-on total. (Not "save toward" or "earned": DESIGN.md §11 says
       not to suggest real savings.)

**Why**
- The top card and progress bar always have something to show, so the core feature always works.
- Fewer states to design, build, and test before Dec 8.
- Heuristics:
  - Visibility of system status: there is always a top item to compare with, and toasts say when it changes.
  - User control and freedom: users can reorder anytime, and Undo works after a delete or a save.
  - Flexibility and efficiency of use: ranking helps users who want it, but nobody has to do it.

**Note:** items made before ranking existed were numbered newest first. Only old test
data has these. Everyone else gets the order they added items.

## Conflicts with AGENTS.md / DESIGN.md (please check)

1. The files are `AGENTS.md` and `DESIGN.md`. DESIGN.md has no exact colors,
   fonts, or spacing. Those are in `frontend/src/index.css` and `PLAN.md`. This plan uses those.
2. The brief says money "earned" from "skipped" items. DESIGN.md §11 says to call
   it **passed-on value** and never present it as cash. This plan uses DESIGN.md's words.
   No progress bar is built now.
3. **Move-to-top button on cards: changed.** You picked a "Make this my top item" button
   on each card. At 375px a card is about 154px wide. It already holds three 44px
   buttons (store link, edit, delete), and a fourth won't fit at 44px. So
   "Move to top" goes on each row of the ranking dialog instead, where there is room.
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
- Every card shows its rank as a number (**"3"**) in the top-left corner of the image.
  It is a flush denim-blue corner mark with a white serif italic numeral, like a numbered
  list in a magazine. No border or chip (DESIGN.md §4), and it reads on photos and placeholders.
  Denim (`--color-denim`, new) is for labels that aren't clickable, because cobalt marks
  buttons and links.
- In ranking order, item No. 1 shows as a **top card**: its own block at the top, on a flat
  pale-cobalt panel, with a larger image and the ★ 1 tab. The rest of the list follows in
  rank order, with no label: their rank tabs say it.
  The space under its price is where the progress bar will go later. Nothing is built there now.
- With another sort or a category filter on, No. 1 is a normal card. Its rank tab
  says "★ 1". The rank numbers then appear out of order, which shows
  that this is not the ranking order.

### Changing the ranking
1. Tap **Rank items** (in the toolbar, next to sort).
2. A dialog opens with every item in rank order. Each row shows: rank number,
   small image, name, price, a **Move to top** button, and a drag handle.
3. Move items:
   - **Mouse:** drag the handle.
   - **Touch:** press and hold the handle, then drag. A quick flick still scrolls.
   - **Keyboard:** Tab to a handle, press Space, use ↑/↓, then Space or Esc to finish.
   - **Tap only:** tap a handle. ↑, ↓, and Done buttons appear next to it.
   - **Move to top:** one tap sends that item to No. 1.
4. Rank numbers update as items move. Row No. 1 shows ★ 1 on a pale-cobalt panel.
5. Tap **Save ranking**. The dialog closes and the toast says "Ranking saved."
   If the top item changed, it says "Ranking saved. Linen shirt is now your top item." The top card glows.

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
- **0 items:** "Nothing here yet." / "Add your first item to start your wishlist." No top card, no Rank items button.
- **1 item:** it is the top card. The Rank items button is hidden, since there is nothing to reorder.
- **2+ items:** everything shows.
- **Top item deleted:** No. 2 moves up right away. The toast says "Deleted “Name”.
  Name is now your top item." Undo brings the old top item back.

### Copy

| Where | Text |
|---|---|
| Sort option | Ranking (default) |
| Toolbar button | Rank items |
| Card rank | 3 |
| Top item rank tab | ★ 1 |
| Dialog top row | ★ 1 · $68 |
| Dialog title | My *ranking* |
| Dialog subtitle | Put the items you want most at the top. |
| Dialog hint | Drag the handles, or tap one to move it with arrows. |
| Row button | Move to top (screen reader: "Move Linen shirt to top") |
| Handle (≡) tooltip | Drag to reorder (mouse hover only; focus and taps open Astryx's move hint) |
| Buttons | Cancel · Save ranking |
| Discard | "Discard your new order?" · "Your ranking will stay as it was." · Keep arranging / Discard |
| Toasts | "Ranking saved." · "Ranking saved. Name is now your top item." [Undo] · "Ranking restored." · "Deleted “Name”. Name is now your top item." [Undo] |
| Empty state | Nothing here yet. / Add your first item to start your wishlist. |
| Errors | "Couldn't save your ranking. Check your connection and try again." · "Your wishlist changed since you opened this. Here's the latest order." · "Couldn't undo that. Try again." |

## 3. Layout

### Desktop
```
My wishlist                                   [+ Add item]
8 items
───────────────────────────────────────── (cobalt rule)
All 8  Clothes 3  Tech 2 …      [Your ranking ▾] [Rank items]

┌───────────────┐  ★ 1
│  top image    │  Linen shirt                   (serif, larger)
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
[Your ranking ▾]  [Rank items]

[top img  ] ★ 1
[ 7rem    ] Linen shirt
            $68
            ↗  ✎  🗑

[No.2]  [No.3]
[No.4]  [No.5]
```

Ranking dialog: full screen on phones. On desktop it is about 560px wide, with rows
about 64px tall.

### Hierarchy (what users notice first)
1. The top card (largest image, first in the grid, ★ 1 tab).
2. Other item images with their rank numbers.
3. Name and price.
4. Add item.
5. Filters, sort, Rank items.
6. Meta and card actions.

### Components
- Existing: `Button`, `IconButton`, `Dialog`, `DialogHeader`, `AlertDialog`, `Banner`,
  toasts, `VisuallyHidden`, `Selector`.
- New from Astryx (already installed): `List`, `ListItem`, `createReorderable`.
  This saves us from building drag, touch, keyboard, and announcements ourselves.
  Alone, those would be the biggest risk before Dec 8.
- New Lucide icons: `ListOrdered` (Rank items button), `ArrowUpToLine` (Move to top).
- New CSS: `.item-rank` (rank tab), `.item-card.is-featured` (full-width top card layout),
  `.rank-list` rows. They use existing tokens plus one new color, `--color-denim`
  (#5571b8), for the rank tab. White on denim is 4.7:1.
- Why a dialog for arranging: it matches the add/edit form, it is full screen on phones,
  and it gives Save/Cancel and focus handling for free. The other option was an
  inline "arrange mode" on the page. That needs custom focus and exit handling, and it is cramped next to the grid.

### Accessibility
- **Keyboard:** every handle and Move to top button can be reached with Tab. Handles use
  Space/Enter, ↑/↓, and Esc (built into Astryx). Check that Esc ends reorder mode
  first and does not close the dialog.
- **Screen readers:**
  - Each card's heading starts with hidden text "Rank 3 of 8:" (the top item: "Rank 1 of 8:").
    The visible "3" tab is `aria-hidden` so it isn't read twice.
  - Astryx announces each move, e.g. "Linen shirt, position 2 of 8, after Tote, before Lamp".
  - Move to top is announced through our own polite live region: "Linen shirt moved to the top."
  - The save toast is announced (already true for toasts).
- **Focus:** opening goes to the dialog title (Astryx default). Closing returns to the
  Rank items button. After Move to top, focus goes to the moved row's handle.
- **Tap targets:** Move to top is 44px (reuse `.item-action-button` sizing). Check the
  Astryx handle size and enlarge it to 44px with CSS if needed.
- **Not color alone:** the top item is marked by its ★ 1 tab, place and size, not only color.
- **Contrast:** check ink on cream for the rank tab, and ink on the pale-cobalt top panel (both AA).
- **Reduced motion:** Astryx turns off row motion. Our top card glow already respects it.

## 4. Heuristics

| Design choice | Heuristic | Why |
|---|---|---|
| Live rank numbers in the dialog, "Saving…" button, "Ranking saved" toast, top card glow | 1. Visibility of system status | Users see each move and know when the new order is saved. |
| "3", "★ 1", "Move to top" | 2. Match with the real world | Plain words for a numbered favorites list, not database terms like "priority index". |
| Cancel, discard prompt, Undo toast, save only on Save | 3. User control and freedom | Every wrong move can be undone before or after saving. |
| Same Dialog, toast, and banner patterns as add/edit/delete; standard drag handle | 4. Consistency and standards | Users already know how these pieces behave. |
| The ranking dialog always shows all items; new items go to the bottom | 5. Error prevention | Hidden items can't move by accident, and adding never replaces the top item. |
| Rank shown on every card, even when filtered or sorted | 6. Recognition rather than recall | Users don't need to remember where an item ranks. |
| Drag, long-press, arrow keys, tap arrows, and Move to top | 7. Flexibility and efficiency | Fast for mouse users, and fine for touch, keyboard, and screen reader users. |
| One top card, small rank tabs, no extra buttons on cards | 8. Aesthetic and minimalist design | The top item stands out and the cards stay clean. |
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
| `features/home/HomePage.jsx` | Add a `byRank` compare (`position`, then `id`). Add a "Your ranking" sort, now the default. Keep `items` in rank order: new items go to the end, and `putItemBack` sorts `byRank`. Compute `rank` and `total` for each card. Open and close the ranking dialog. Save, Undo toast, top card glow. |
| `features/items/ItemCard.jsx` | New props `rank`, `rankTotal`, `isFeatured`. Rank tab on the image, hidden "Rank X of Y" in the heading. |
| `features/items/ItemToolbar.jsx` | Add the **Rank items** button (shown when there are 2+ items). |
| `features/items/RankDialog.jsx` (new) | Dialog with `List` + `createReorderable`. Local `order` state (copy of ids), Move to top, live region, Save/Cancel, discard prompt, save error banner, 409 reload. |
| `index.css` | `.item-rank`, top card layout (desktop and 375px), rank list rows, 44px handle check. |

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
| 6 | Top card | 1 item, 2 items, 9 items. Filter on: no full-width card, but the ★ 1 tab stays. Delete the top item, see No. 2 take over, then Undo. No horizontal scroll at 375px. |
| 7 | `RankDialog` without saving: list, drag, keyboard, tap arrows, Move to top, Cancel, discard prompt | Mouse drag. Keyboard only. Tap only (DevTools touch mode, and a real phone if possible). Esc in reorder mode doesn't close the dialog. Cancel after moves asks first. |
| 8 | Save, toast with new top item, glow, Undo, error banner, 409 | Save and refresh: the order stays. Undo and refresh: the old order. Stop the backend and save: the banner shows and the order is kept. Add an item in another tab, then save: you see the 409 message. |
| 9 | Accessibility and polish: focus return, 44px targets, contrast, reduced motion, lint, build | Tab through the page and dialog. Check contrast. `npm run lint` and `npm run build`. Add a "Plan changes" log to this file. |

### Things that could break

- **Route order:** if `PUT /order` comes after `PUT /:id`, the id check turns "order" into a 404.
- **Newest-first assumptions:** `saveItem` adds to the front, and `putItemBack` sorts
  by date. Both must switch to rank order, or new and restored items show in the wrong place.
- **Default sort changes:** existing screenshots and any demo script that expects "Newest first" will change.
- **Grid layout:** cards use a 5-row subgrid. The full-width top card needs its own
  layout so it doesn't stretch the rows of the cards below.
- **Delete focus:** focus moves to the next `li`. It must still work when the next card is the top card.
- **Migration:** run `db:init:items` on every dev database before the new backend
  code, or inserts fail (`position` is NOT NULL).
- **Later decision feature:** when statuses are added, `GET /` and `PUT /order` must
  only count active items, and decided items lose their rank.
- **Esc key:** Astryx reorder mode and the Dialog both listen for Esc. This needs testing (step 7).

## Not in scope

- Progress bar and passed-on value (next feature).
- Purchased / passed-on statuses.
- Reordering by dragging directly in the grid.
- Typing a rank number.

## Plan changes

(Changes made while building are listed here with the reason.)

- Step 4: A newly added item scrolls into view. New items now go to the bottom, so on a
  long list they landed off screen and only the toast showed that the save worked.
  Focus still returns to Add item, without scrolling the page back up.
- Step 4: Cards get a 4rem bottom scroll margin, so the scrolled-to card's edit and
  delete buttons aren't hidden under the toast.
- Step 5: The rank tab shows just the number ("3"), not "No. 3".
- Step 6: The top item's label sits inside the rank tab, to match the numbers-only tabs.
  It sits in the same place on the big top card and on a normal card.
- Step 6: The top item's name stays in the body font (larger), not the serif. The items plan
  already moved names off the serif because two serif lines competed with the price.
- Step 6: The tan rule under the top card is hidden when it is the only item.
- Step 7: The reorder handle button is set to 44×44px with CSS. Astryx draws it at 28px and
  only widens its touch area on touch screens, and beside Move to top that area stayed under 44px.
- Step 7: Move to top is announced as "Name moved to the top."
- Step 7: Save ranking only closes the dialog for now. Step 8 saves the order.
- Step 7: Only the list scrolls in the ranking dialog, so Cancel and Save stay in view with a
  long list. Before, the dialog clipped its content and the buttons were cut off.
- Step 7: The toolbar button is called "Rank items" (was "Arrange ranking").
- Step 8: Save with no moves just closes the dialog (no request, no toast).
- Undo: only the latest change can be undone. Adding an item, deleting one, or saving a
  ranking closes the previous Undo toast, so there is at most one Undo on screen. Before,
  undoing an older change after a newer one went wrong: undoing a delete after a ranking
  save could put the deleted item back at #1 (its old position tied with the new #1),
  and undoing a ranking save after a delete or add always failed with "Couldn't undo that".
  Trade-off: after two quick deletes, only the second can be undone.
- Step 8: Errors from the items API carry the HTTP status, so the dialog can tell a 409 apart.
- Top card: made the top item stand out more. It now has its own pale-cobalt panel,
  a heading and a short line under it, and a label above the rest (later removed, see
  "Minimal top card"). Its rank tab shows just "1" there.
  Text on the panel: ink 13.1:1, grey 6.3:1, cobalt 7.6:1.
- The sort option is labelled "Ranking (default)" (was "Your ranking").
- Top item rules (see "Ranking and top item rules"): added the hint, the empty state text,
  and the "… is now your top item." toast when deleting the top item. The save toast now uses the
  same words. The rules for purchased and passed-on items wait for the decision feature.
- Top card layout: edit and delete sit next to the store link (they were pushed to the far
  edge of the wide panel). The top image scales with the panel (about a third, 9–16rem)
  instead of a fixed 16rem, so at tablet widths (about 520–760px) the name and hint don't
  wrap onto extra lines.
- Top card: the hint replaced the line under the heading,
  so the panel says it once, near the top. The separate hint line at the bottom is gone.
- Ranking dialog: the top row is styled like the top card, with the same pale-cobalt panel,
  a cobalt "1", and a small gap below it.
  It follows whichever item is on top while moving.
- Top star: a pastel Lucide star (butter fill, deeper butter outline `--color-butter-deep`)
  sits with the rank number 1: "★ 1" on the card's rank tab and in the dialog's number
  column. One rule everywhere: star = rank 1, in the spot people scan for rank, in any
  view. The star is hidden from screen readers, which hear "Rank 1 of 8" in the item's
  heading
  (DESIGN.md §4: no meaningless icons).
- Rank tab: removed the extra label from the top item's rank tab, so every tab is just the rank
  ("★ 1" for the top item). In the full ranking view the top panel's place and size mark it
  too. Under a filter or another sort, the star and the 1 mark it.
- Voice: headings and labels use "My", matching "My *wishlist*", so they read as one voice
  (consistency and standards): "My *ranking*" (dialog title). Rank 1 has no
  label of its own: the ★, the top spot and the top panel already mark it (aesthetic and
  minimalist design). Messages
  where the app talks to the user keep "your": toasts ("AirPods is now your top item."), the dialog subtitle
  ("Put the items you want most at the top."), errors and prompts.
- Minimal top card (Dec 6): removed the top card's heading and its ⓘ hint, the label above
  the other cards, and the note in the dialog's top row and the screen reader text. Rank 1
  already says it (★ 1, top spot, top panel), so the labels repeated it (aesthetic and
  minimalist design). A 2rem gap under the top card replaces the space the label took.
- Top item wording (Dec 6): the app no longer gives rank 1 a special name beyond "top item",
  the one the user wants most. Toasts say "… is now your top item.", the dialog subtitle says
  "Put the items you want most at the top.", and the empty states say "Add your first item
  to start your wishlist." / "Your wishlist is empty." In the code, the progress component,
  its percent helper, the star and their classes became `PriceProgress`, `pricePercent`,
  `TopStar` and `price-progress-*` / `top-star` / `rank-row-top`.
- Handle tooltip: hovering a ≡ handle shows "Drag to reorder". Astryx draws the handle without
  one, so a small component attaches Astryx's `useTooltip` to it (the row's last button).

## Step 9 results (accessibility and polish)

Checked with Playwright in headless Chrome, with axe-core 4.14 (WCAG 2.0–2.2 A/AA and best practices).

- **axe:** no issues on the wishlist page, the filtered view, the Rank items dialog, and the
  Edit dialog at 1280px, or the page and the Rank items dialog at 375px.
- **Keyboard:** every control on the page and in the Rank items dialog can be reached with
  Tab and shows a visible focus ring. (The sort menu draws its ring on the outer pill.)
- **Focus return:** closing Rank items goes back to Rank items. Closing Edit goes back to
  that item's Edit button. Saving a ranking goes back to Rank items.
- **Tap targets (touch screen):** reorder handles and Move to top are 44×44. Rank items,
  the dialog's ✕, Cancel and Save ranking look 32–36px tall, but Astryx grows their tap
  area to 44px on touch screens.
- **Contrast** (needs 4.5:1 for text, 3:1 for the heading and focus ring): rank tab number
  4.7:1, top item name and price 13.1:1, dialog numbers 14.5:1, dialog hint 7.2:1, focus ring
  on the top panel 7.6:1. All pass.
- **Reduced motion:** the save glow doesn't animate, a new card jumps into view instead of
  scrolling smoothly, and Astryx turns off row motion in the dialog.
- `npm run lint` and `npm run build` pass.

Known, not changed:
- **Esc and tooltips:** when a button with a tooltip is focused by keyboard (like ✕ or
  Move to top), the first Esc closes the tooltip and the second closes the dialog. This is
  standard Astryx behavior (WCAG 1.4.13 asks for Esc to dismiss tooltips). The Add/Edit
  dialog works the same way.
- **From the items feature:** the sort menu is 32px tall and the account button is 40×40.
  Both pass WCAG 2.2 AA (24px minimum) but are under this plan's 44px.

## Known issues (from code review, not fixed)

Left on purpose to keep the scope small before Dec 8. Each one is rare or has no effect today.

1. **Two tabs at the same moment can tie two positions.** `PUT /order` locks only the active
   items. If another tab restores a deleted item (Undo) or adds one while the save runs, that
   item can end up with the same `position` as another item, and the older item sorts first.
   Proper fix: lock the user's row (`SELECT … FROM users WHERE id = $1 FOR UPDATE`) in
   `PUT /order`, `POST /` and restore, and have restore take a free position. Not done: it
   touches three routes and needs two tabs acting within the same instant.
2. **An item restored while the ranking dialog is open isn't shown in it.** Only possible if a
   delete fails slowly while the dialog is open. Save then shows "Your wishlist changed since
   you opened this. Here's the latest order." and reloads, so the app recovers.
3. **Focus after Move to top assumes the reorder handle is the last button in its row.**
   True for the installed Astryx version (checked in the browser). If Astryx changes its row
   markup, focus could land elsewhere. `reorderable.start(id)` would avoid this, but it also
   turns on reorder mode, which changes behavior.
4. **From the items feature:** a link of 2,045+ characters typed without `https://` gets a
   misleading server error ("Enter a link that is a web address"), because adding `https://`
   pushes it over the 2,048-character limit. Fix: check the length after adding `https://`.

Fixed after the second review:
- A glow set for a card the category tab hid could play much later and scroll the page when
  switching tabs. Switching tabs now clears any pending glow.
- Closing the ranking dialog returned focus to Rank items with a scroll that could interrupt
  the top card scrolling into view. It now uses `preventScroll`, like the add/edit form.

## Status

All 9 steps built. Steps 4–9 were checked with Playwright in headless Chrome at
1280px and 375px, with axe-core for step 9. Not yet checked: a real phone (especially
press-and-hold drag in Rank items), Safari, and a screen reader (VoiceOver).
