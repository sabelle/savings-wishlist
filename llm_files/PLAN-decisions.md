# Plan: Purchase decisions (waiting period, decide, history, top item progress)

New items wait 14 days. When the wait is over, the app asks "Worth the wait?" The user
records that they bought it, passes on it, or waits longer. Passed-on value is compared
with the top item's price. Every decision is kept in a History page and can be undone.

Built on top of `wishlist-items` (items and ranking). It ports the decision work from
the `track_purchase_decisions` branch onto that code.

## Decisions

- **Wording: "passed-on value", not "money earned".** It matches PLAN-ranking.md and
  DESIGN.md §11. Every passed-on total has a note nearby: "Based on the listed prices of
  items you decided not to buy. It isn't actual savings." On the top card it is an info tip
  (the ⓘ after the total) to keep the card minimal; on History it stays as visible text.
- **Bought and passed items move to a new History page** (`/history`, "History" in the navbar).
  The wishlist page only shows items still being considered, so the ranking code keeps
  working as before: `items[0]` is still the top item.
- **Decide sits in a new row on each card**, not as a fourth icon button. A card at 375px
  has no room for a fourth 44px button (PLAN-ranking.md, conflict 3). The row says
  "9 days left · Decide", or turns into a butter "Ready to decide" button.
- **Users can decide early.** DESIGN.md asks for this ("record purchases that occur before
  the waiting period ends"). The dialog says how many days are left.
- **Wait longer: 3, 7, 14 or 30 days.** The wait restarts from today.
- **Decided items can't be edited.** They can be moved back to the wishlist. The price is
  saved at decision time, so edits would not change totals anyway (DESIGN.md §11).
- **Decided items leave the ranking but keep their position.** Undo (or Move back) puts
  the item back in its old place if no other item has taken that place, otherwise at the bottom.
  Two items never share a rank.
- Existing items start their wait from the day they were added.

## Ranking and top item rules (from PLAN-ranking.md "Later")

- Bought or passed top item: the next item moves up to rank 1, its card glows, and the toast
  says "… is now your top item.".
- Only decided items left: "Your wishlist is empty. Add something you're thinking about buying. Your
  decisions are in History."
- Passing on any other item: the toast says how far that goes toward the top item's price
  ("That's 48% of your top item's price." or "That reaches your top item's price.").
- Top item progress: at 100% and over the bar stays full and green, and its label says "Reached"
  instead of a percent like 197%, which reads like a bug on a full bar. "$134 passed on" below
  still shows how far past it is, followed by "Your passed-on value has reached this item's
  price." It never says the user can afford the item. A free top item says there is nothing to track.

## Build

### Backend

- `items.sql` adds `status` (considering, purchased, passed), `wait_started_at`, `wait_until`,
  `decided_at`, and `decided_price_cents` with `ADD COLUMN IF NOT EXISTS`, so
  `npm run db:init:items` upgrades existing databases.
- `items.routes.js`:

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/items` | none | 200 `{ items }`, considering only, by rank | 401 |
| GET | `/api/items/decided` | none | 200 `{ items }`, newest decision first | 401 |
| POST | `/api/items/:id/decision` | `{ decision: 'purchased' \| 'passed' }` or `{ decision: 'wait', days }` | 200 `{ item }` | 400, 401, 404 |
| POST | `/api/items/:id/move-back` | `{}` | 200 `{ item }` | 401, 404 |

  `POST /`, `PUT /order` and `PUT /:id` now only count or change considering items.
- `seed-demo-items.js` and `npm run db:seed:demo -- you@example.com` load sample items.

### Frontend

| File | Job |
|---|---|
| `items/decisions.js` | `waitInfo`, `WAIT_OPTIONS`, totals, `pricePercent`, and the toast text `priceProgressText` |
| `items/useNow.js` | The current time, refreshed every minute |
| `items/ItemCard.jsx` | Wait row with Decide or Ready to decide. The top card shows `PriceProgress`. |
| `items/PriceProgress.jsx` | Passed-on value compared with the top item's price, plus the "not actual savings" info tip |
| `items/DecisionDialog.jsx` | "Worth the wait?": I bought it / I'll pass on it / Not sure yet |
| `home/HomePage.jsx` | Loads decided items too. Ready note. Decision toasts with Undo. "Your wishlist is empty". Total listed value in the header. |
| `history/HistoryPage.jsx` | Passed-on value and spent totals, filter (All, Passed on, Bought), Move back |

## Heuristics

| Design choice | Heuristic | Why |
|---|---|---|
| "9 days left" on every card, ready note, toasts, top card glow | 1. Visibility of system status | Users see where each wait stands and what each decision changed. |
| "I bought it", "I'll pass on it", "Not sure yet" | 2. Match with the real world | The words people use, not "status: purchased". |
| Undo after a decision, Move back in History, decide early | 3. User control and freedom | No decision is final, and no one is made to wait. |
| Same toasts, Undo, tabs, rules and dialogs as the rest of the app | 4. Consistency and standards | Decisions feel like part of the same app. |
| The dialog shows what each choice adds and whether the top item changes | 5. Error prevention | Users know the result before choosing. |
| Price and rank shown in the dialog | 6. Recognition over recall | The user doesn't have to remember why they wanted it. |
| "Start with the top one" in the ready note, filters in History | 7. Flexibility and efficiency | Quick path for ready items, filters for browsing. |
| History has two totals and one line per decision, no charts | 8. Minimalist design | DESIGN.md: a journal, not a dashboard. |
| Errors stay in the dialog with the choice still available | 9. Recover from errors | Nothing is lost when a save fails. |
| "Not actual savings" note beside every passed-on total (an info tip on the top card) | 10. Help and documentation; 8. Aesthetic and minimalist design | Explains the playful number where it appears, without crowding the top card. |

## Plan changes

- Days left is capped at the length of the wait. The page clock updates once a minute, so a
  wait that just started (or a new item) showed one day too many.
- The decide button stays the same element when "Ready to decide" turns into "Decide", so
  keyboard focus stays on it after choosing "Not sure yet".

## Status

Built and checked with Playwright in headless Chrome at 1280px and 375px, with axe-core 4
(WCAG 2.0–2.2 A/AA and best practices): no issues on the wishlist page, the decision
dialog, and History. `npm run lint` and `npm run build` pass.

Flows checked: pass on the top item (new top item toast, glow, focus on the next card), Undo
(it returns to #1), wait 3 more days ("3 days left", focus stays), buy early, Rank items
lists only wishlist items, Move back from History, filters, and "Your wishlist is empty".

Not yet checked: a real phone, Safari, and a screen reader.

Known, not changed:
- The navbar wraps onto two lines at 375px now that it has two links. It still works,
  and every link is 44px tall.
- Two tabs open at once can still tie positions, as noted in PLAN-ranking.md (known issue 1).
  Move back checks for a free position, which avoids this in normal use.
