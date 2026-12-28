# iConnect Hub — Appwrite edition

A responsive React + Vite starter rebuilt to use Appwrite Cloud for authentication and TablesDB. It includes public pages for Explore, Jobs, Free Tools, About, Contact, member registration/login, newsletter subscription, and a basic account page.

## 1. Requirements
- Node.js 20.19+ or 22.12+
- npm
- Your Appwrite Cloud project

## 2. Configure Appwrite
1. In Appwrite, open the iConnect Hub project.
2. Confirm the Web app platform is registered with hostname `localhost` for local development.
3. Copy `.env.example` to `.env`.
4. Set `VITE_APPWRITE_DATABASE_ID` to the actual database ID shown in Appwrite (not just its display name, unless those are identical).
5. Confirm each table ID. If you used different IDs from the keys shown, update the corresponding environment variables.
6. Keep the Appwrite endpoint and project ID supplied in `.env.example`.

## 3. Install and run
```bash
npm install
npm run dev
```
Open the local URL Vite prints (usually http://localhost:5173).

## 4. Important database notes
The app expects these table columns:
- `profiles`: `user_id`, `name`, `email`, `role`, `created_at`
- `articles`: `title`, `content`, `category`, `image_url`, `status`, `author_id`, `created_at`, `updated_at`
- `jobs`: `title`, `company`, `location`, `description`, `application_url`, `deadline`, `status`, `author_id`, `created_at`
- `contact_messages`: `name`, `email`, `subject`, `message`, `created_at`
- `newsletter_subscribers`: `email`, `created_at`

Some fields in the existing database may be optional; make sure required columns and types match the actual data sent by the app. This starter uses the Appwrite TablesDB JavaScript SDK (`createRow`, `listRows`).

## 5. Security — finish before public deployment
- Do not grant public `Create` or `Update` access to `profiles`, `articles`, or `jobs` just to make the UI work.
- Public contact and newsletter submissions need a controlled write path. Recommended: Appwrite Function endpoints with validation, rate limiting, spam controls, and narrowly scoped server-side API keys. Do not put an Appwrite API key in `VITE_` variables or browser code.
- Keep RLS enabled and create row-level permissions for private user data. The current app intentionally does not create profile rows or admin records from the browser.
- Admin role assignment and publishing must happen in a trusted server/function path. Never trust a client-submitted `role` value.
- Before going live, test permissions with a normal account and an unauthenticated visitor.

## 6. Deploy with Appwrite Sites
Push this folder to a GitHub repository, then create an Appwrite Site connected to that repository. Build command: `npm run build`; output directory: `dist`. Add the same `VITE_...` environment variables in the Site's build settings. Register the final Site hostname as a Web platform hostname in Appwrite.

## Current implementation scope
This is a clean, working frontend foundation with Appwrite authentication and read-only published content loading. Contact/newsletter form submission is wired to TablesDB but requires the secure write path described above before production. A full admin publishing dashboard, server-side form handlers, moderation, payments, and marketplace transactions are not yet implemented.
