# HUCATION (stage 1)
1. Install Node.js LTS from https://nodejs.org, then open PowerShell in this folder.
2. `npm install`
3. Create a free project at https://supabase.com. In SQL Editor, run supabase/migrations/001_visions.sql.
4. `copy .env.example .env.local` then `notepad .env.local`. Paste the Project URL and the publishable key. Never use the secret or service_role key here.
5. In Supabase Authentication settings: keep email confirmation on, set the Site URL to http://localhost:3000, minimum password length 8.
6. `npm run dev` and open http://localhost:3000
If PowerShell blocks npm, use Command Prompt instead.
