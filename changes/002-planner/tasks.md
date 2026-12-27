# 002: tasks

- [ ] T1 Layer tests, red first. Check: `pytest -k PL_1`
- [ ] T2 `planner/model`, `planner/inputs`. Depends on 001. Check: `pytest -k "PL_1 or PL_3"`, replay `report`
- [ ] T3 `planner/decide`, `planner/report`, `planner/apply`; `run()` goes. Check: `pytest -k PL_2`, replay `daily`, `deep`
- [ ] T4 The quick deck: `planner/quick/`. Check: replay of the `quick-*` scenarios
- [ ] T5 The retired decks. Check: `pytest -k PL_4`, replay `daily`
- [ ] T6 Independent review
