# SPOKO-HALLS

An interactive digital art gallery. Walk a curved, candle-lit hall, view artworks, light candles, send buyer enquiries, and apply to exhibit.

Built with React, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, Framer Motion and Supabase.

## Run it
```bash
npm install
npm run dev
```

## Supabase (optional)
Without Supabase the site still works and stores candles, enquiries and applications in the browser (localStorage).
To go live:
1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor.
2. Copy `.env.example` to `.env` and fill in your URL and anon key.

## Deploy
Push to GitHub and import into Vercel. Add the two `VITE_SUPABASE_*` env vars in Vercel settings.

## Controls
Drag / scroll / A and D / on-screen buttons to walk. Click a painting (or View artwork) to open it.
Scares are opt-in, capped at two per visit with a cooldown, flash-free, and dismissible with a tap or Escape.

## Next
Artist accounts, artwork uploads, artist dashboard, admin dashboard, more exhibitions.
