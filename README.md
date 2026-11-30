# Vansh Diora — personal site

Trips, experiences, writing, books & films, projects, quotes and photos.
Plain HTML/CSS/JS, no build step. Content lives in `data/*.json`, photos in `media/`.

## Two views

| | How | What you can do |
|---|---|---|
| **Edit view** (your Mac) | Double-click **Open Editor.command**, or run `python3 serve.py` | Pencil in the left rail (or press **E**). Edit anything, add entries, drop in photos, add trip days with map pins, then hit **Publish to the web**. |
| **Public view** (everyone) | GitHub Pages serves this folder | Read-only. Drafts and hidden sections never show. |

Keyboard: **⌘K** or **/** to search everything · **E** to toggle edit mode · **⌘S** saves while the editor is open.

## Sections

- **Home**: intro, a desk of photos you can drag around, latest everything
- **About**: intro, quick facts, strengths, what I'm working on, interests, questions I'm sitting with, the next three years, growing up, and my people (hidden by default)
- **Experiences**: reflections, events and memories by month, plus books and films once I write about them
- **Writing**: money stories, stories I've heard, memories, essays
- **Trips**: map of every trip, then each trip day by day (Day One, Day Two…) with a map that follows along as you scroll
- **Library**: books, films and shows with status, rating and what I thought (adding a "date finished" and a review puts it in Experiences too)
- **Projects**: things I've built, hover previews, and a milestones timeline
- **Quotes**: a pinboard of lines and where I found them
- **Photos**: everything, including trip photos

## Publish on GitHub Pages (one time)

```bash
cd ~/Desktop/"Vansh Website"
git init
git add -A
git commit -m "First version"
git branch -M main
# make an empty repo on github.com first, e.g. vansh-website
git remote add origin https://github.com/<your-username>/vansh-website.git
git push -u origin main
```

Then on GitHub: **Settings → Pages → Source: Deploy from a branch → main / (root)**.
The site will be at `https://<your-username>.github.io/vansh-website/`.
After that, the **Publish to the web** button in edit mode does `git add`, `commit` and `push` for you.

## Good to know

- Everything in `data/` and `media/` is public once pushed, **including drafts and hidden sections** (they're only hidden on the page). Keep truly private things out of the repo.
- Every save keeps a backup of the previous version in `.backups/` (not pushed).
- Photos are shrunk to about 2200px before they're saved.
- Maps: © OpenStreetMap contributors, tiles by CARTO. Book covers can come from Open Library.
# vansh-website
# vansh-website
# vansh-website
# vansh-website
