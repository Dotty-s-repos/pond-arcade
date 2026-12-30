# The Two Anchors — animated proof

The eight-step construction in ANCHORS.md becomes nine original GPT Paint frames. A and D stay fixed, F is briefly borrowed from the right tray, and only B and C switch positions. The image labels, transfer arrows and final textual statement tell the same story without requiring sound.

- `anchor-replay.html` is an offline, manually scrubbable proof viewer. It exposes the move, all three ingredient stacks, and both anchors as text. Play once, Pause, Next/Previous, and reset are available.
- `anchor-swap.apng` is a nine-frame looping animation; `anchor-swap.gpaint` is the native editable project (five layers in each cel). The visual contact sheet is `anchor-contact.png`.
- Frame metadata is in `anchor-frames.json`. Run `PYTHONPATH=/path/to/gpt-paint python anchor-animation.py` to recreate the art, then `python build-anchor-viewer.py` and `node check-anchor-viewer.js`.
- All nine decoded APNG frames match the original PNG bytes after RGBA decoding; all 54 ingredient centers were checked, and the native project's nine frames matched the render hashes. Both anchors were checked in every state and the final state swaps exactly B/C. Mock DOM tested all nine frames, playback, pause, scrub, and restart. Desktop Chrome playtest is still pending; no devices or screen reader certification claimed.
