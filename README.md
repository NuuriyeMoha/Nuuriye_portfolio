# Nuuriye Mohamed portfolio

A React portfolio with a canvas dot-grid background, a private admin dashboard, and Supabase for content, auth, storage, and contact handling.

The previous static site is preserved in `legacy/`.

## What is included

- Public pages for the profile, skills, published projects, experience, education, and contact
- Project detail pages at `/projects/:slug`
- Admin dashboard at `/admin`
- SQL migrations with Row Level Security
- Storage buckets for profile images, project images, and certificates
- A Supabase Edge Function that stores contact messages after field checks, rate limits, and duplicate checks

Draft project examples are seeded as drafts. They stay off the public site until they are edited and published. Biography, experience, education, and statistics are left empty until the owner adds real records.

## Local setup

```bash
npm install
copy .env.example .env
npm run dev
```

Fill `.env` with the project URL and anon key. The service role key never belongs in the frontend environment.

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/migrations/202612210001_init.sql`.
3. Run `supabase/migrations/202612210002_seed.sql`.
4. In Authentication, disable public sign-ups.
5. Create the admin user in Authentication. Do not put the password in the repository.
6. Copy that user's UUID and run:

```sql
insert into public.admins (user_id) values ('USER_UUID_HERE');
```

7. Deploy the contact function:

```bash
supabase functions deploy submit-contact --no-verify-jwt
supabase secrets set CONTACT_RATE_LIMIT=5 CONTACT_RATE_WINDOW_SECONDS=600
```

JWT verification must stay off. The site uses a publishable key, and that key is not a JWT.

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided to Edge Functions by Supabase.

## Admin use

Sign in at `/admin/login` with the admin email and password, then enter the verification code sent to that email. The dashboard can publish projects, edit skills, add experience and education, upload images, and review messages. A signed-in account that is not listed in `public.admins` is rejected by the app and by Row Level Security. Password-only sessions cannot read or change admin data until the email code is verified.

Apply `supabase/migrations/202612220002_admin_email_otp.sql` after the earlier migrations, then deploy the verification function:

```bash
supabase functions deploy admin-login-code
```

The code is sent with Supabase Auth reauthentication email, whose default template already includes the verification code.

## Contact protection

The browser sends the form fields to `submit-contact`. The function enforces field limits, rate-limits by hashed IP, and rejects duplicate messages. Flagged repetitive messages are stored for review and are not published.

## Deployment

The live site is published on GitHub Pages at `https://nuuriyemoha.github.io/Nuuriye_portfolio/`.

1. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_SITE_URL` for the production build.
2. Run `npm run build`. The production base path is `/Nuuriye_portfolio/`.
3. Copy `dist/index.html` to `dist/404.html` so project and admin routes still load.
4. Publish the `dist` folder to the `gh-pages` branch.
5. Keep `/admin` out of the sitemap.

`netlify.toml` remains available if the site later moves to Netlify. Set the same environment variables there, and change the Vite base path back to `/`.

## Security checklist

- Service role key is only used inside the Edge Function.
- RLS is enabled on portfolio tables, messages, settings, rate limits, and the admin membership table.
- Public visitors can read published or public rows only.
- Contact messages have no public select or insert policy.
- Uploads accept JPEG, PNG, and WebP up to 2 MB, and only an admin can write to storage.
- The contact form does not trust the browser check alone.
- User content is rendered as text.
- Public registration is not part of the app. Disable it in Supabase Auth as well.
- Change the seeded social links if any of those profiles are no longer yours.

## Scripts

- `npm run dev` starts the local site.
- `npm run build` creates the production bundle.
- `npm run preview` serves the production bundle.
- `npm run lint` runs ESLint.
