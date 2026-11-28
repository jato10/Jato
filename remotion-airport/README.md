# Airport raw cut (Remotion)

35s vertical raw edit (1080x1920, 30fps). Media files are git-ignored.

1. Put the H.264 proxies in `public/`: `tarmac.mp4`, `escalator.mp4`, `fountain.mp4`, `tree.mp4`, `selfie.mp4`, `ambience.m4a`, `snowflakes.jpg`, `ornaments.jpg`, `ad.jpg` (iPhone HEVC must be transcoded to H.264 first; Chromium can't decode HEVC).
2. `npm install`
3. `npm run render` (add `--browser-executable=<chrome-headless-shell>` if Remotion can't download its browser).
