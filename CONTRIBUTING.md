# Contributing

You don't need to know how to code. Everything on the page comes from the text files in `content/`, and you can edit them on GitHub with the pencil button.

## What an area looks like

```
## Caching

Core: Backend

Useful: Full-stack, Systems

Suggested material: [Name](https://example.com)

- Cache-aside
- Eviction policies
```

- `##` starts an area.
- `Start here`, `Core` and `Useful` list the roles that need it. Leave out any that don't apply, and leave out roles that don't need the area.
- The suggestion is optional. Use one per area, and call it `Suggested material` or `Suggested learning platform`.
- Each topic is a line starting with `-`.

## Common changes

- **Add a topic:** add a line to the right area.
- **Change a role's level:** move the role's name to a different line.
- **Add an area:** copy an existing one and change it.
- **Add a section:** add a file to `content/`, then add its name to `content/contents.json`.
- **Add a role:** add it to `content/contents.json`, then to the areas it needs.
- **Change guided practice:** edit the role's file in `guided/`. Copy an existing row or list item to keep the format. A role called `LLM systems` uses `guided/llm-systems.md`.

## Before you send it

If you can, run `python3 check.py`. It also runs by itself on GitHub, and says which line has a problem.

If you're changing levels for a job you do or have done, please say so. That's the most useful kind of correction.
