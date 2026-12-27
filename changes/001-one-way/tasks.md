# 001: tasks

- [ ] T1 Fitness tests, red first. Check: `pytest tests/test_architecture.py`
- [ ] T2 The replay tool, with its own tests. Check: `pytest -k DP_5`
- [ ] T3 `trellis/anki.py`: timeout, action in the error, `cards_info`, `notes_info`. Check: `pytest -k "DP_3 or DP_4"`
- [ ] T4 Exam points move to `trellis/exam_points.py`, the private-term list to `trellis/private_terms.py`. Check: `pytest -k DP_1`
- [ ] T5 The cycle atlas / export / snapshot. Check: `pytest -k DP_2`
- [ ] T6 The twelve clients. Depends on T3. Check: `pytest -k DP_3`, replay of every scenario
- [ ] T7 Independent review
