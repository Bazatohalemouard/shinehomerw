# SHINE HOME LTD — Rwanda Online Store

Next.js 15 + React 19 + TypeScript + PostgreSQL/Prisma store for SHINE HOME LTD. The project includes a public RWF storefront and a database-backed admin workspace.

## Included
- Public catalogue, product detail pages, search, category filters and RWF pricing.
- Categories for Home Appliances, Kitchen Appliances, Computers & Accessories, Phones & Accessories, Cameras & Photography, Lighting & Selfie Equipment, TVs & Entertainment, Electronics, Office Equipment and Home & Living, plus more specific appliance categories.
- Cart and customer delivery details; orders are recorded in PostgreSQL when the database is configured, stock is reserved transactionally, then the customer is handed off to WhatsApp for confirmation.
- Admin sign-in, sign-out, signed HTTP-only session cookie (8-hour expiry), bcrypt password hashes, protected admin APIs and one-time expiring password-reset links.
- Admin product create/edit/archive, category management, order listing and status updates, customer directory, storefront posts with photo uploads, and Super Admin-controlled administrator accounts. Cancelling an eligible order restores reserved stock; deleting a pending/confirmed/processing order also restores its stock. Customer accounts support sign-up, sign-in, sign-out and order history.
- Direct device-photo uploads for products and storefront posts through Cloudinary. A permanent HTTPS image URL is an optional alternative.
- SHINE HOME LTD logo and contacts: +250 798 569 666, WhatsApp +250 798 569 666, shinehomerwltd@gmail.com. Facebook: https://www.facebook.com/share/1Gr8hnJKFj/ · Instagram: https://www.instagram.com/shinehomerw/ · YouTube: https://youtube.com/@joda_lavid250?si=fXAj6syQz0_93ZlJ · TikTok: https://vm.tiktok.com/ZS95UpFBXnF1W-PmRpA/

## Local setup

Use Node.js 20.9+ (Node 22 LTS recommended). The project is configured for Vercel deployment.

1. Extract the ZIP and open the `shine-home-rwanda` folder in VS Code.
2. Install dependencies:
   ```bash
   npm install
   ```
3. This ZIP includes your existing local `.env`; keep it private and do not commit it. If you need a fresh configuration, copy `.env.example` to `.env` and enter your own PostgreSQL and admin values.
4. Generate Prisma client and create tables:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
5. Add the sample catalogue and category list:
   ```bash
   npm run db:seed
   ```
6. Create the first administrator:
   ```bash
   npm run db:seed-admin
   ```
7. Customer accounts are available at `/account`. The admin Customers tab lists registered accounts and order counts. Customer account passwords are bcrypt-hashed; customer sessions use HTTP-only cookies.
8. Start the site:
   ```bash
   npm run dev
   ```
9. Open http://localhost:3000 and admin at http://localhost:3000/admin.

The initial admin is created as the Super Admin from `ADMIN_EMAIL` and `ADMIN_INITIAL_PASSWORD` in `.env`. Use the Administrators tab to add or remove regular administrators; only a Super Admin can access it. Use a unique password of at least 12 characters. The seed command can be rerun to reset that admin password to the value currently in `.env`; keep `.env private.

## Password reset email

Password reset is enabled through SMTP. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` and `APP_URL`. For Gmail, use a Google App Password; never use your normal Gmail password. Reset links expire after 30 minutes and are stored as SHA-256 hashes.

## Optional product and post image uploads

The admin can upload product and post photos directly from a device through Cloudinary. A permanent HTTPS image URL is an optional alternative; an image must still be supplied by upload or URL. Create a Cloudinary unsigned upload preset with appropriate file-type/size restrictions, then set:
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`

These two values are public upload configuration, not secret credentials. Do not expose Cloudinary API secrets in `NEXT_PUBLIC_` variables.

## GitHub and Vercel

1. Create an empty GitHub repository.
2. From this project folder:
   ```bash
   git init
   git add .
   git commit -m "Build SHINE HOME Rwanda store and admin"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/shine-home-rwanda.git
   git push -u origin main
   ```
3. Import that repository into Vercel as a Next.js project.
4. Create a managed PostgreSQL database (for example Neon or Supabase), then add `DATABASE_URL` in Vercel Project Settings → Environment Variables.
5. Add `ADMIN_SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD`, `APP_URL` (your production domain), and SMTP variables in Vercel. Add Cloudinary public variables if using uploads.
6. Deploy. Run the Prisma schema setup against the production database before relying on admin features:
   ```bash
   npx prisma db push
   npm run db:seed
   npm run db:seed-admin
   ```
   These commands can be run from a trusted local terminal using the production database URL, or through a controlled deployment setup. Do not commit `.env`.

## Important production notes

- Demo catalogue products, sample prices, stock and stock photos are placeholders. Replace them with approved real inventory and current prices before launch.
- Database-backed catalogue and admin functions require a working PostgreSQL `DATABASE_URL` and the Prisma schema to be pushed.
- WhatsApp is still the payment/order confirmation channel at +250798569666; no automated MTN MoMo, Airtel Money or card payment gateway is included.
- Configure SMTP before relying on Forgot Password.
- Configure Cloudinary before relying on direct image uploads. Without it, paste a permanent HTTPS image URL.
- Before launch, test admin login/logout, password reset delivery, product/category CRUD, public catalogue updates, order creation, mobile layout and production build.
- Use a strong unique admin password and a long random `ADMIN_SESSION_SECRET`. Keep secrets out of GitHub and browser-visible variables.


## Admin roles and storefront posts

- Run `npx prisma db push` after updating this version. The schema adds administrator roles and the `StorePost` table.
- Run `npm run db:seed-admin` once with your bootstrap admin values. This promotes that account to `SUPER_ADMIN`.
- Sign in at `/admin`. The Super Admin sees the Administrators tab and can create regular Admin accounts with temporary passwords of at least 12 characters.
- The Posts tab lets staff upload an image from their device, write a title and update, then publish it to the storefront. A URL can be used instead, but it is not required when an upload succeeds.
- For direct uploads, create a Cloudinary account and an unsigned upload preset restricted to images and a reasonable upload size. Add the cloud name and preset to `.env` locally and to Vercel Environment Variables. Never add a Cloudinary API secret to a `NEXT_PUBLIC_` variable.
- Newly published posts appear in the News & Updates section on the homepage.
