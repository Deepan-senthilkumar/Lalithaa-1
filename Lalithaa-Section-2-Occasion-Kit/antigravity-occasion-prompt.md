# Lalithaa Jewellery — Shop by Occasion

Update Section 2 of the existing React homepage. Inspect the current hero, Shop by Occasion, design tokens, dependencies and routes before editing. Keep this section immediately after the hero and before Shop by Category. Reuse the current editable heading, body, occasion labels, CTA and approved collection routes. Keep the current navy type, cream palette and narrow text column.

## Supplied assets
- `occasion-wedding.webp` is the default full-width scene with a diamond necklace draped over the travertine ledge.
- `occasion-groom.webp` is the matching scene with the groom jewellery.
- `occasion-engagement.webp` is the matching scene with the engagement ring.
- `occasion-foreground-lilies.webp` is a transparent decorative overlay.
- `occasion-design-reference.png` shows the intended desktop composition. Use the three WebP scenes for website rendering.

The WebP scenes contain the arch, ledge, jewellery and shadows as a single photographic layer. Use the whole scene for each tab. Starting crop: object-position center right on narrow sections. On desktop keep the left third quiet and readable and make sure the necklace drop stays visible. Avoid a dark overlay. If needed, use a short warm-ivory gradient only behind the text column. Keep headings and links in the DOM.

## Interaction
1. Mount with Wedding selected. Keep the original order Wedding, Groom, Engagement. Reuse existing catalog destinations. Preserve the current links if dedicated routes are absent.
2. On selection, crossfade the whole scene over about 220 ms. Keep panel and section geometry stable. Update the visible caption and CTA only using the project's real collection names and URLs. Decode the next image before switching. Handle fast repeated selection by applying only the latest selected state, and retain the previous image on load failure.
3. Use section-relative scroll progress, clamped from entry to exit. Move the scene +8 to -8 px on Y and foreground lilies +20 to -20 px on desktop. Keep the photo scaled just enough to cover during movement. Render lilies near the lower left, clipped to the section and positioned clear of the CTA. Set pointer-events none and empty alt for lilies. The independent foreground motion creates layered depth while the jewellery stays fixed to its ledge and cast shadow. Keep normal page scrolling.
4. Use the project's existing animation library when available. Otherwise use a passive scroll listener plus requestAnimationFrame, gated by IntersectionObserver, with cleanup. Respect prefers-reduced-motion with static layers and immediate tab changes. No need to mount another WebGL canvas for this scene.
5. On mobile put the text and buttons on an ivory block above the image so they stay readable. Show the entire jewellery silhouette, hide the extra lilies if they crowd the scene, and reduce or disable parallax. Use responsive dimensions to avoid layout shift and lazy load below-the-fold imagery.
6. Use the existing accessible tab component if present. Otherwise use buttons with aria-pressed, visible focus and an accessible group label. Render descriptive alt text on the current image only.

## Verify
Check the homepage at 1440, 768 and 390 px. Test tabs by mouse and keyboard, CTA navigation, image loading and fallback, reduced motion and touch scrolling. Inspect the switch for obvious shifts in ledge position and continuity of shadows. Report changes and run the project's build/lint checks.
