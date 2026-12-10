# A card's history outlives any restructure

On 2026-11-28 the review log held 2,143 reviews on 1,098 cards that no longer existed — mostly LeetCode cards deleted
when the tracks were unified on 2026-11-14 and re-created under new ids. Moving cards between decks never lost anything
(Anki keeps a card's history wherever it goes, and Trellis finds a card by its `id::` tag, not its deck); deleting a
reviewed note and building a new one did. So (Chi, 2026-11-28: restructure freely, never lose progress):

- **A card id is permanent.** Rewording, moving to another leaf, another domain or another deck keeps the id.
- **A reviewed note is never deleted or re-created.** Retiring it means `scripts/anki_archive.py` (suspend and move);
  its history stays attached and still counts.
- **A replacement names what it replaces.** A new card that takes over old ones lists them under `replaces:`; the
  Snapshot counts the old notes' reviews toward the new card.
- **Derived notes point home.** A note built on a vault card (test questions, ten-second cards) carries
  `from::<card id>`, so its reviews count toward that card.
- **Loss is caught the same day.** The morning run counts reviewed cards that no longer exist
  (`scripts/atlas_daily.py continuity`) and warns when the number rises, while Anki's daily backup can still undo it.
