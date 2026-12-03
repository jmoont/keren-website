# Keren Moont portfolio

A static portfolio site for Keren Moont, built with plain HTML, CSS and JavaScript and hosted on GitHub Pages. There is no build step: the files in this repo are the website.

## What's in here

| Path | What it is |
| --- | --- |
| `index.html` | Home page: Work, Experiences, Bio and Contact on one scrolling page |
| `work/ual-media-advertising.html` | Project page. Copy it to add another project |
| `404.html` | Page shown for any address that doesn't exist |
| `css/site.css` | All site styles: colours, fonts, layout, dark and light themes |
| `js/theme-init.js` | Applies the saved theme before the page draws (dark by default) |
| `js/site.js` | Theme toggle, mobile menu, carousel, video player, contact form |
| `assets/img/` | Images. Everything here is a placeholder for now |
| `assets/icons/logo.svg` | The KM logo |
| `assets/vendor/` | Bootstrap 5.3.9 and Swiper 14.5.0, kept in the repo so the site has no CDN dependency |
| `favicon.svg` | Browser tab icon |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

## Frameworks

- [Bootstrap 5.3](https://getbootstrap.com/) for the grid, the responsive navbar and mobile menu, form styles and validation, and the dark and light colour modes (`data-bs-theme`).
- [Swiper](https://swiperjs.com/) for the Work carousel (centred card with neighbours either side, arrows, swipe, keyboard).
- Fonts: DM Sans and Oswald from Google Fonts.
- Icons: a few [Bootstrap Icons](https://icons.getbootstrap.com/) inlined as an SVG sprite at the top of each page.

## Preview on your computer

Open a terminal in this folder and run:

```
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser. Opening `index.html` by double-clicking also works for most things.

## Common edits

**Swap a placeholder image.** Put the real image in `assets/img/` and change the `src` (and `width`/`height`) on the matching `<img>`. Suggested sizes: hero 2400 x 800, project cards 1200 x 800, portrait 900 x 1200, video poster 1600 x 900. JPG or WebP, ideally under 300 KB each.

**Add the video.** In `work/ual-media-advertising.html`, set `data-youtube-id="..."` (the ID after `v=` in a YouTube link) or `data-vimeo-id="..."` on the `.video-box`. The player loads only when someone presses play.

**Connect the contact form.** Create a free form at [formspree.io](https://formspree.io), then replace `YOUR_FORM_ID` in the form's `action` in `index.html`. Until then, pressing Submit shows a "not connected yet" message.

**Add a project.**
1. Copy `work/ual-media-advertising.html` to `work/<new-project>.html` and change the title, text, images and video ID.
2. In `index.html`, copy a `.swiper-slide` in the Work carousel and point its link at the new page.

**Social links.** Replace the `#` links in the footer of each page with the Instagram and LinkedIn profile URLs.

**Colours and fonts.** Change the variables at the top of `css/site.css`. Dark theme values are under `[data-bs-theme="dark"]`, light under `[data-bs-theme="light"]`.

## Publishing on GitHub Pages

1. Push to the `main` branch.
2. In the repo on GitHub, go to Settings, then Pages. Set Source to "Deploy from a branch", branch `main`, folder `/ (root)`.
3. The site appears at https://jmoont.github.io/keren-website/ within a minute or two. Each push to `main` updates it.

All links are relative, so the site also works on a custom domain without changes. The 404 page works out its own root (`/keren-website/` on github.io, `/` on a custom domain); if the repo is renamed, update the `repo` value at the top of `404.html`.
