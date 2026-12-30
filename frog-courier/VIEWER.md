# Offline play desk

Open `play.html` in a browser. It contains all three routes and the exact interpreter; no dependencies, requests, sound or persistent storage. Each route begins with empty code (no solution preloaded). The route's optimal expanded action count is disclosed, but sample answers and oracle transitions are not embedded.

Edit the program or use insertion buttons. Changing code starts a fresh replay; Step runs one action, Run to end jumps to the outcome, Back reverses one action (or backs out of a failed attempt), Reset replay keeps the code, Clear code erases it. Changing routes clears the code. The map has a textual alternative with positions, facing and stamp count, a status announcement and source-character hints; if a focused Step or Back becomes disabled, focus moves to the other usable control. No shortcut intercepts the normal textarea or page keys.

Build and test:
```
python oracle.py
node check.cjs
python build.py
node play-check.cjs
```

All three supplied optimal paths were replayed forward and backward against the engine by a mock DOM harness. It also checked reset, blocked hop replay and rewind, syntax failures, insertion replacing a selection, clearing code, route isolation and focus transitions. 949 mock checks passed. These checks do not establish real browser focus event order, responsive rendering or screen-reader output. Desktop Chrome and touch acceptance are pending a supported preview or publication.
