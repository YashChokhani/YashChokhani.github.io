# Yash Chokhani — Portfolio

My portfolio and build log: drones, RC aircraft, flight controllers and embedded electronics.

Live site: `https://<your-github-username>.github.io/`

## Easiest way to edit: the admin page

Open **https://yashchokhani.github.io/admin.html**, sign in with a GitHub token (the page shows how to make one), and use the Posts, Projects, Profile and Colours tabs. Everything saves straight to this repository; the site updates 1–2 minutes later.

Content now lives in two files: `posts.json` (build log) and `site.json` (profile text, project cards, contact links, colours).

---


## Put it online (one time, about 5 minutes)

1. Sign in at github.com and click **New repository**.
2. Name it exactly **`<your-github-username>.github.io`** (for example `yashchokhani.github.io`), make it **Public**, and click **Create repository**.
3. Click **uploading an existing file**, drag in everything from this folder (`index.html`, `site.js`, `posts.json`, `site.json`, `README.md` and the whole `media` folder — drag the folder itself so it keeps its name), then click **Commit changes**.
4. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
5. Wait 1–2 minutes and open `https://<your-github-username>.github.io/`. That link never changes.

## Add a new post

1. In the repo, open the **media** folder → **Add file → Upload files**. Upload your photos and videos (JPG, PNG, WebP, GIF, MP4 or WebM, under 25 MB each in the browser). Commit.
2. Open **posts.json** → click the pencil (Edit). Add a block at the top of the list:

```json
  {
    "id": "edf-first-run",
    "title": "First run of the ducted EDF",
    "project": "Ducted EDF",
    "date": "2026-12-21",
    "text": "Ran it on the thrust stand at 50% throttle. Stator fins killed most of the torque roll.",
    "media": ["edf-1.jpg", "edf-2.jpg", "edf-run.mp4"]
  },
```

3. Click **Commit changes**. The site updates within a minute or two.

Rules for posts.json:
- Every block is separated by a comma, but the **last** block has no comma after it.
- `date` is `YYYY-MM-DD`. Newest dates show first.
- `id` is any short unique name (letters, numbers, dashes). Each post gets its own link: `…github.io/#post-<id>`.
- `project` must match a project card title exactly so its **Posts** button finds it:
  `Drone charging station`, `3D-printed micro quadcopter`, `ESP32-S3 RC flight controller`, `Green foam RC plane`,
  `F-22 foam RC jet`, `Gimbal flight stick`, `Peltier cooler`, `Custom UAV flight controller`, `Ducted EDF`,
  `Coreless thrust stand and brushed ESC`.
- `media` lists file names in the `media` folder. A YouTube link also works (it shows a "Watch on YouTube" button), which is best for long videos.
- Newest dates show first.

## Contact links

Edit **site.json** and fill in what you want shown (links must start with `https://`):

```json
{
  "email": "you@example.com",
  "linkedin": "https://www.linkedin.com/in/…",
  "github": "https://github.com/…",
  "instagram": "",
  "youtube": "",
  "resume": "https://drive.google.com/…"
}
```

## Add or change a project card

Edit the `PROJECTS` list near the top of **site.js**. Each card has a title (`t`), a description (`d`) and tags (`k`).

## Big videos

GitHub refuses single files over 100 MB, and browser uploads are limited to 25 MB. Compress clips (HandBrake, "Fast 720p30") or upload long ones to YouTube and put the YouTube link in `media`.
