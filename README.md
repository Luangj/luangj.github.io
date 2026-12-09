# luangj.github.io

My personal website. Live at **https://luangj.github.io**

Everything can be edited straight on GitHub: open a file, click the pencil icon, change it, then **Commit changes**. The site updates about a minute later.

## Change my details, summary or experience
Edit **`_data/profile.yml`**. Name, headline, summary, quick facts, experience timeline, LinkedIn and GitHub links all live there.

## Add a project
Edit **`_data/projects.yml`**. Copy an existing block (from `- title:` down to `size:`), paste it where you want it in the list, and change the text.

- `art` picks the generated picture: `spikes`, `payoff`, `meanrev`, `scatter`, `bars`, `heat`, `digits`, `stairs`, `surface`
- `size` is `normal`, `wide` (2 columns) or `full` (whole row)
- `link` is where the tile goes when clicked; leave it as `""` for no link

## Write a thought
Click **Add file → Create new file** and name it inside `_posts/` like this:

```
_posts/2027-01-15-why-the-vol-smile-exists.md
```

(date first, then the title with dashes). Start the file with:

```
---
title: Why the vol smile exists
art: surface
---

Your writing goes here. Normal text, **bold**, *italics*, [links](https://example.com), lists and headings (## Heading) all work.
```

`art` is optional and uses the same options as projects. It shows next to the post on the home page.

To delete the starter post, delete `_posts/2026-12-09-welcome.md`.

## Using a custom domain later
Buy the domain (e.g. the free `.me` from the GitHub Student Pack), then go to **Settings → Pages → Custom domain**, type it in, and follow GitHub's DNS instructions.
