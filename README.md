# A Studios

The website for A Studios, the Melbourne parent of three companies: A Drone Company (coming later), A Web Company (open now) and An Exam Company (coming later). Live at https://astudios.au.

React 19, TypeScript and Vite, with three@0.169 and react-three-fiber for the drone, `@shadergradient/react` for the moving backgrounds, and Lenis for smooth scrolling.

## Run

```bash
npm install
npm run dev          # http://localhost:5181 (strict port)
npm test             # vitest
npm run lint         # oxlint
npm run build:pages  # builds into dist-pages/
```

## Structure

- `src/content.ts`: companies, prices, work, steps and gradient colours. `src/pageMeta.ts`: each page's title, description and share picture.
- `src/pages/`: one file per page. `src/lib/route.ts` maps addresses (`/`, `/drone/`, `/web/`, `/exam/`, `/about/`, `/start/`, `/privacy/`) to pages. Old `#/web` style links are sent to the new addresses in `main.tsx`.
- `vite.config.ts`: the build writes a real HTML file for each address with its own title and share details (`src/lib/headTags.ts`), plus `404.html`, `sitemap.xml` and `robots.txt`.
- `src/providers/`: page changes, smooth scrolling, and the Pause motion setting (`motionStore.ts`).
- `src/styles/`: `global.css` has the colours and base rules, `site.css` the layout. `data-company` on an element switches its accent colour.
- `src/components/DroneStage.tsx` and `src/scenes/drone/`: the 3D drone. Scroll position feeds `droneStateAt` (`src/lib/droneTimeline.ts`), which sets the arms, props, modules and camera.
- `src/components/BuildForm.tsx`: the enquiry form, one question at a time. `SiteSketch.tsx` draws the little website that follows the answers, `src/lib/webEnquiry.ts` holds the choices and rules, and `src/lib/enquiryStore.ts` keeps a half-finished one. Every "Get a website" button goes to the prices first; only the price buttons open the form. It saves to `web_enquiries` in Supabase. The site's key can only add rows; read them in the Supabase dashboard.
- `src/components/StudioMark.tsx` and `src/scenes/mark/`: the 3D logo, parked for now. Set `SHOW_3D_LOGO` in `src/content.ts` to true to use it instead of the flat one. `public/marks/studio.webp` is a picture of its starting pose, shown first and when 3D is off. Retake it if the pose, colours or lights change.

## Behaviour worth knowing

- The opening countdown (`src/components/Loader.tsx`) plays each time the site loads, not when moving between pages. With reduced motion it is a short fade.
- Motion follows the device's reduced-motion setting until someone presses Pause or Play, and then their choice is remembered. Smooth scrolling is always off when the device asks for less motion.
- Each moving background starts as a small still of its own first frame (`public/gradients/`), so the page never waits for it. If the colours in `GRADIENTS` change, retake the stills.
- Without WebGL the backgrounds stay still, and the drone page shows pictures from `public/drone/`.
- A half-written enquiry is kept in `sessionStorage`, because the site reloads itself once when a newer version replaces the files an open tab needs (`src/lib/staleBuild.ts`).
- three is pinned to 0.169 because `@shadergradient/react` breaks on newer versions.

## Still to do: saving enquiries

Until these are done the form shows its "email it instead" message.

1. Wake the Supabase project and run `supabase/migrations/20261225000000_enquiry_choices.sql`. Until then the table refuses the form's new choices. The file has not been run anywhere yet.
2. Send one test enquiry and check that it appears in the dashboard.

## Hosting

GitHub Pages serves the `gh-pages` branch. Push the contents of `dist-pages/` plus an empty `.nojekyll`. Leave the previous build's files in `assets/` so tabs that are already open keep working.
