# Marker

Single home for marker behaviour. Other skills point here, never restate.

## Rules
- Never move past text while reading a previous sentence.
- Marker steps at sentence start, commas, semicolons, and colons.
- Figures: marker on the part being explained, each part separately.
- Equations: marker on the term being explained, each term separately, then the whole line.
- Marker moves with the audio. Never jumps over unread text. Term steps inside an equation are ordered.
- Highlight covers the words from the current marker to the next marker. Triangle stays. Main marker owns scroll and highlight.
- Narration opens a dropdown when the marker enters it, closes it when the marker leaves unless the reader opened it. No audio: dropdowns stay minimized.
- Second narrator question marker is temporary, shows what the question is about, never scrolls except into view once.
- Pressing Play scrolls to the part being narrated. Minimizing the play bar closes open sheets, including the music picker.
- Page edit after walkthrough placement requires fingerprint refresh and rendered marker movement proof at several audio times in the same package. Sidecar data alone is not proof.
- Hash guard: unmatched segment hash fails loudly, never silently nulls the marker. Zero-null, zero-wrong, hashes-ready, and pre-hash window are separate claims, each counted.
- Nested dropdowns: narration opens the innermost dropdown the marker enters first, then its parent. On leaving, narration closes in reverse order unless the reader opened either.
- Adjacent dropdowns: closing one never closes its neighbor. Reader-opened state is per dropdown.
- Reader toggles during narration: reader state wins until the marker leaves that dropdown.
