"""Chunk the knowledge base in kb/ and embed it into src/data/kb.json.

Run from the repo root:  python scripts/embed_kb.py

Each "## " section becomes a chunk (or the whole file if it has none).
Anything from "TODO" to the end of its line is dropped, so unfinished notes
never reach the chatbot. If sentence-transformers is installed, every chunk
also gets a normalised all-MiniLM-L6-v2 vector; otherwise only the text is
written and the site falls back to keyword retrieval.
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KB_DIR = ROOT / "kb"
OUT = ROOT / "src" / "data" / "kb.json"
MODEL = "sentence-transformers/all-MiniLM-L6-v2"
MAX_WORDS = 220

TODO = re.compile(r"TODO\b[^\n]*")


def clean(text):
    text = TODO.sub("", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def split_long(text, max_words=MAX_WORDS):
    """Split on paragraphs so no chunk is much longer than max_words."""
    parts, current = [], []
    for para in text.split("\n\n"):
        if current and len(" ".join(current + [para]).split()) > max_words:
            parts.append("\n\n".join(current))
            current = []
        current.append(para)
    if current:
        parts.append("\n\n".join(current))
    return parts


def chunks_for(path):
    raw = path.read_text(encoding="utf-8")
    title_match = re.search(r"^# (.+)$", raw, re.M)
    file_title = title_match.group(1).strip() if title_match else path.stem
    body = re.sub(r"^# .+$", "", raw, count=1, flags=re.M)

    sections = re.split(r"^## (.+)$", body, flags=re.M)
    # re.split gives [intro, title1, body1, title2, body2, ...]
    pieces = [(file_title, sections[0])]
    pieces += [(sections[i].strip(), sections[i + 1]) for i in range(1, len(sections), 2)]

    out = []
    for title, text in pieces:
        text = clean(text)
        if len(text.split()) < 8:
            continue
        for n, part in enumerate(split_long(text)):
            out.append({
                "id": f"{path.stem}-{len(out)}",
                "source": path.name,
                "title": title,
                "text": part,
            })
    return out


def main():
    chunks = []
    for path in sorted(KB_DIR.glob("*.md")):
        chunks.extend(chunks_for(path))

    payload = {"model": None, "chunks": chunks}

    try:
        from sentence_transformers import SentenceTransformer
    except ImportError:
        print("sentence-transformers not installed, writing text chunks only.", file=sys.stderr)
    else:
        model = SentenceTransformer(MODEL)
        inputs = [f"{c['title']}. {c['text']}" for c in chunks]
        vectors = model.encode(inputs, normalize_embeddings=True)
        for chunk, vec in zip(chunks, vectors):
            chunk["vector"] = [round(float(x), 5) for x in vec]
        payload["model"] = MODEL

    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Wrote {len(chunks)} chunks to {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
