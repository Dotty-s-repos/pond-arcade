# The String Locks

An original silent harmonic-detective puzzle inspired by the String Harmonics workbench playtest. Open `play.html` offline. Five receipts show which of the first 24 partials sounded on an idealized string with 24 equal position divisions. Pick the required number of touches and one pluck from the available stock; compare the actual binary spectrum to the receipt. The first two have exactly one valid setup, the mirror receipt has four, the silent shelf has twenty, the false receipt has none. The reveal is optional. Keyboard-native controls and explicit fractional-position, partial, and mismatch labels supplement the diagram.

A touch at p/24 admits h if h·p ≡ 0 (mod 24); a pluck at q/24 rules out h if h·q ≡ 0 (mod 24). Combining touches intersects their allowed sets. With multiple touches, the required mode multiple is the least common multiple of each reduced denominator. Mirroring p to 24−p does not change the test. Within this ideal binary rule, possible patterns repeat every 24 partials; a blank first 24 is blank at every harmonic. This is a mathematical game, not an acoustical instrument simulation. No audio or external music is included.

## Reproduce

```
python3 reference.py
python3 build.py
node test.js
```

Independent Python Fraction arithmetic and numerical sine-zero comparisons cover all zero-, one- and two-finger combinations over 23 interior positions and all 23 possible plucks: 6,371 setups, 152,904 partial decisions. Independent catalogue matching finds exactly 1,1,4,20,0 solutions. 165,652 model and 7,807 actual-inline-script mock UI checks passed. The latter include every allowed setup in all five cards, deselection, partial mismatch classes, impossible/reveal and reset behavior. No exact desktop Chrome launch, phone, or screen-reader verification claimed.
