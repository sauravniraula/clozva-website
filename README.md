# CLOZVA storefront

A U.S. Nuxt 4 catalog for CLOZVA foam clogs, with Classics, Platforms, Trail, the Charm Edit, and Sale. Product pages show colorways, sizing, care, and prices in U.S. dollars. The public site works without a database and can collect newsletter signups when storage is configured. 

## Run locally

Requires Node 24 or later.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 3100
```

Open <http://127.0.0.1:3100>. To verify and serve a production build locally:

```sh
npm test
npm run typecheck
npm run build
HOST=127.0.0.1 PORT=3100 npm start
```

Local newsletter signups use SQLite by default. Set `CLOZVA_DB_PATH` to an absolute path to override `.data/clozva.sqlite`, or set a server-side `DATABASE_URL` to use PostgreSQL.

## Test orders

To exercise checkout with sample customer details, start the local server with `NUXT_CLOZVA_TEST_CHECKOUT=true` and a disposable SQLite path or PostgreSQL database. This enables the bag and simulates stock deductions and U.S. shipping totals. Test orders save a receipt and have no payment, email, or fulfillment integration. Existing receipts still require their private token.

Use a separate database and the same checkout setting in an isolated Netlify test deployment. Netlify production always disables test checkout. Opening online sales requires verified inventory and product photos, payment and fulfillment integrations, and published customer policies.

## CI/CD on Netlify

1. In [Netlify](https://app.netlify.com/start), choose **Import an existing project → GitHub** and select the CLOZVA storefront repository. Authorize the Netlify GitHub App for the repository if it does not appear.
2. Set `main` as the production branch. `netlify.toml` supplies Node 24, the Nitro Netlify preset, the test/type-check/build command, and the publish directory. Netlify handles production deploys on pushes and Deploy Previews on pull requests after the link is established. GitHub Actions independently tests SQLite and PostgreSQL, type-checks, builds the Netlify bundle, and smoke-tests its handler.
3. To collect newsletter signups, provision a dedicated PostgreSQL database. Add its pooled, TLS-enabled connection URL as the secret `DATABASE_URL` in Netlify's environment variables, available to **Functions** in **Production**. The database role needs permission to create the store tables. Use separate databases for test deployments. The newsletter stores subscribed email addresses for use with a mailing service.
4. After deployment, check that the catalog loads and `/api/store-status` reports `checkout: false`. `newsletter: true` indicates a database URL is configured. Verify signup writes using an isolated test deployment.

To exercise the PostgreSQL test locally, point `TEST_DATABASE_URL` at a disposable database and run `npm test`. The test writes fixture data.

## Search and sharing

`/sitemap.xml` lists the home, shop, collection, sale, product, and informational pages. Product and collection URLs come from the shared catalog, and `/robots.txt` points crawlers to the sitemap. Checkout, receipts, internal search, and combined sale and collection filters carry `noindex` directives.

The sitemap, canonical URLs, and social previews use Netlify’s primary site address by default. Set `NUXT_PUBLIC_SITE_URL` to the preferred production origin, such as `https://www.example.com`, to override it. Outside Netlify, the request origin is used when no override is set. Once deployed, submit `/sitemap.xml` for the production domain in Google Search Console.

Product pages publish structured data for the catalog and breadcrumbs. Merchant offer markup is reserved for when the storefront accepts payments and fulfills orders.

## Assets

- `/brand` provides four downloadable logo variants in SVG and PNG exports at 256, 512, and 1024 px wide. Files are in `public/brand/`.
- `public/images/` contains 13 campaign, catalog, and editorial photos plus four feature graphics, generated with Runware’s `openai:gpt-image@2.6-sunburst` model. These are concept images, not verified production product photos.
- To regenerate selected photos, run `python3 scripts/generate-images.py --help` and pass the names of the shots you want. This needs ImageMagick and a Runware key in `RUNWARE_API_KEY` or entered at the hidden prompt. It makes one paid request per shot. No key is needed to run the store.
- To regenerate logos after `npm ci`, install `fonttools` and `brotli` in a Python virtual environment and run `python scripts/export-logos.py` with ImageMagick on `PATH`.
