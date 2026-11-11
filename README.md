# Real Time

A music video made as a demo: "Real Time" by Model & the Weaver, every frame drawn live by the graphics card as the song
plays, in a web page, with WebGPU. Nothing is pre-rendered.

**Watch it drawn live: https://modelandtheweaver.github.io/real-time-live/** in a browser with WebGPU: Chrome or Edge on
Windows, macOS, ChromeOS or Android, Safari 26 on a Mac, iPhone or iPad, or Firefox on Windows. Where there's no WebGPU,
the page plays the recording instead.

The Model, a point of light, types the song as a program and dives into the picture it draws: text mode, a city
rebuilt a wave per word, Whitted's spheres and a path-traced Cornell box, Pong and a cracktro, a network trained on the
GPU in front of you, learning the picture, a city of cities, and the sky as it really is the moment you watch. It all
runs from the song's own data (its beats, its notes, its words as sung), in WGSL shaders and JavaScript, and nothing
else: no libraries, no build step.

Made by AI models with a person directing: the engine, every shader and script by Claude Opus 5.5 (Anthropic) in Claude
Code; the song made with Suno.

## Run it yourself

It's a static page: serve this folder and open it in a browser with WebGPU.

```
python3 -m http.server 8000
```

then open http://localhost:8000/. It opens on a terminal typing the prompt the film began with; press Enter or click
to send it, and the page goes full screen and the film starts with the song once its shaders are compiled (the first
time can take a minute or two, after that they're kept). Type and the keys take over the typing (`type` in the address
leaves it all to you).

On Linux, Chrome has WebGPU behind a switch: start it with `--enable-unsafe-webgpu --enable-features=Vulkan` (and, under
Wayland, `--ozone-platform=x11`).

Move the mouse for the scrubber: the song's sections and every sung word, a play button and full screen. Keys: space
pauses, the arrows seek (with shift, a frame), PgUp and PgDn jump a section, `h` shows the frame rate and the GPU's
time, `f` full screen, `r` the size. In the address: `t=SECONDS` to start at a moment, `res=WxH` to draw at a size of
your own (or `res=full` for the window's whole size; by default it's at most 1920 x 1080, and steps down where the
frames run late).

## The licence

The code is MIT (`LICENSE`). The song, its stem and the film are all rights reserved (`audio/README.md`). The fonts are
their makers' (`fonts/README.md`).
