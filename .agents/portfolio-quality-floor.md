---
name: portfolio-quality-floor
description: Use before finishing any portfolio page or component. Checklist for responsiveness, accessibility, performance, SEO, and polish, plus how to verify each item.
---

# Quality Floor

Do not present work as finished until every item below is checked.

## Responsive
- Layout verified at 360, 768, 1280, and 1920 pixels wide, plus landscape phone.
- Fluid type and spacing with clamp(). No horizontal scroll at any width.
- Touch targets at least 44 by 44 pixels. Interactions have touch equivalents.

## Accessibility
- Semantic landmarks (header, nav, main, footer), one h1 per page, logical heading order.
- Visible focus indicators on every interactive element using :focus-visible.
- Full keyboard operation, including the signature interaction.
- Text contrast at least 4.5:1; large text and UI components at least 3:1.
- prefers-reduced-motion and prefers-color-scheme respected.
- Skip link present. Forms have labels and clear error messages that say what to fix.

## Performance targets
- Largest Contentful Paint under 2.5 seconds, Cumulative Layout Shift under 0.1, Interaction to Next Paint under 200 ms on a mid-range phone profile.
- Initial JavaScript under 150 KB compressed where practical; split code for the signature interaction if heavy.
- Self-host or subset fonts, use font-display: swap, and preload only the primary font.
- No layout shift from images, fonts, or injected content.

## SEO and sharing
- Unique title and meta description per page.
- Open Graph and Twitter images designed for the portfolio, not defaults.
- Structured data for a Person. Sitemap and robots file.
- Clean, readable URLs for project pages.

## State coverage (no dull screens)
- Designed loading, empty, error, and 404 states.
- Footer and end-of-page treated as real design surfaces with a clear next action.

## Code hygiene
- Component-based structure, design tokens in one place, no magic numbers.
- No console errors or warnings.
- No emojis in code, comments, UI, or commit messages.

## Verification
1. Run Lighthouse (mobile) and fix anything under 90 in performance or under 100 in accessibility and best practices.
2. Tab through the entire site using only the keyboard.
3. Test with reduced motion enabled.
4. Take screenshots at the four widths and compare against the art direction plan.
5. Remove one decorative element, then re-check the focal point of each viewport.
