# agent-zero-hub

Link-in-bio and AI project showcase for Instagram [@x_agent_zero](https://www.instagram.com/x_agent_zero/).

Static site (no build step), deployed on Vercel.

## Add a project
Edit `data/projects.json`: add a new object at the TOP of `projects` (newest first; older ones shift right). Set `"featured": true` on the one shown as 대표 프로젝트. Put images in `projects/<slug>/`.
Video slot: `video.type` is `mp4` (file path), `youtube` (video id), `link` (Reels/any URL), or `none`.

## Add an ebook
Edit `data/projects.json` → `ebooks` (shown as a 3-card row in the home page's `전자책` tab — `/` is the `프로젝트` tab, `/#ebooks` opens the ebook tab directly — in array order).
Each entry: `title` (Gumroad title), `desc`, `price`, `url`, `thumb` (square image in `assets/ebooks/`), `badge`.

## 1분 AI 기초 page (`/basics`)
`basics.html` reads `data/basics.json`. The reels studio regenerates and pushes it by itself whenever an episode is up on both Instagram and YouTube (it pulls the latest `main` first). To do it by hand:
```
python tools/export_basics.py --db <studio.db> --curriculum <CURRICULUM.md>
```
Only published episodes and the next episode's title are exported.

## Run locally
```
python3 -m http.server 4173
```
