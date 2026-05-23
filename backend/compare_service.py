import difflib


def compare_contents(content_a: str, content_b: str) -> tuple[float, str]:
    lines_a = content_a.splitlines(keepends=True)
    lines_b = content_b.splitlines(keepends=True)
    diff = difflib.unified_diff(lines_a, lines_b, fromfile="file_a", tofile="file_b", lineterm="")
    diff_text = "\n".join(diff)

    matcher = difflib.SequenceMatcher(None, content_a, content_b)
    similarity = round(matcher.ratio(), 4)
    return similarity, diff_text
