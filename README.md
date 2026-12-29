# DashLink CarPlay website

A static site: plain HTML, one stylesheet and one script. There is nothing to build.

| Path | What |
|---|---|
| `index.html` | Home |
| `download/` | APK download, install steps and install problems |
| `support/` | Setup guide, fixes, contact and open source credits |
| `privacy/` | Privacy policy for the app and this site |
| `404.html` | GitHub Pages error page |
| `assets/` | `site.css`, `site.js`, `icons.svg`, fonts (OFL) and images. Apple devices show San Francisco; all others load Inter |

The header and footer are repeated in each page, so change them in all five files.

## Preview

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open http://127.0.0.1:8765.

## Publish

The site expects a public repository named `dcarplay` under `dashlink-automotive`, which gives the address
https://dashlink-automotive.github.io/dcarplay/.

1. Push these files to the `main` branch, keeping `.nojekyll`.
2. In Settings, Pages, choose "Deploy from a branch", then `main` and `/ (root)`.

To use another name or a custom domain, replace `dcarplay` in every `.html` file, `sitemap.xml` and `REPO` in `assets/site.js`.
`404.html` uses paths that start with `/dcarplay/`, because GitHub serves it from any address.
Don't name the repository `carplay`: the main DashLink site already uses `/carplay/`.

## Release an APK

Create a release in the same repository with a tag such as `v1.0.1`, and attach the `.apk`. The download page finds the
newest release that has an APK (pre-releases count) and shows its version, size and date. No page needs editing.
Until there is one, the page offers email and WhatsApp instead.

## Copy rules

- Always say it's a beta. Never call it certified or endorsed by Apple, and keep the trademark lines in the footer.
- The CarPlay pictures are illustrations, and the footer says so. Keep that line, and the credits, as long as the pictures stay.
  - `hero-*` and `dash-*`: frames from Apple's WWDC23 video "Optimize CarPlay for vehicle systems", relit, with the album cover
    replaced. Apple owns the footage.
  - `screen-*` and `icon-*`: built with "CarPlay Design System" by Harsai Kron (Figma Community, CC BY 4.0), which needs the credit.
    The icons themselves belong to Apple, Google, Spotify, WhatsApp, Waze and Overcast.
  - `app-*`: real screenshots of DashLink CarPlay.
- Keep real maps, contact names, device names and hotspot passwords out of any new photo.
- Settings named on the site match the app. If one is renamed there, update `support/` and the home page.
