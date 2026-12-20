# Romeo Electronic Ltd

The storefront is built with Next.js. Customer sign-in and product administration
use Clerk, and the product catalog is stored in Neon.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Create a Clerk application and enter its publishable and secret keys in
   `.env.local`. Keep `CLERK_SECRET_KEY` private and never commit `.env.local`.
   The sign-in and sign-up routes are `/sign-in` and `/sign-up`.
4. Follow the [Neon walkthrough](#neon-create-seed-and-connect) to create the
   database, run the schema, and set `DATABASE_URL`.
5. Start the app with `npm run dev`. The storefront can be previewed without
   provider configuration; it will label the six bundled products as a preview.
   Authentication and product administration require the Clerk and Neon settings.

## Neon: create, seed, and connect

1. Go to [neon.com](https://neon.com), create an account, and choose **Create a
   project**. Name it `romeo-electronic`. Choose a region as close to Rwanda as
   Neon offers, then create the project with its default branch and database.
2. In your Neon project, open **SQL Editor**. Open
   [`database/schema.sql`](./database/schema.sql) in VS Code, copy its contents
   into the Neon editor, and click **Run**. This creates the `products` table
   and seeds the six preview products. Running it again is safe.
3. In the Neon Console, click **Connect**. Select the same branch where you ran
   the schema (your current project shows `production`), the `neondb` database,
   and a database role. Keep **Connection pooling** on when offered; Neon
   provides a pooled connection string by default. See
   [Neon's connection-string guide](https://neon.com/docs/connect/connect-from-any-app)
   if the dashboard labels look different.
4. Copy the full connection string. In VS Code, open the project's root
   `.env.local` file and replace the empty `DATABASE_URL=` with:

   ```text
   DATABASE_URL="paste-the-connection-string-here"
   ```

   Keep the URL private. It contains the database password. Do not paste it in
   chat or commit `.env.local`; this repository ignores that file.
5. Save `.env.local`, stop the development server if it is running, and restart
   it with `npm run dev`. Visit `http://localhost:3000/api/products`; a JSON
   array means the app can read the catalog. A `503` means `DATABASE_URL` is
   missing or the server needs restarting. A `500` usually means the schema
   hasn't run successfully or the connection string is incorrect.

Neon only stores the product data. Clerk is still required for customer
sign-in and secure admin access; configure its publishable and secret keys
separately as shown in `.env.example`.

## Admin access

1. Register the owner's account at `/sign-up`.
2. In the Clerk Dashboard, open that user and set **Public metadata** to:

   ```json
   { "role": "admin" }
   ```

   Do not add a role-selection field to public sign-up. The app checks this
   server-managed role both when opening `/admin` and when saving a product.
3. Sign in with the owner account and open `/admin` to add products, including
   their description, price, category, image, and optional label. Product
   images accept an HTTPS URL or a path to an image in `public/`.

All other registered users are customers. They can register and sign in, but
cannot access product administration.

## Validation

```powershell
npm run lint
npm run build
```

## Deploying to Vercel

Add the same Clerk and Neon variables from `.env.example` to the Vercel project's
Environment Variables for each environment you use. Use the Clerk keys and
allowed redirect URLs for the corresponding Clerk instance/domain. Keep
`CLERK_SECRET_KEY` server-only. Configure the production Clerk application with
the deployed domain, then deploy the project.

The database schema must be applied to Neon before the live catalog or admin
product creation can work. Without provider configuration, the storefront stays
available in preview mode and protected product writes do not succeed.
