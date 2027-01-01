# Software engineering atlas

An adhoc map of topics in software engineering, with a view for each role. Vibe slopped and mostly for self-use but happy to accept contributions. None of this has been reviewed by experts in field yet and is very much just a broad map to give a general sense of where to start.

Recommend pairing with the [OSSU Computer Science resource](https://github.com/ossu/computer-science). Some key learning resources are pulled from there.

Contributions welcome, see [CONTRIBUTING.md](CONTRIBUTING.md).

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
