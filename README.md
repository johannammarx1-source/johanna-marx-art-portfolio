# Johanna Marx Art

A static artist portfolio for Johanna Marx. The site is plain HTML, CSS, and vanilla JavaScript, so it can be hosted on GitHub Pages or any static host.

## Pages

- `index.html` — home, with a featured artwork, Fine Art and Murals previews, and three process videos
- `fine-art.html` — gallery grouped by year, with hover details and a lightbox
- `murals.html` — mural projects. Click a mural title to open its details and progress photos.
- `process.html` — a scrolling version of the WiSE talk on meditative techniques for creativity, plus process video thumbnails
- `about.html` — bio, portrait, and awards / C.V.
- `contact.html` — inquiry form connected to Formspree, plus a Connect list of social links

## Run locally

From the project folder:

```bash
python3 -m http.server 43127 --bind 127.0.0.1
```

Then open `http://127.0.0.1:43127`.

## Add or replace work

- Fine art pieces live in `js/artwork-data.js`. Each entry can include `id`, `title`, `media`, `date`, `dimensions`, `year`, `image`, `description`, optional `status`, optional `italics`, optional `companion`, optional `muse`, optional `sketches`, and optional `stories`. A `companion` shows a framed photo under the description and can open that piece. A `muse` adds the Meet the model Instagram link. A story needs `item`, `title`, `image`, and `href`, and appears in the lightbox as a thumbnail that opens the Instagram reel. Dimensions use the form `14in x 11in`. A `status` such as `In progress` appears in the lightbox after the dimensions.
- Murals live in `js/mural-data.js`. Each entry can include `id`, `title`, `place`, `date`, `dimensions`, `image`, `description`, optional `featuredVideo`, optional `muse`, and `progress` steps. A progress step is either an image or a video with a poster. Consecutive photos open as a scrolling stack, and videos play when they come into view. A `featuredVideo` sits at the top of the popup on its own. A `muse` adds the Meet the model Instagram link. Dimensions use the form `approx. 6ft x 6ft`. Update the matching place, date, dimensions, and description on `murals.html` as well.
- Put new images in `images/fine-art/`, `images/murals/`, `images/process/`, or `images/about/` with lowercase hyphenated filenames.
- Leave `image` empty to keep a labeled placeholder.

## Still to fill in

- Substack URL
- Remaining artwork photos
- The contact form sends through Formspree. Confirm the first Formspree message in the inbox tied to that form if Formspree asks.
