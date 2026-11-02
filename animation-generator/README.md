# BUSY Bar animation converter

Turn ordered image files into a BUSY Bar `.anim` file.

## Install

```sh
python3 -m pip install -r requirements.txt
```

## Convert frames

```sh
python3 busybar_anim.py --fps 12 -o loading.anim frames/001.png frames/002.png frames/003.png
```

The output canvas is automatically the width and height of the largest input
frame. Smaller frames are placed at the top-left of that transparent canvas.
Use `--align center` to center them instead.

PNG is recommended because it preserves transparent pixels. Pillow-supported
formats such as JPEG, GIF, and WebP also work; a JPEG has no transparency.

## Device size

The front BUSY Bar display is 72×16 pixels. The converter permits larger
animations because the `.anim` file format allows them, but animations intended
for the front display should normally not exceed 72×16.

## Use an animation in a BUSY Bar app

Put the generated file in the app's `animations` directory. A JavaScript app
with ID `org.example.animdemo` would have this layout on the BUSY Bar:

```text
/ext/user_assets/org.example.animdemo/
├── appmeta/
├── scripts/
└── animations/
    └── loading.anim
```

The app ID is its root-directory name and the `id` in
`appmeta/manifest.json`. To copy an animation to a BUSY Bar over its HTTP API,
replace `BUSY_BAR_HOST` and the app ID below:

```sh
curl --fail-with-body --data-binary @loading.anim \
  "http://BUSY_BAR_HOST/api/assets/upload?application_name=org.example.animdemo&file=animations/loading.anim"
```

Then ask the display API to render the uploaded file. The `path` is relative
to that app's root directory; it is not an absolute device path.

```sh
curl --fail-with-body \
  -H 'Content-Type: application/json' \
  -d '{
    "application_name": "org.example.animdemo",
    "elements": [{
      "id": "loading",
      "type": "animation",
      "path": "animations/loading.anim",
      "x": 0,
      "y": 0,
      "display": "front",
      "loop": true
    }]
  }' \
  "http://BUSY_BAR_HOST/api/display/draw"
```

Use the same JSON object from an app or integration that calls the display API.
`loop: true` repeats the animation; omit it or set it to `false` to play it
once. This converter creates the required `default` animation section, so no
`section` field is necessary.

For the front display, keep the animation at or below 72×16 and choose `x` and
`y` so it remains on-screen. The back display has different dimensions and
grayscale capabilities, so a front-display BGRA animation is not necessarily
appropriate there.
