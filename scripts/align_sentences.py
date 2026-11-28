#!/usr/bin/env python3
"""Find when each sentence starts in a recorded narration clip.

The clip is split at its silences (ffmpeg silencedetect). Of all the silences, the N-1 that best
separate N sentences are chosen by dynamic programming: a boundary should fall where the share
of speech so far matches the share of text so far (sentence length in letters), and longer
silences are preferred (paragraph pauses are long, gaps between sentences shorter than those
inside sentences are rare). Returns the start time of every sentence and the clip length.

Usage as a script:  python3 scripts/align_sentences.py clip.mp3 "First sentence." "Second one." ...
"""
import json
import re
import subprocess
import sys


def duration(path: str) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def silences(path: str, noise: str = "-35dB", d: float = 0.18):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", f"silencedetect=n={noise}:d={d}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return list(zip(starts, ends + [None] * (len(starts) - len(ends))))


def weight(s: str) -> float:
    return max(1.0, len(re.sub(r"[^\w]", "", s)))


def align(path: str, sentences: list[str]):
    total = duration(path)
    n = len(sentences)
    sil = [(a, b if b is not None else total) for a, b in silences(path)]
    lead = sil[0][1] if sil and sil[0][0] <= 0.05 else 0.0
    tail = sil[-1][0] if sil and sil[-1][1] >= total - 0.05 else total
    inner = [(a, b) for a, b in sil if a > lead + 0.15 and b < tail - 0.05]
    if n == 1:
        return [round(lead, 2)], round(total, 2)

    # Speech time elapsed before each candidate silence (silences themselves excluded).
    speech_total = (tail - lead) - sum(b - a for a, b in inner)
    cand, gone = [], 0.0
    for a, b in inner:
        before = (a - lead) - gone
        cand.append({"a": a, "b": b, "frac": before / speech_total if speech_total > 0 else 0, "len": b - a})
        gone += b - a

    w = [weight(s) for s in sentences]
    cum = [sum(w[: j + 1]) / sum(w) for j in range(n - 1)]  # text share before sentence j+1

    G = len(cand)
    if G < n - 1:
        return None, round(total, 2)

    def cost(j, g):
        c = cand[g]
        return 120 * (c["frac"] - cum[j]) ** 2 - 0.9 * min(c["len"], 1.6)

    INF = float("inf")
    best = [[INF] * G for _ in range(n - 1)]
    back = [[-1] * G for _ in range(n - 1)]
    for g in range(G):
        best[0][g] = cost(0, g)
    for j in range(1, n - 1):
        run, arg = INF, -1
        for g in range(G):
            if g - 1 >= 0 and best[j - 1][g - 1] < run:
                run, arg = best[j - 1][g - 1], g - 1
            if run < INF:
                best[j][g] = run + cost(j, g)
                back[j][g] = arg
    g = min(range(G), key=lambda x: best[n - 2][x])
    if best[n - 2][g] == INF:
        return None, round(total, 2)
    picks = [g]
    for j in range(n - 2, 0, -1):
        g = back[j][g]
        picks.append(g)
    picks.reverse()
    starts = [lead] + [cand[p]["b"] - 0.05 for p in picks]
    return [round(max(0.0, s), 2) for s in starts], round(total, 2)


if __name__ == "__main__":
    at, secs = align(sys.argv[1], sys.argv[2:])
    print(json.dumps({"at": at, "seconds": secs}))
