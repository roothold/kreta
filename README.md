# Kreta

Website and app concepts for Kreta, greek frozen yogurt swirls.

## What's here

- `index.html`: the concept gallery, with every website and app screen at full size.
- `prototype/`: the working prototype of the homepage and the My Kreta app. Scrolling pulls the swirl, the quiz and menu change a live 3D cup, and the app builds a cup, places an order and shows a pickup code.
- `concepts/`: full-size images of each screen (`*.jpg`) and smaller previews (`*-thumb.jpg`).

## Viewing it

The site is static, so GitHub Pages can host it. In the repository's settings, open **Pages** and set the source to **Deploy from a branch**, branch `main`, folder `/ (root)`. The gallery is then at the Pages address and the prototype at `/prototype/`.

To view it on your own computer, serve the folder with any static server, for example:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. three.js and the fonts load from public CDNs.

## Notes

- The swirl in the concept renders differs from Kreta's approved swirl. Final artwork will be redrawn with the approved swirl.
- Prices shown are estimates and are subject to change based on the final menu, ingredients and availability of supplies.
- Names, orders and rewards in the app are sample content. Rewards terms are to be confirmed.
