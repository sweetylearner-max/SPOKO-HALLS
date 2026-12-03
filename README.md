<div align="center">

# SPOKO HALLS

**An interactive digital art gallery.**
Walk a curved, candle-lit hall, view artworks, light candles, send buyer enquiries, and apply to exhibit.

[**Live Demo**](https://spokohalls.vercel.app/)

![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)

</div>

---

## Overview

SPOKO HALLS is an immersive web gallery where visitors explore artwork by walking through a 3D, candle-lit hall instead of scrolling a grid. Artists can apply to exhibit, and buyers can reach out directly about the pieces they love.

**Live site:** https://spokohalls.vercel.app/

## Features

- **Immersive 3D hall**: walk a curved gallery rendered with Three.js and React Three Fiber.
- **Artwork viewer**: click any painting (or **View artwork**) to open its details.
- **Light a candle**: leave a small, anonymous mark of appreciation on a piece.
- **Buyer enquiries**: send an enquiry about an artwork directly from the gallery.
- **Exhibitor applications**: artists can apply to show their work.
- **Opt-in scares**: atmospheric surprises are off by default, capped at two per visit with a cooldown, flash-free, and dismissible with a tap or `Esc`.
- **Works without a backend**: with no Supabase configured, candles, enquiries and applications are stored in the browser (`localStorage`).

## Controls

| Action | Input |
| --- | --- |
| Walk the hall | Drag, scroll, `A` / `D`, or on-screen buttons |
| Open an artwork | Click a painting or **View artwork** |
| Dismiss a scare | Tap anywhere or press `Esc` |

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | React, TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| 3D | Three.js, React Three Fiber |
| Animation | Framer Motion |
| Backend (optional) | Supabase |
| Hosting | Vercel |

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Install and run

```bash
git clone https://github.com/sweetylearner-max/SPOKO-HALLS.git
cd SPOKO-HALLS
npm install
npm run dev
```

The app will be available at the local URL printed by Vite (usually `http://localhost:5173`).

## Supabase Setup (optional)

Supabase is optional. Without it, the site runs fully in local-storage mode. To persist data online:

1. Create a [Supabase](https://supabase.com) project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Copy `.env.example` to `.env` and fill in your values:

```env
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Deployment

1. Push the repository to GitHub.
2. Import it into [Vercel](https://vercel.com).
3. In **Project Settings → Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Deploy.

## Roadmap

- [ ] Artist accounts
- [ ] Artwork uploads
- [ ] Artist dashboard
- [ ] Admin dashboard
- [ ] More exhibitions

## Contributing

Issues and pull requests are welcome. For larger changes, please open an issue first to discuss what you would like to change.

## License

No license has been specified yet. Add a `LICENSE` file to define how others may use this project.
