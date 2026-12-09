# SEO / visual redesign change notes

## Scope
- Establish a shared dark-violet visual system across the existing Nuxt homepage, content pages, plans, navigation and footer.
- Allow crawler access to Nuxt-generated static assets by removing the blanket `Disallow: /_nuxt/` rule.
- Preserve the existing route structure, bilingual pages, live plan API, registration links, invite-code handling, sitemap endpoint and current canonical host configuration.

## Search guidance applied
- Canonical URLs remain self-referential per page through `usePageSeo`; sitemap URLs continue to use the configured canonical host.
- HTTP/www consolidation remains an infrastructure redirect responsibility and should continue pointing to `https://lxiaohei.com`.
- robots.txt controls crawling, not canonicalization or guaranteed indexing.
- No promise of indexing is made: Google and Bing determine indexing independently.

## Verification status
- Source-level change reviewed.
- Automated build/typecheck and browser rendering have NOT been run in this environment. Do not deploy this branch until GitHub Actions or a local `npm ci && npm run typecheck && npm run build` completes successfully.
- After deployment, verify `/robots.txt`, `/sitemap.xml`, page-source canonical tags, and representative Chinese/English routes.
