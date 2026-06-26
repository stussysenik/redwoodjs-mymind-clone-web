# Proposal: MyMind Clone Architecture

## Objective
Build a "MyMind clone" – a highly visual, masonry-style bookmarking and asset management tool. It should allow users to save links, images, and notes, and view them in a dynamic, responsive grid.

## Assumptions & Tech Stack Decisions
Based on the project's monorepo setup, we are proceeding with the following architecture:

1. **Frontend App**: `apps/next-app`
   - We will use the Next.js app as the primary web client for the MyMind clone. (If `nuxt-app` or `redwood-app` is preferred, please update this section).
2. **Styling**: `UnoCSS` (with unified presets)
   - Instead of CVA, we will build a universal UnoCSS preset. This ensures our design system tokens are completely portable and can be shared across Next.js, Nuxt.js, and RedwoodJS if needed in the future.
3. **Animations**: `GSAP`
   - We will use GSAP's `step` functions and timeline orchestration to handle the complex loading states and masonry grid transitions (giving it that premium, dynamic "MyMind" feel).
4. **Backend/Database**: `Convex Cloud`
   - Convex will serve as the real-time database to sync items (bookmarks, notes, images) instantly to the client.
5. **Workflows**: `Temporal.io`
   - Temporal will handle asynchronous background tasks:
     - Scraping metadata from saved URLs.
     - Performing OCR or AI auto-tagging on uploaded images.

## Open Questions for the User
Please review the above decisions. If you agree, mark this proposal as approved. If you want to change any of the assumptions (e.g., switch the frontend to Nuxt, or use CVA instead of pure UnoCSS presets), please edit this document.

## Success Criteria
- [ ] Next.js app is configured with Convex Cloud.
- [ ] UnoCSS preset is defined and applied.
- [ ] A basic GSAP-animated masonry grid is rendering mocked data.
- [ ] Temporal is wired up to receive background jobs from the Next.js app.
