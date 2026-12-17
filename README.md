# agent-zero-hub

Link-in-bio and AI project showcase for Instagram [@x_agent_zero](https://www.instagram.com/x_agent_zero/).

Static site (no build step), deployed on Vercel.

## Add a project
Edit `data/projects.json`: add an object to `projects`. Put images in `projects/<slug>/`.
Video slot: `video.type` is `mp4` (file path), `youtube` (video id), `link` (Reels/any URL), or `none`.

## Run locally
```
python3 -m http.server 4173
```
