from trellis.answers import read_json_answer


def test_a_json_answer_may_sit_in_a_fence_with_blank_lines_around_it(tmp_path):
    path = tmp_path / "a.json"
    for text in ('[1, 2]', '```json\n[1, 2]\n```', '\n\n```\n[1, 2]\n```\n\n\n', '  ```json\n[1, 2]\n```  \n'):
        path.write_text(text, encoding="utf-8")
        assert read_json_answer(path) == ([1, 2], "")
    path.write_text("```json\n[1, 2\n```\n", encoding="utf-8")
    value, error = read_json_answer(path)
    assert value is None and error.startswith(f"{path}: invalid JSON")
