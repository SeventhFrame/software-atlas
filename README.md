# Software engineering atlas

A map of topics in software engineering, with a view for each role.

The topics and role levels were drafted with AI. They haven't been reviewed by people who do those jobs, so corrections are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## What's here

| File | What it's for |
|---|---|
| `content/` | The topics, areas and role levels, one file per section |
| `content/contents.json` | The list of roles, and the order of the sections |
| `guided/` | The guided practice suggestions, one file per role |
| `index.html` | The page |
| `app.js` | Reads `content/` and `guided/` and draws the page |
| `style.css` | How it looks |
| `check.py` | Finds mistakes in `content/` and `guided/` |

There is nothing to install or build.

## See it on your computer

The page loads its content from separate files, so opening `index.html` directly won't work. From this folder, run:

```
python3 -m http.server
```

Then open http://localhost:8000.

## Publish it with GitHub Pages

In the repository's settings, open Pages, choose "Deploy from a branch", then pick `main` and `/ (root)`. Keep the empty `.nojekyll` file, because it tells GitHub to serve the content files as they are.
