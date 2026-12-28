# Audit: SEO

Audit metadata and structured data across routes (both `en` and `es`).

Check:
- Every page sets a unique `<title>` and meta description (via the `SEO` component).
- Canonical URLs and `hreflang` alternates for both locales.
- OG/Twitter tags resolve; the share pictures resolve.
- JSON-LD present where relevant (WebSite, BlogPosting).
- `sitemap-index.xml`, `rss.xml`, `robots.txt`, and `llms.txt` build correctly.
- Headings are descriptive; images have alt; links have text.

Output: missing/duplicate metadata as `route → issue → fix`.
