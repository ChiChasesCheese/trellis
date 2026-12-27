# 001: tasks

- [x] T1 Fitness tests, red first. Check: `pytest tests/test_architecture.py`
- [x] T2 The replay tool, with its own tests. Check: `pytest -k DP_5`
- [x] T3 `trellis/anki.py`: timeout, action in the error, `cards_info`, `notes_info`. Check: `pytest -k "DP_3 or DP_4"`
- [x] T4 Exam points move to `trellis/exam_points.py`, the private-term list to `trellis/private_terms.py`. Check: `pytest -k DP_1`
- [x] T5 The two cycles: atlas / export / snapshot, and the planner's (went with 002 T2). Check: `pytest -k DP_2`
- [x] T6 The twelve clients. Depends on T3. Check: `pytest -k DP_3`, replay of every scenario
- [x] T7 Independent review (together with 003 T7: the whole back end)
