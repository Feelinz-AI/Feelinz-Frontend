# Google Indexing Guide for Feelinz

This guide covers everything needed to get **Feelinz** indexed by Google — first on **`https://feelinz.vercel.app`**, and later when you move to a **custom domain** (for example `https://feelinz.ai` or `https://www.feelinz.com`).

---

## What Is Already Configured in the Repo

- **`public/robots.txt`** — Allows crawlers on public routes (`/`, `/signin`, `/signup`), blocks private/authenticated routes (`/home`, `/explore`, `/chat`, `/profile`, `/settings`, `/notifications`, `/friends`, `/bookmarks`, etc.), and points to `sitemap.xml`.
- **`public/sitemap.xml`** — Lists the public, indexable URLs.
- **`index.html`** — Includes `robots` (`index, follow`), `canonical`, Open Graph (`og:*`), and Twitter Card (`twitter:*`) meta tags with absolute URLs, plus a placeholder for `google-site-verification`.
- **`src/components/routes/AuthProtectedRoute.tsx`** — Unauthenticated visitors and search bots render public auth pages (`/signin`, `/signup`) immediately when no token is present, without stalling on `<FallbackLoader />`.

---

## Part 1: Indexing on Vercel (`feelinz.vercel.app`)

### Step 1: Verify Ownership in Google Search Console
1. Open [Google Search Console](https://search.google.com/search-console).
2. Click **Add Property** and choose **URL prefix**.
3. Enter `https://feelinz.vercel.app` and click **Continue**.
4. Under verification methods, select **HTML tag**.
5. Copy the verification code from the `content="..."` attribute.
6. Open `index.html`, uncomment the verification `<meta>` tag, and paste your code:
   ```html
   <meta name="google-site-verification" content="YOUR_VERIFICATION_CODE" />
   ```
7. Commit and deploy to Vercel.
8. Return to Google Search Console and click **Verify**.

### Step 2: Confirm Static Files Are Reachable
After deploying to Vercel, open these URLs in a browser (or `curl`) to verify they return `200 OK` and are not intercepted by the SPA router:
- `https://feelinz.vercel.app/robots.txt`
- `https://feelinz.vercel.app/sitemap.xml`

*(Vercel serves files in `public/` before applying `vercel.json` `rewrites`, so both files are served directly.)*

### Step 3: Submit Your Sitemap
1. In Google Search Console, select your `https://feelinz.vercel.app` property.
2. Go to **Indexing → Sitemaps**.
3. Enter `sitemap.xml` under **Add a new sitemap** and click **Submit**.
4. Status should update to **Success** once Google fetches it.

### Step 4: Inspect & Request Indexing
1. In Search Console's top search bar (**URL Inspection**), enter `https://feelinz.vercel.app/`.
2. Click **Test Live URL** and then **View Tested Page → Screenshot / HTML** to verify Googlebot renders the page content (not a blank screen or spinner).
3. Click **Request Indexing**.
4. Repeat for `https://feelinz.vercel.app/signin` and `https://feelinz.vercel.app/signup`.

### Step 5: Monitor Indexing
- Initial indexing typically takes a few days to 2 weeks.
- Check **Indexing → Pages** in Search Console to see indexed URLs and any crawl errors.
- You can also test in Google Search with `site:feelinz.vercel.app`.

---

## Part 2: Indexing with a Custom Domain on Vercel

When you are ready to launch on your own domain (e.g. `https://feelinz.ai`), follow these steps so Google indexes the custom domain cleanly without duplicate-content issues against `feelinz.vercel.app`.

### Step 1: Attach the Custom Domain in Vercel
1. Go to your **Vercel Dashboard → Project → Settings → Domains**.
2. Add your apex domain (e.g. `feelinz.ai`) and/or `www` subdomain (`www.feelinz.ai`).
3. Configure the DNS records shown by Vercel at your domain registrar:
   - **Apex domain (`@`)**: `A` record pointing to Vercel's IP (e.g. `76.76.21.21`), or `ALIAS`/`ANAME` if supported.
   - **`www` subdomain**: `CNAME` record pointing to `cname.vercel-dns.com`.
4. Choose one canonical host in Vercel (recommended: redirect `www` → apex, or apex → `www`) so only one version serves `200 OK` and the other returns a `308` permanent redirect.
5. Wait for Vercel to provision the SSL certificate.

### Step 2: Update URLs in the Codebase
Replace `https://feelinz.vercel.app` with your custom domain (e.g. `https://feelinz.ai`) in:
- `index.html`:
  - `<link rel="canonical" href="https://feelinz.ai/" />`
  - `og:url`
  - `og:image`
  - `twitter:image`
- `public/robots.txt`:
  - `Sitemap: https://feelinz.ai/sitemap.xml`
- `public/sitemap.xml`:
  - Every `<loc>` entry.

### Step 3: Verify the Custom Domain in Google Search Console
1. In Google Search Console, click **Add Property** and choose **Domain** (recommended for custom domains — covers `http`, `https`, `www`, and apex together).
2. Copy the **TXT** record provided by Google and add it to your DNS provider.
3. Click **Verify** (DNS propagation may take a few minutes).

### Step 4: Prevent Duplicate Indexing of `feelinz.vercel.app`
You do **not** want both `feelinz.vercel.app` and `feelinz.ai` competing in Google Search:
- **Best option (Vercel Redirect):** In `vercel.json` (or Vercel Dashboard), redirect `feelinz.vercel.app` traffic to your custom domain with a `301`/`308` permanent redirect:
  ```json
  {
    "redirects": [
      {
        "source": "/(.*)",
        "has": [{ "type": "host", "value": "feelinz.vercel.app" }],
        "destination": "https://feelinz.ai/$1",
        "permanent": true
      }
    ],
    "rewrites": [{ "source": "/(.*)", "destination": "/" }]
  }
  ```
- **Preview deployments:** Vercel automatically sets `X-Robots-Tag: noindex` on `*.vercel.app` preview deployments, keeping staging/PR previews out of Google Search.

### Step 5: Submit Sitemap & Change of Address
1. In Search Console under your **new custom domain** property:
   - Submit `https://feelinz.ai/sitemap.xml`.
   - Run **URL Inspection → Test Live URL → Request Indexing** on `https://feelinz.ai/`.
2. If `feelinz.vercel.app` was already indexed and you added the permanent redirect in Step 4:
   - Open your old `https://feelinz.vercel.app` property in Search Console.
   - Go to **Settings → Change of Address**, select your new custom domain property, and submit.

---

## Optional Next-Level SEO Improvements (If You Add Public Content)

- **Public Landing Page at `/`:** Currently `/` redirects unauthenticated users to `/signin`. Adding a public marketing/landing page at `/` (with product overview, how Serendipitous Seven works, FAQ, etc.) gives Google substantially richer text to rank.
- **Public Explore Articles:** If you ever expose selected Explore articles without login, generate per-page `<title>` and `<meta name="description">` tags using `react-helmet-async` (already installed in `AppRouter.tsx` via `<HelmetProvider>`) and include those article URLs in `sitemap.xml`.
