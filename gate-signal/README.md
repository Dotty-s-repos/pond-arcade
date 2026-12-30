# Gate Signal Ledger

The original Gatekeeper’s Signal art inspired three fictional deductive puzzles. After every watch changes exactly one of the binary candle, gate, or flag state. The watchers report selected post-change observations; absence is unknown. Start and end are shared, reports are true. Each watcher alone leaves several possible histories; joint clues force exactly one. Removing any one clue leaves multiple histories. This is not a real-world safety or signalling procedure.

Open play.html offline. Use the selectable changes, per-round independent Undo/clear, witness filters, optional partial history-count tool and joint check. Counts use a forward eight-state dynamic program, whereas Python independently enumerates all 3^n histories. No answers are embedded in the player; answers.json is the test-only reference. The artwork is an earlier original, embedded exactly and explicitly decorative. Actual Chrome pending.

Rebuild: python reference.py; python fixtures.py; python build.py; node test.js.
