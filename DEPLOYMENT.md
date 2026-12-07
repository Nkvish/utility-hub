# Free-Tier Deployment Guide ($0/month)
**Stack:** GitHub → Supabase (Auth + Postgres) → Vercel or Cloudflare Pages

---

## Step 1: Create Your Free Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a free account & new project.
2. Once provisioned, open **SQL Editor → New Query**.
3. Copy the entire contents of `supabase/schema.sql` and click **Run**.
   - This creates `public.profiles`, `public.tool_usage_logs`, the `on_auth_user_created` signup trigger, role-escalation protection, and strict Row-Level Security (RLS) policies.
4. Configure Email Auth in **Authentication → Providers → Email**:
   - Ensure **Enable Email provider** is ON.
   - To enable **6-digit OTP codes** alongside Magic Links, open **Authentication → Email Templates → Magic Link** and make sure `{{ .Token }}` (the 6-digit OTP) and `{{ .ConfirmationURL }}` (the Magic Link) are included in the template.
5. In **Authentication → URL Configuration**:
   - Set **Site URL** to your production domain (e.g., `https://utilityhub.vercel.app`).
   - Add `http://localhost:3000/auth/callback` and `https://your-production-domain/auth/callback` to **Redirect URLs**.
6. Copy your **Project URL** and **Anon Key** from **Project Settings → API**.

---

## Step 2: Push Repository to GitHub
1. Initialize Git and push to a new GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial Everyday Utility Hub"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/everyday-utility-hub.git
   git push -u origin main
   ```

---

## Step 3A: Deploy to Vercel (Recommended — $0/month Hobby Plan)
1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://xxxx.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `your-anon-key`
   - *(Optional)* `NEXT_PUBLIC_MEDIA_API_URL` = `https://your-media-worker-endpoint`
3. Click **Deploy**. Vercel automatically builds Next.js App Router with zero server-side file processing costs.

---

## Step 3B: Alternative — Deploy to Cloudflare Pages ($0/month)
1. In the Cloudflare Dashboard, go to **Workers & Pages → Create → Pages → Connect to Git**.
2. Select your repository and choose the **Next.js** framework preset (with `@cloudflare/next-on-pages` if using edge SSR, or standard static/Next.js build).
3. Add the same `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and optional `NEXT_PUBLIC_MEDIA_API_URL` environment variables under **Settings → Environment Variables**.
4. Deploy!

---

## Step 4: Promote Yourself to Admin
1. Visit your deployed app, click **Sign In**, and sign in with your email address.
2. Open **Supabase Dashboard → SQL Editor** and run:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE email = 'your-email@example.com';
   ```
3. Refresh your app — the **Admin Analytics** button will appear in the top navigation bar, giving you access to `/admin`.

---

## Step 5: Connect a Custom Domain + Google Search Console (Optional Upgrade)
1. **Buy a domain** (e.g., from Cloudflare Registrar, Namecheap, or Porkbun).
2. **Add to Vercel:**
   - Open **Vercel Dashboard → Your Project → Settings → Domains**.
   - Enter your domain (e.g. `myutilityhub.com`) and click **Add**.
   - Copy the `A` record (`76.76.21.21`) and `CNAME` (`cname.vercel-dns.com`) shown by Vercel into your domain registrar's DNS settings.
3. **Update Env & Auth URLs:**
   - In **Vercel → Environment Variables**, update `NEXT_PUBLIC_SITE_URL` to `https://myutilityhub.com` and redeploy.
   - In **Supabase → Authentication → URL Configuration**, update **Site URL** to `https://myutilityhub.com` and add `https://myutilityhub.com/auth/callback` to **Redirect URLs**.
4. **Verify in Google Search Console:**
   - Go to [search.google.com/search-console](https://search.google.com/search-console) → **Add Property** → **Domain** (verify via DNS TXT record) or **URL prefix**.
   - Submit `sitemap.xml` under **Sitemaps** so Google indexes all 42+ tool pages.
