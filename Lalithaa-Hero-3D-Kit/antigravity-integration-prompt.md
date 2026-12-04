# Lalithaa Jewellery hero integration prompt

Update the existing React project. Inspect its components, styles, routing, React version, package manager, and existing 3D dependencies before editing. Make the change through its existing home page hero. Keep current header, typography, right-side hero copy and shop CTA, hero section size, and section order. Preserve the actual engagement-rings route. Match the supplied image composition rather than introducing a new layout.

## Assets

Copy the three deployment assets into the project's preferred static asset location and use its established URL base conventions.

- `hero-poster.webp` — original 939 × 646 artwork containing both rings, initial and fallback state.
- `hero-backdrop.webp` — 939 × 646 champagne plate with gold oval ring already on the left, for the live scene only.
- `silver-pear-halo-ring.glb` — foreground silver-white pear ring with real band, gallery, claws and faceted stones. Material names are `Polished silver-white metal` and `Diamond | faceted, IOR 2.417`.
- `silver-ring-preview.png` — offline Blender inspection render, excluded from site assets.

## Implement

1. Use the existing desktop hero's left artwork area as a positioned wrapper. Set an explicit aspect ratio and keep a single shared media rectangle for poster, backdrop, and transparent canvas. If using cover, compute the crop transform once and match the canvas to that transform. On mobile, stack according to the existing responsive hero and verify the full pear-ring silhouette remains visible.
2. Render the poster as a regular image immediately. Lazy-initialize the enhancement only when WebGL is available and the hero is in or near the viewport. Use compatible versions of Three.js, React Three Fiber and Drei, reusing current packages first. Load via useGLTF and use one transparent Canvas. Keep the opaque poster above the backdrop and canvas until the GLB, studio lighting and first scene frame are ready. Fade only the poster, once. Keep the poster for errors, unsupported WebGL and context loss. The original CTA and page scrolling must keep working.
3. Use an orthographic camera. In exported glTF coordinates +Y faces the pear diamond table, the pointed tip is toward -Z, and the band hangs below the table. Use a camera in the approximate direction [1.6, 6.4, 6.1], looking at the normalized ring's centre, and then tune pitch, roll and scale visually. Centre the imported mesh with a Box3 and rotate a parent group around the centred jewellery. In the uncropped 939 × 646 reference, the silver silhouette is approximately x=460–916, y=196–625. Start with its visual centre near 73% width and 64% height and align to the poster at desktop and mobile sizes. The pear's tip points diagonally toward upper right in the reference.
4. Use a neutral studio reflection environment with a few white rectangular softbox shapes and contrasting dark space. Drei Environment with Lightformer is one option with no external HDR download. Preserve export materials as the baseline. Polish the metal with a low roughness, keep diamond IOR near 2.417 and keep flat gemstone facet normals. If the default transmission appears glassy, evaluate a supported environment-refraction material using the gemstone mesh and a compatible studio environment map. Check actual browser renders before choosing it. Use moderate exposure and soft separate ring shadow below the object. Light the silver ring neutrally so it stays silver against the champagne image.
5. Apply a smooth, scroll-linked yaw of up to 22 degrees over the initial part of hero exit. Blend a separate pointer-driven yaw offset so ending drag causes no snap. Allow unrestricted horizontal rotation, using pointer capture after horizontal intent and CSS touch-action: pan-y on the interaction area. Keep the headline and CTA clickable. Add keyboard rotation controls with a visible focus state and a short accessible “Drag to rotate” hint. Respect prefers-reduced-motion by disabling automatic scroll motion and transitions while retaining controls.
6. Pause animation when offscreen, limit DPR on mobile, and reuse imported resources. Verify no double ring or layout jump on loading and that 3D code never blocks the poster or CTA. Tune tone mapping, backdrop edge blend and shadow against the original poster rather than adding gloss effects or background overlays.

## Verify and report

Run the project's relevant build and lint checks. Test desktop alignment against the poster, mobile horizontal drag plus vertical scroll, keyboard interaction, reduced motion, no WebGL or failed model loads, and navigation through the original CTA. List touched files and check results. Keep unrelated changes out of the patch.

Model is reconstructed from one supplied photograph. Match the visible design in the starting composition. Side and rear geometry are inferred.
