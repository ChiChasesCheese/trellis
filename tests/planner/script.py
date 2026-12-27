"""A scripted Anki for the planner's tests: answers what it is told to, keeps every write in order."""
from __future__ import annotations

READS = {"deckNames", "findCards", "findNotes", "cardsInfo", "notesInfo", "getDeckConfig", "getReviewsOfCards", "modelFieldNames"}


class Script:
    def __init__(self, **answers):
        """`answers`: action -> a value, or a function of the params."""
        self.answers, self.writes, self.asked = answers, [], []

    def __call__(self, action, **params):
        if action in READS:
            self.asked.append((action, params))
            answer = self.answers.get(action, [])
            return answer(**params) if callable(answer) else answer
        self.writes.append((action, params))
        answer = self.answers.get(action)
        return answer(**params) if callable(answer) else answer

    def written(self, action: str) -> list[dict]:
        return [p for a, p in self.writes if a == action]
