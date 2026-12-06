# Girl Math Wishlist — Design Protocol

This document defines the visual direction, user experience principles, and design quality standards for Girl Math Wishlist. All AI design and coding agents must read and follow it before creating, modifying, or reviewing any user-facing interface.

The protocol establishes a shared design language rather than a rigid component specification. Agents are expected to exercise design judgment within these guidelines.

## 1. Product Vision

Girl Math Wishlist is a personal wishlist and intentional spending application for college students and young adults. It helps users organize things they want, reconsider purchases through a waiting period, prioritize meaningful items, and recognize the cumulative listed value of purchases they decide not to make.

The application should feel like a curated shopping collection combined with a personal journal and a contemporary lifestyle app. It should not feel like a traditional budgeting dashboard, enterprise management tool, or conventional e-commerce platform designed to maximize purchases.

The core emotional experience is satisfaction through intentional decision-making rather than acquisition.

**Guiding principle: Design a shopping application that encourages people to buy less, rather than a budgeting application decorated to look like a shopping application.**

## 2. Art Direction — Playful Editorial

Adopt a playful editorial aesthetic inspired by independent fashion brands, contemporary lifestyle publications, boutique e-commerce experiences, and modern stationery design.

The application should feel:

- Youthful and expressive, without being childish.
- Editorial and curated, rather than corporate or institutional.
- Feminine-leaning, without relying on gender stereotypes.
- Clean and restrained, without being sterile or visually generic.
- Personal and approachable, while remaining polished and sophisticated.
- Playful through thoughtful design decisions, rather than excessive decoration.

Establish personality through confident typography, unexpected but harmonious color combinations, intentional compositions, product imagery, and understated humor. The interface should feel art-directed rather than assembled from a collection of prebuilt components.

### Visual References

Use the following brands as references for art direction, not as templates to reproduce:

- [BAGGU](https://www.baggu.com/) — colorful minimalism, product-focused layouts, and an approachable visual identity.
- [Papier](https://www.papier.com/) — expressive typography, contemporary stationery, and a personal, tactile quality.
- [Lisa Says Gah](https://lisasaysgah.com/) — youthful fashion editorial design, distinctive imagery, and informal brand personality.
- [Gohar World](https://gohar.world/) — unconventional composition, understated humor, and editorial restraint.
- [ban.do](https://www.bando.com/) — retro graphic design influences and playful color combinations, used selectively.

The preferred combination is BAGGU's product-focused simplicity, Papier's expressive typography, and a butter yellow–cobalt blue color direction. Interpret these influences independently. Do not copy another brand's assets, layouts, or visual identity directly.

## 3. Visual Language

### Color

Favor a warm cream or off-white foundation with butter yellow and cobalt blue as the principal expressive accents. Dark ink or charcoal can provide a neutral anchor for readable text, while softer supporting tones may be introduced where appropriate.

The palette should feel fresh, confident, slightly retro, and contemporary. Use color intentionally to establish hierarchy, identify actions, and distinguish meaningful states. Keep functional areas calm enough that product images remain visually prominent.

Avoid burgundy, generic technology-oriented purple-to-blue gradients, overly saturated pink palettes, and excessive reliance on pastel colors as a substitute for personality.

Exact colors and their application are left to the implementing agent. Establish a coherent palette and maintain it across the application. Verify contrast rather than assuming every brand-color combination is accessible.

### Typography

Treat typography as a central part of the visual identity. Consider pairing an expressive editorial typeface with a highly readable interface typeface. Serif, italic, or distinctive display typography can introduce personality in selected headings and summaries, while functional text should remain clear and efficient.

Use differences in scale, weight, alignment, and placement to create hierarchy. Avoid oversized headings that consume useful screen space, excessive font variation, and decorative typography that interferes with comprehension.

Choose a coherent type system and reuse it throughout the application. No specific font family or fixed type scale is mandated.

### Composition and Space

Treat each screen as a cohesive composition rather than a collection of independent widgets. Use alignment, spacing, visual rhythm, contrast, and dividers to establish relationships between information.

Editorial asymmetry, varying content scales, and flat areas of color may be appropriate when they support the purpose of a screen. Maintain predictable organization for repeated content and essential interactions.

Use whitespace deliberately. Minimalism should not result in sparse, inefficient layouts, and visual richness should not result in clutter.

### Imagery

Wishlist items are inherently visual. Let product photography contribute personality and variety, and make images useful for recognition and comparison.

Preserve the integrity of user-provided product imagery. Support missing images and inconsistent source photography gracefully, without substituting unrelated stock photos or invented products.

Avoid generic illustrations, decorative imagery, and visual assets that do not support the product experience.

## 4. Avoid Generic AI-Generated Design

The application must not resemble a generic AI-generated website, an interchangeable SaaS dashboard, or an unmodified component-library demonstration.

Avoid defaulting to:

- Purple-to-blue gradients, glowing effects, glassmorphism, and decorative background blobs.
- Repetitive grids of identical metric cards or unnecessary bento layouts.
- Placing every piece of information inside a separate bordered or elevated container.
- Excessive rounded corners, pill-shaped controls, badges, chips, and drop shadows.
- Generic illustrations, meaningless icons, decorative sparkles, and excessive emojis.
- Oversized marketing headlines, generic welcome messages, and redundant explanatory text on functional screens.
- Identical layout structures across pages that serve different purposes.
- Default component-library styling without thoughtful adaptation.
- Fabricated activity, artificial analytics, or decorative controls that do not work.

Cards, grids, rounded corners, and conventional UI patterns are not inherently prohibited. Use them when justified by the content or interaction rather than treating them as defaults.

Do not attempt to make a screen distinctive by adding more decoration. Distinctiveness should come from the quality of its typography, composition, visual hierarchy, imagery, and product-specific details.

A useful test: if the interface could be rebranded as an unrelated application by changing only the logo and text, the design is probably too generic.

## 5. Product-Specific Visual Identity

Develop a recognizable visual identity from the application's actual purpose. Explore motifs associated with curated shopping collections, personal journals, shopping receipts, editorial rankings, the passage of time, and personal milestones.

These motifs might appear as numbered wishlist priorities, receipt-inspired decision summaries, understated journal annotations, or a visually prominent top-ranked item. Use such ideas selectively and only where they improve communication or reinforce the brand.

The contrast between wanting something and deciding whether it is worth purchasing should be central to the experience.

Do not turn the application into a literal scrapbook, receipt simulator, or novelty game. Keep the functional interface contemporary, clear, and efficient.

## 6. Information Hierarchy and Usability

Every screen must have a clearly identifiable primary purpose. Determine what the user is trying to accomplish and organize the interface around that task.

- Make the most important information and primary actions immediately recognizable.
- Keep secondary actions accessible without letting them compete for attention.
- Use progressive disclosure when it helps users manage complex or infrequently used information.
- Keep common tasks efficient; avoid unnecessary navigation, confirmations, and modal dialogs.
- Use predictable navigation and interaction patterns throughout the application.
- Design for realistic content and behavior, not only ideal demonstration scenarios.

Playfulness should enhance the experience, never obscure functionality. Users should not need to interpret a joke or metaphor to understand an important control.

## 7. Core Application Experiences

The following describes the intended experience of the major features, not mandatory page layouts. Follow the project requirements and existing application architecture when determining how these experiences are organized.

### Overview

The overview should communicate the user's progress toward intentional spending. Emphasize the cumulative listed value of passed-on items, the top-ranked wishlist item, and items ready for reconsideration.

Present active wishlist value, purchased spending, and the number of passed-on items in a clear and appropriately prioritized manner. The overview should feel like the opening of a personal journal, not a financial analytics dashboard. Avoid charts and additional metrics that do not improve understanding.

### Wishlist

The wishlist should feel like a personally curated collection rather than a database table. Users must be able to add, edit, delete, browse, compare, rank, and filter items by category.

Make item images, names, prices, priority rankings, and waiting-period information easy to understand together. Support both casual browsing and efficient management. Make the highest-ranked active item recognizable as the user's top priority without exaggerated visual treatments.

When alternative sorting or filtering is available, distinguish the displayed order from the user's stored priority ranking. Provide an accessible alternative to any drag-and-drop ranking interaction.

### Add and Edit Items

Make adding and managing wishlist items straightforward. Support the required item details: name, price, link, image, category, and date added, with the date recorded automatically where appropriate.

Clearly distinguish required and optional fields, provide useful validation, and preserve entered data when an operation fails. Do not introduce unnecessary steps or require elaborate information to save a simple wishlist item.

### Waiting Period and Reconsideration

The decision-making experience is a defining feature of the application. New items begin with a waiting period, such as 14 days, according to the product requirements.

Clearly communicate when an item will be ready for reconsideration and when its waiting period has ended. Treat readiness as useful information rather than artificial urgency.

When an item is ready, invite the user to reflect on whether they still want it. Make the available decisions easy to understand: record a purchase, pass on the item, or extend the waiting period. Users should also be able to record purchases that occur before the waiting period ends.

Avoid manipulating the user toward a particular decision or making a legitimate choice artificially difficult. Allow users to correct accidental decisions.

### Decision History

Purchased and passed-on items should form a meaningful personal record. Make each decision's item, monetary value, and date easy to understand, as well as the relevant cumulative totals.

The history can draw on journal or receipt conventions without becoming an administrative interface. Use restrained, satisfying feedback to acknowledge decisions rather than excessive gamification.

### Top Item Progress

Connect the cumulative listed value of passed-on items to the highest-ranked active wishlist item. Show the relationship between that value and the item's price through a clear progress representation.

Make progress motivating without implying that the user has accumulated actual cash. Handle changed priorities, a top item that is bought or passed on, an empty wishlist, zero-priced items, and progress exceeding the item's price gracefully.

### Authentication and Account Management

Sign-up, login, and account management should be consistent with the rest of the application. Prioritize clarity, privacy, accessible forms, and straightforward recovery from errors.

Do not introduce generic illustrations, unnecessary marketing copy, or a separate visual identity for authentication screens. User wishlists and decision histories are private by default, as specified in the project proposal.

## 8. Brand Voice and Microcopy

The application's voice should be concise, conversational, lightly witty, and self-aware. The girl math concept provides an opportunity for personality, but humor should not interfere with usability or financial accuracy.

Examples of suitable language:

- “Want it. Or don't.”
- “Worth the wait?”
- “Still thinking about it.”
- “The little things add up.”
- “Good things are worth waiting for.”
- “Not everything needs to come home with you.”
- “A little less impulse. A little more intention.”
- “Make room for what matters.”

These are tonal references, not mandatory interface copy. Use editorial language selectively, and keep navigation, form labels, validation, errors, and important actions straightforward.

Avoid forced slang, motivational clichés, infantilizing language, excessive enthusiasm, and guilt-based messaging. Do not shame users for spending or imply that every purchase is irresponsible.

## 9. Interaction Design and Feedback

Interactions should feel responsive, predictable, and intentional. Use subtle motion and feedback where they clarify changes, such as reordering items, recording a decision, updating progress, or opening a dialog.

Avoid continuous decorative animation, exaggerated celebrations, effects that delay interactions, and transitions that cause unnecessary layout shifts. Respect reduced-motion preferences.

Provide meaningful feedback after important actions and appropriate recovery options for accidental actions or failed operations.

Every visible interactive element must serve a real purpose and function as expected. Do not ship decorative buttons, nonfunctional filters, or controls that imply unsupported capabilities.

## 10. Responsive Design and Accessibility

Treat mobile and desktop as equally important experiences. Adapt the layout to available space and user needs rather than merely shrinking or stacking a desktop composition.

Maintain readable typography, efficient navigation, accessible touch targets, and clear information hierarchy across screen sizes. Prevent horizontal page overflow and ensure that important actions remain accessible.

Target WCAG 2.2 AA. Verify sufficient color contrast, semantic markup, keyboard navigation, visible focus states, accessible form labels, meaningful image alternatives, appropriate dialog focus management, and accessible status and progress information.

Do not rely exclusively on color, hovering, or dragging to communicate information or complete a task. Visual sophistication must not come at the expense of accessibility or usability.

## 11. Financial Integrity and Ethical Design

The application's concept of money “earned” is a playful reference to the listed value of items the user decided not to purchase. It does not represent actual income, cash savings, or available funds.

Maintain clear distinctions between:

- **Active wishlist value:** the combined listed prices of items still under consideration.
- **Purchased spending:** the combined recorded monetary amounts of purchased items.
- **Passed-on value:** the combined recorded listed prices of items the user decided not to purchase.
- **Top item progress:** the relationship between the cumulative passed-on value and the top-ranked item's price.

Use concise explanatory language near relevant summaries, such as “Based on the listed prices of items you decided not to buy. This is not actual cash savings.”

Never imply that users can afford an item simply because the equivalent value of avoided purchases has reached its price. Do not present avoided spending as a bank balance or subtract it from recorded spending to create misleading financial totals.

Ensure that each item contributes only to the appropriate total, that summaries remain consistent with recorded decisions, and that historical values are not silently altered by unrelated edits. Treat waiting-period readiness independently from an item's purchase-decision status.

Do not introduce artificial scarcity, guilt-based notifications, shopping recommendations, or engagement mechanics that encourage unnecessary consumption. Support user autonomy and thoughtful purchasing decisions.

## 12. Consistency and Implementation

Maintain a coherent design system across the application. Establish reusable conventions for color, typography, spacing, layout, interaction states, and recurring interface elements. Centralize design tokens and reuse existing components where appropriate.

Use the project's existing architecture, dependencies, and frontend conventions unless a change is justified. Adapt any component library to the application's visual language rather than shipping its default appearance.

Do not introduce inconsistent styling because a page is being implemented independently. Preserve established design decisions unless a deliberate, application-wide revision is warranted.

Account for realistic application states, including empty collections, loading, errors, missing images, long product names, failed operations, and completed decisions. Do not hardcode sample financial totals or demonstration content into functional production screens.

Keep implementation proportionate to the scope of the project. Avoid overengineering and unnecessary dependencies for minor visual effects.

This protocol intentionally does not mandate exact component styling, font families, color values, spacing scales, corner radii, breakpoints, or page layouts. Establish these through thoughtful implementation and maintain consistency once chosen.

## 13. Workflow for AI Agents

Before implementing or modifying an interface:

1. Read this document and the relevant product requirements.
2. Inspect the existing application, shared components, and design tokens.
3. Identify the screen's primary user task and information hierarchy.
4. Reuse established design patterns where appropriate.
5. Make deliberate visual decisions that support the playful editorial direction.
6. Implement functional interactions and relevant application states.
7. Verify responsiveness, accessibility, data consistency, and visual coherence.
8. Review the rendered interface from the perspective of an actual user.

Do not blindly translate requirements into cards, buttons, and containers. Consider whether the composition and visual language suit this particular product, not merely whether the implementation is technically correct.

Do not redesign unrelated pages while implementing a feature. If an existing pattern conflicts with this protocol, address the inconsistency deliberately rather than introducing a competing pattern.

When reporting completion, identify significant design decisions, any departures from this protocol, and any checks that could not be performed. Do not claim that an interface was visually or functionally verified unless it was actually checked.

## 14. Design Quality Checklist

Before considering any interface complete, verify:

- [ ] The screen has a clear purpose and recognizable primary action.
- [ ] The most important information is immediately distinguishable.
- [ ] The design feels intentionally composed and specific to Girl Math Wishlist.
- [ ] The playful editorial identity is present without interfering with usability.
- [ ] Color, typography, spacing, and recurring patterns are consistent.
- [ ] Containers, imagery, icons, and decorative details have a clear purpose.
- [ ] All visible controls work as expected.
- [ ] Realistic content, empty states, loading states, and errors are accommodated.
- [ ] The interface works across mobile and desktop screen sizes.
- [ ] Accessibility requirements have been addressed and verified where possible.
- [ ] Financial summaries and top item progress are accurate and appropriately contextualized.
- [ ] The experience encourages thoughtful consumption without judgment or manipulation.
- [ ] The result does not resemble a generic AI-generated dashboard or an unmodified component-library template.

If a check fails, address the issue before treating the implementation as complete, or explicitly document the remaining limitation.

---

**Final standard:** The application should feel like a thoughtfully designed independent consumer product: youthful, expressive, personal, and distinctly playful editorial, while remaining practical enough for everyday use. When uncertain, prioritize usability, intentionality, consistency, and visual restraint over decoration.
