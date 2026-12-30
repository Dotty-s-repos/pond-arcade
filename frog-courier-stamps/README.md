# Pond Post stamp album

An illustrated companion edition of Frog Courier. Three original six-layer GPT Paint stamps depict the route's scenery: lily pads and a red mailbox (First Delivery, 7 actions), an ochre stairway (Stair Post, 15), a dusk pond and lantern (Round the Pond, 23). The action number is the independently calculated shortest movement-and-turn count, not a requirement to earn the stamp.

Open `play-stamps.html` offline. Deliver every stamp in a route and end at the postbox to reveal its art in the album. Code edits, route selection, rewind, and replay reset do not erase album stamps. Clear Album resets only collected art; reloading resets the session. No persistent storage, remote resources, network requests or audio.

The three source `.gpaint` files reopen and export byte-for-byte identical PNGs. `stamp-sheet.png` is the inspected contact sheet, with alt descriptions in `stamps.json`. To reproduce the native drawing with the workshop's GPT Paint checkout, put it on PYTHONPATH and run `python draw.py`. The album builder uses the sibling Frog Courier project and embeds all three exact PNGs. Run `python build_album.py` and `node check_album.cjs`. The original game engine, card data, and existing UI behavior are unchanged except for the delivered-state album notification.

431 mock interface assertions verified all three earned/locked states, per-route qualification, no unlock on blocked or invalid code, persistence through rewinds/reset and clearing without changing the game. Not a live browser, mobile or screen-reader acceptance test. Actual Chrome acceptance pending supported preview/publication.
