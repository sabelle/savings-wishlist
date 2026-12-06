## Design Decisions

### Heuristic Evaluation
- In our initial prototype, users could create multiple wishlists and categorize items in every wishlist. During heuristic evaluation, we realized this was overkill for a single user. To keep the design minimal, we simplified it to one main wishlist, with categories acting as subwishlists for further organization.
- We initially labeled the #1 ranked item as the user "goal". During heuristic evaluation, classmates said this was confusing, since every item on a wishlist is something a user wants. The word didn’t match how users think about their wishlist, so we removed the goal label.
- In our initial prototype, we referred to the passed-on value as money "earned", in the spirit of girl math terminology. By showing the listed value of items users pass on as money "earned", we thought this would help visually illustrate a user’s decisions and make saving money more engaging. During heuristic evaluation, we realized this was misleading, since users aren't actually earning money. We renamed it "passed-on value" and added an info tip to explain that it's based on listed prices, not actual savings.

### UX, UI, Responsiveness
- To help users recover from errors, the add item form explains in plain language what’s missing and how to fix it. To prevent errors before they happen, we added a live preview of the card. For example, if the image link is broken, users see it right away and can fix it before saving.
- To support flexibility and efficiency, "Rank items" gives users three ways to reorder: drag items, use the arrow to move an item straight to the top, or use keyboard arrow keys. This makes ranking quick on a phone, laptop, or with just keyboard shorcuts.
- To keep users informed, each item shows a countdown. When the wait ends, it changes to a "Ready to decide" button and a banner appears at the top, so users don't have to keep checking. Each decision option says what will happen before users choose, and "Not sure yet" lets users wait 3, 7, 14, or 30 more days, so they're never forced to decide.
- If users make a mistake, like marking the wrong item as bought, "Move back" in the History tab lets users undo it. We added this to give users control and freedom, since a mistake shouldn't be permanent. The item returns to its place on the user's wishlist and the totals update.
- To keep the design minimal, we simplified the top item card. It used to have a hint, a long progress sentence, and a note about passed-on value, all competing for attention. We cut the text down to the essentials and moved the details about passed-on value into an info tip, so users see their progress at a glance and can open the explanation only if they need it.
- To support responsiveness, we designed the layout to adapt to phones. On small screens, main actions like "Add item" stretch to full width so they're easy to tap, and items stay in a two-column grid so users can still see several at a glance.

**Examples**

Top item card **before** design changes:
<img width="991" height="481" alt="Top item card before design changes" src="https://github.com/user-attachments/assets/94f28307-fdb3-479e-aa32-0d4f9e39c050" />
Top item card **after** design changes:
<img width="980" height="373" alt="Top item card after design changes" src="https://github.com/user-attachments/assets/0959b5d1-ac3d-4160-888f-8d7a9fda9fe6" />

**Small screen view**
| Wishlist | Summary | History |
|---|---|---|
| <img width="450" height="770" alt="Wishlist on mobile" src="https://github.com/user-attachments/assets/e35bf702-fdff-482e-924c-3b05e64ea887" /> | <img width="450" height="770" alt="Summary on mobile" src="https://github.com/user-attachments/assets/6c006ede-fd2f-4411-aea8-58fba303518a" /> | <img width="450" height="770" alt="History on mobile" src="https://github.com/user-attachments/assets/c9a9b6ca-2c8c-42ce-84c5-3c309c8156eb" /> |


