# Example: HTTP caching

A subject small enough to read in five minutes: five topics, seven cards, one reading. From the repository root:

```bash
uv run trellis --root examples/http-caching --all validate
uv run trellis --root examples/http-caching --domain http-caching build -o /tmp/http-caching.apkg   # open it in Anki
```

`skeleton/http-caching.yaml` says which topics exist and what must be known before what. Now break something: change `node:` in one of the
cards to a topic that is not in the skeleton, or let `freshness` require `revalidation`, and run `validate` again.
