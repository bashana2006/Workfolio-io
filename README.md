# Bashana Mihindupriya: DVPAS Works Showcase

Public website showing the work done for the Dharmapala Vidyalaya Photographic Art Society.
Plain HTML, CSS and JavaScript. No build step is needed to host it, so it works on GitHub Pages as it is.

## Structure
```
index.html                 Landing page (about me + all projects)
projects/<slug>.html       One page per project (generated)
css/base.css               Shared UI
css/landing.css            Landing page (black and white)
css/project.css            Shared project page layout
css/themes.css             The look of each event (colours, type, shapes)
js/core.js                 Smooth scroll, page transitions, cursor, menu
js/landing.js              Landing page animations
js/project.js              Project page animations, gallery, lightbox
js/deco.js                 Animated hero background for each event
data/projects.json         EDIT THIS: site info, links, project text
data/projects.js           Generated
assets/projects/<slug>/    DROP YOUR PHOTOS HERE
tools/build.py             Regenerates pages and the photo list
```

## Samanala Sankalana 2026 (hand-designed page)
This page follows the event's branding guidelines (maroon #7B003F, purple #69207E, Helvetica, no drop shadow or glow on the logo).
It is marked `"custom": true` in `data/projects.json`, so `tools/build.py` never overwrites it.
Edit it directly: `projects/samanala-sankalana-2026.html`, `css/samanala.css`, `js/samanala.js`.
Its images are in `assets/projects/samanala-sankalana-2026/` (`brand/`, `campaign/`, `photos/`).
The campaign pieces and key photos were cropped from the guideline artboards, so they are small.
Replace them with the originals using the same file names for a sharper page.

## Adding photos
1. Copy the photos into `assets/projects/<slug>/` (for example `assets/projects/roar-26/`).
   They are shown in file-name order (`01.jpg`, `02.jpg` ...). Resize to about 2000px wide first so pages stay fast.
2. Run `python3 tools/build.py`.
3. The first photo becomes the project's card on the landing page and its hero backdrop.

## Adding a project
Add an entry to `data/projects.json` (copy an existing one), add a theme block in `css/themes.css`
(`body.t-<slug>`), and run `python3 tools/build.py`.
`deco` can be: `ripples`, `track`, `rings`, `embers`, `butterflies`.

## Contact buttons
Fill the `links` in `data/projects.json` (email, instagram, facebook, whatsapp). Empty ones are hidden.
Then run `python3 tools/build.py`.

## Publishing on GitHub Pages
Upload the whole folder to a repository, then Settings > Pages > Deploy from branch > main / root.
