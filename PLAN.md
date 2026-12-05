# Plan: Wishlist items (add, edit, delete, browse)

Users can add, edit, delete, and browse wishlist items. Each item has a name,
price, link, image, category, and date added (set automatically).

## Decisions

- Image is an image URL, not an upload. Missing or broken images show a letter placeholder.
- Categories are a fixed list: Clothes, Shoes, Bags, Beauty, Tech, Home, Books & media, Sports & outdoors, Toys & games, Other.
- Only name and price are required. Category defaults to "Other". $0 is allowed.
- Delete uses undo (a toast), not a confirm dialog.
- No auto-fill from the link. (Future work.)
- USD only.
- Heuristic evaluation feedback for this area: none yet.

## 1. What exists

- Pages: sign in, sign up, home ("My wishlist", empty), account.
- Backend: Express, `/api/auth` with cookie sessions. Postgres with `users` and `auth_sessions`.
- Colors: cream `#fdf9ee`, surface `#fffcf4`, ink `#252620`, secondary `#5b5549`,
  cobalt `#193bbb`, butter `#f8e492`, tan border `#d5ccba`, error `#a8202b`.
- Type: Georgia serif headings, weight 400, tight tracking. Italic "wishlist" with a butter underline.
- Sections use a cobalt top rule and a tan bottom rule instead of boxes. Small radii.
- Astryx `Button` (`primary`, `lg`, 44px tall), `TextInput` (`lg`, full width, label above).
- Loading: `Spinner` with a label. Errors: `Banner` with `role="alert"`, plus Retry.

Inconsistencies this feature fixes:

1. Nav says "Home" but the page says "My wishlist". Rename the link to "Wishlist".
2. The empty state has no action. Add an "Add item" button.
3. Focus styles only exist on a few links. Every new control gets a visible focus style.
4. No success feedback pattern exists. Toasts become the pattern.

## 2. The user

A college student or young adult on a budget who shops online often.

- Adding: usually on a phone, in the moment. It must take under 30 seconds.
- Browsing: later, with more time. They compare, update prices, delete what they no longer want.

## 3. The experience

### Add
1. Tap **Add item**. The form opens with focus in Name.
2. Type name and price. The rest is optional.
3. Tap **Add to wishlist**. The form closes, the item shows first with a short butter glow, and a toast says "Added to your wishlist."

- Saving: button spinner, no double submit.
- Server error: banner inside the form. Typed data is kept.
- Link: `www.shop.com` becomes `https://www.shop.com`. Other bad input gets a field error.
- Image URL shows a live preview. A broken image shows a hint but does not block saving.
- Clicking outside does not close the form. Closing with changes asks "Discard this item?"

### Edit
Pencil on a card opens the same form, filled in, titled "Edit item". Date added
shows as read-only text. Save closes the form, the card glows, and a toast says "Changes saved."

### Delete
Trash on a card removes it right away. A toast says "Deleted 'Name'." with **Undo**
for about 6 seconds. Undo puts it back in the same spot. If the delete fails, the
item comes back and a toast says "Couldn't delete that. Try again."

### Browse
- Grid of cards with no boxes. Each shows: square image, name (2 lines max), price, "Category · Added Dec 3", then actions (store link, edit, delete).
- Category tabs with counts. Only categories in use appear. If a filtered category becomes empty, switch to All.
- Sort: Newest first (default), Oldest first, Price: low to high, Price: high to low, Name A–Z.
- No search. Lists are small.
- Images use `object-fit: contain`. Missing or broken: first letter in italic serif, cobalt on butter.
- Prices: `$45`, `$19.99`, `$1,250`. `$0` shows "Free".
- Links show the domain only ("zara.com ↗"), cut off with an ellipsis if long.
- Dates: "Added Dec 3". Year only if not this year.
- States: loading spinner, load error with Try again, empty state, grid.

### Copy

| Where | Text |
|---|---|
| Nav link | Wishlist |
| Primary button | Add item |
| Form title | Add an item / Edit item |
| Fields | Name · Price · Category · Link (optional) · Image URL (optional) |
| Hints | Link: "The product page, so you can find it later." Image: "Right-click the product photo, then copy the image address." |
| Submit | Add to wishlist / Save changes |
| Discard | "Discard this item?" · "What you typed won't be saved." · Keep editing / Discard |
| Empty | "Nothing here yet." · "Saw something you want? Save it here and decide later." |
| Toasts | "Added to your wishlist." · "Changes saved." · "Deleted 'Name'." [Undo] |
| Field errors | "Add a name." · "Add a price." · "Enter a price of $0 or more." · "Enter a web address, like https://shop.com/item." |
| Image hint | "Couldn't load this image. We'll show a placeholder instead." |
| Server errors | "Couldn't save. Check your connection and try again." · "Couldn't load your wishlist." |

## 4. Layout

- Desktop: title and item count on the left, **Add item** on the right. Cobalt rule. Category tabs left, sort right. 4-column grid.
- Mobile (375px): Add item goes full width under the title. Tabs scroll sideways inside their own row. Sort gets its own line. 2-column grid. Store link becomes an icon button. Meta line shows the category only.
- Add/edit is a modal (Astryx `Dialog`), full screen on phones. It keeps the user on their list and one component serves add and edit. A side panel is a new pattern and is cramped on phones. A separate page adds navigation for a 5-field form.
- Hierarchy: 1) images, 2) name and price, 3) Add item, 4) filter and sort, 5) meta and actions.
- Components: existing `Button`, `TextInput`, `Banner`, `Spinner`. New from Astryx (already installed): `Dialog`, `AlertDialog`, `NumberInput`, `Selector`, `IconButton`, toasts. Lucide: Plus, Pencil, Trash2, ExternalLink. No new libraries.
- Accessibility: check contrast for AA. 2px cobalt focus outline. Filter tabs are buttons with `aria-pressed`. Focus returns to the opener. 44px tap targets. Visible labels with linked errors. Card images use `alt=""` because the name is right below. Toasts and filter changes are announced. Reduced motion turns off the glow.

## 5. Heuristics

| Design choice | Heuristic | Why |
|---|---|---|
| Spinners, button loading, toasts, glow, item counts | 1. Visibility of system status | The user always sees that something loaded, saved, or was deleted. |
| "Wishlist" nav, "zara.com ↗", "$45", "Added Dec 3" | 2. Match with the real world | Shopper words and formats, not database terms or raw URLs. |
| Undo delete, Cancel, discard prompt, Esc | 3. User control and freedom | Every action has an easy way back. |
| Same rules, buttons, banners as other pages; one form for add and edit | 4. Consistency and standards | Learn a pattern once, use it everywhere. |
| 2 required fields, auto `https://`, no negative price, image preview | 5. Error prevention | Common mistakes are stopped early. |
| Images, category counts, visible sort, pre-filled edit form | 6. Recognition over recall | Users see their options instead of remembering them. |
| Quick 2-field add, Enter to submit, sort and filter | 7. Flexibility and efficiency | Fast capture, more tools for browsing. |
| No search, no boxed cards, only used categories | 8. Minimalist design | Every element has a job. |
| Plain errors that say how to fix, data kept | 9. Recover from errors | Errors explain the next step and nothing is lost. |
| Field hints for link and image | 10. Help and documentation | Help sits where it is needed. |

No evaluation feedback yet. Plan: run a short heuristic evaluation once built,
fix one or two issues, and keep before/after screenshots for the video.

## 6. Build plan

### Backend

`backend/src/db/items.sql`:

```sql
CREATE TABLE IF NOT EXISTS items (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  price_cents integer NOT NULL CHECK (price_cents >= 0),
  link text,
  image_url text,
  category text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS items_user_id_idx ON items (user_id);
```

`init-items.js` copies `init-auth.js`. Script: `npm run db:init:items`.
(Other option: one `init.js` that runs every `.sql` file.)

`backend/src/features/auth/session.js`: `hashToken`, `readSessionHash`, and
`requireAuth` (sets `req.user` or replies 401). `auth.routes.js` imports them.

`backend/src/features/items/items.routes.js`, mounted at `/api/items`, all behind `requireAuth`:

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/items` | none | 200 `{ items }`, newest first | 401 |
| POST | `/api/items` | `{ name, priceCents, link, imageUrl, category }` | 201 `{ item }` | 400, 401 |
| PUT | `/api/items/:id` | same as POST | 200 `{ item }` | 400, 401, 404 |
| DELETE | `/api/items/:id` | none | 204 | 401, 404 |

- Item shape: `{ id, name, priceCents, link, imageUrl, category, createdAt }`.
- PUT replaces the whole item. (Other option: PATCH.)
- Every query has `AND user_id = $n`. Other users' items and non-numeric ids return 404.
- `validateItem(body)`: name 1–120 chars; price whole cents 0–10,000,000; link and image optional `http(s)` URLs up to 2048 chars; category in the list.
- The category list is written in both backend and frontend. (Other option: `GET /api/categories`.)

### Frontend

| File | Job |
|---|---|
| `features/items/itemsApi.js` | `listItems`, `createItem`, `updateItem`, `deleteItem` |
| `features/home/HomePage.jsx` | Loads items, holds list, filter, sort, form and highlight state, delete with undo, page states |
| `features/items/ItemCard.jsx` | One card, plus `formatPrice`, `formatAddedDate`, `getHostname` |
| `features/items/ItemForm.jsx` | Add/edit dialog, validation, discard prompt. Exports `CATEGORIES`. |

- Filter and sort run in the browser. (Other option: query params.)
- Delete with undo: remove from the list, show a toast with Undo, and call DELETE when the toast hides unless Undo was pressed. Closing the tab within ~6 seconds keeps the item. (Other option: a `deleted_at` column.)

### Steps

| # | Step | Test |
|---|---|---|
| 1 | `items.sql`, `init-items.js`, npm script, README | Run the script. `\d items` shows the table. |
| 2 | `session.js` with `requireAuth`; auth routes use it | Sign in, refresh, sign out still work. |
| 3 | `items.routes.js`, mounted in `app.js` | curl: 401 without cookie; CRUD works; bad price is 400; other user's item is 404. |
| 4 | `itemsApi.js`; HomePage loading, error, empty, plain list; nav "Wishlist" | Add with curl, see it in the browser. Stop the backend, see the error. |
| 5 | `ItemCard` design, grid CSS, image fallbacks, formatting | Long name, $0, $1,250, broken image. Check 375px and desktop. |
| 6 | `ItemForm` add: validation, `https://`, preview, saving, error, toast, glow | Add with name and price only. Submit empty. Stop backend and submit. |
| 7 | Edit with the same form; discard prompt | Edit and save. Type, press Esc, see the prompt. |
| 8 | Delete with undo | Delete then Undo. Delete, wait, refresh: gone. |
| 9 | Category tabs, sort, filter announcement | Switch filters and sorts. Empty a filtered category. |
| 10 | Focus, contrast, reduced motion, lint, build | Keyboard through the page. |

## Plan changes

(Changes made while building are listed here with the reason.)

- Step 2: Added `findSessionUser` to `session.js`. `/me` and `requireAuth` need the same query, so it lives in one place.
- Step 5: Item names use the body font, not the serif. Two serif lines (name and price) competed; now the price stands out.
- Step 5: Icon buttons get a CSS class for a 44px size. Astryx `lg` is only 36px.
- Step 6: Price uses `TextInput` with a decimal keyboard, not `NumberInput`. `NumberInput` only updates on blur, which made submit checks harder. Parsing a string is simpler and also accepts "$1,250".
- Step 6: Added `features/items/itemFormat.js` for `formatPrice` and `formatAddedDate`. The lint rule for fast refresh does not allow component files to export plain functions, and both the card and the form need the date format.
- Step 6: When the form opens, focus goes to the dialog title, not Name. Astryx does this so screen readers hear the title first. Name is one Tab away.
- Step 6: The empty state has no second Add button. The header Add item button sits right above it, and two identical buttons on one screen add noise.
- Step 6: Removed the "Linen shirt" placeholder from Name. In the screenshot it looked like a filled-in value.
- Step 6: The link `https://` is added when saving, not on blur. Astryx `TextInput` has no blur callback.
- Step 9: Added `features/items/ItemToolbar.jsx` (category tabs and sort) so `HomePage` stays readable, and `features/items/categories.js` because the form and the tabs both need the category list.
- Step 9: Category tabs are plain buttons styled like the nav links, not an Astryx component, so they match the navbar.
- Step 7: `HomePage` remembers which button opened the form and focuses it again when the form closes. The form is removed from the page when closed, so Astryx can't return focus by itself.
- Step 10: Deleting a card moves keyboard focus to the next card (or the previous one, or Add item). Without this, focus was lost when the delete button disappeared.
- After code review: delete now uses a `deleted_at` column. DELETE marks the item right away and `POST /api/items/:id/restore` undoes it. The old way only sent DELETE when the toast closed, so reloading, closing the tab, or signing out within 6 seconds brought the item back. Undo toasts also close when the wishlist page closes.
- After code review: any 401 from the items API returns the app to sign-in with "Your session ended. Sign in again." Before, an expired session left the wishlist stuck on an error that Try again could not fix.
- Categories: "Shoes & bags" is now two categories, "Shoes" and "Bags" (10 in total). Existing "Shoes & bags" items moved to "Shoes" through `npm run db:init:items`.

- Edit form: the "Added" date moved from under the dialog title into the preview's meta
  line ("Clothes · Added Dec 3"), the same place as on the card. Under the title it read as
  a note about the dialog. The add form's preview says "Added today". Screen readers still
  hear the date in edit mode. Dialog titles now line up with the content below (Astryx
  padded the header 16px more than the body); this applies to every dialog.

## Status

All 10 steps are built. Checked with Playwright in headless Chrome at 1280px and 375px.
Not yet checked: a real phone, Safari, and a screen reader.
