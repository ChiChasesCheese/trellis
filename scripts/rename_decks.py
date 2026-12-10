"""Rename Anki decks in place, keeping their ids (cards, reviews and the phone's copies stay attached).

    uv run --no-project --with anki==26.9.3 python -I scripts/rename_decks.py <collection.anki2> <map.json>

map.json is [["old full name", "new full name"], …]; missing parents are created. Run with desktop Anki closed and a
backup taken, then reopen and sync. AnkiConnect cannot rename decks; moving cards into new decks instead changes every
card, which loses phone reviews not yet synced, and deleting the old decks orphans cards answered meanwhile.
"""
import json
import sys

from anki.collection import Collection

col = Collection(sys.argv[1])
done = 0
for old, new in json.load(open(sys.argv[2], encoding="utf-8")):
    did = col.decks.id_for_name(old)
    if did is None:
        print("no deck:", old)
        continue
    col.decks.rename(col.decks.get(did), new)
    done += 1
col.close()
print(f"{done} decks renamed")
