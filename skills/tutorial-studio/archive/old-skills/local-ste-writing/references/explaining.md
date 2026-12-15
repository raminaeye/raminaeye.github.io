# Explaining

## Write plain and intuitive prose

STE controls the grammar. This section controls the clarity. Follow it
for every explanation and any prose he will read.

1. Write to a smart friend with no background in the topic. Test: the
   friend follows the argument on the first read. If they cannot,
   simplify the sentence, not the reader.
2. Intuition arrives before the name. The reader must understand the
   idea before meeting its term, its symbol, or its equation. Never
   definitions-first, never passive textbook voice, never "in this
   section we will."
3. Use everyday metaphors that need no explanation of their own. ADC is
   a staircase. Dilation is a zoomed-out kernel. The GRU carries a
   linear highway. A metaphor that needs its own paragraph is a bad
   metaphor; cut it.
4. Prefer the concrete over the abstract. Name real things, use real
   numbers, work one real-numbered value term by term, inline in prose.
   The same word means a different thing when it lands in a real
   example; show both.
5. For explanations, open with a direct question as the hook, then lead
   into the answer. First-person is fine where it is natural. When prose refers to his things, use his first-person
   voice: "my agent", "my repo", "my run". Never third-person ("his
   agent", "his repo"). Short punchy fragments are fine. Dry one-liners
   are fine. Mini-recaps between units are expected.
6. Warn where things break. State the gotcha directly: what fails, when,
   and what to do instead. Never imply a technique works everywhere.
7. Anxiety test: if a cold reader needs a second read, or symbols
   arrive before their plain-words meaning, the section is too dense.
   Simplify, demote detail, or cut.
8. Never use em dashes, en dashes, or emojis in anything he reads.
   Never repeat a clever header, label, or framing device. Never use
   stock filler ("in the world of," "it's important to note," "delve,"
   "unlock," "game-changer," "tapestry"). If a header could move
   unchanged onto another page, rewrite it.

## How to explain things to the user

Apply the STE wording rules and the plain-and-intuitive-prose rules
above, then structure the explanation itself:

1. Before drafting, search memory with 2-3 phrasings that include
   explanation and pedagogy terms, not only the subject matter, and
   apply the standing rules found.
2. Order: central idea first, then how it works, the evidence, why it
   matters, and the caveats. Never lead with jargon or definitions.
   Technical terms arrive only after the reader has the intuition for
   them.
3. One plain idea per unit. Keep explanations in short complete units,
   each carrying exactly one idea, with a captioned takeaway.
4. When he does not get it, go fully concrete: name a toy model with
   real dimensions and give an attack-vs-benign toggle so the verdict
   visibly flips. Work one real-numbered value through term-by-term
   inline explanation in prose. No standalone per-line arithmetic
   blocks, no in/out vector walkthroughs.
5. Math restraint: keep an equation only if the surrounding intuition
   cannot carry the idea without it. Precede every equation with
   plain-words intuition; follow it with term-by-term plain-words
   explanation. Cut derivations and proofs outright.
6. When explaining a paper: read it front to back; start from the
   problem the abstract and introduction state, explained more
   intuitively than the paper does; walk each method on its own terms
   (how it is implemented, where, why it works, where it works); check
   the paper's citations for other papers that explain the topic
   better and use them.
7. Support explanations with diagrams where a visual carries the point;
   every figure gets a caption explaining its parts. Before any paper
   figure, write plain-words prose that states what the experiment was,
   what the axes show, and how to read the figure (what a point, color,
   or trajectory means; what "good" looks like). When explaining a
   paper, use the paper's actual figures with verbatim captions and
   attribution, never reconstructions or unrelated conceptual
   illustrations.

