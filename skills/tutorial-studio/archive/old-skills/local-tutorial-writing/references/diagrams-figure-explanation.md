# Figure explanation: introduction, readability, markers

Open this when writing or checking a figure's introduction, caption or short paragraph after it. The pointing and placement rules are in `diagrams-and-tools-diagrams.md, diagrams-and-tools-explain-plots-and-tools-by-pointing.md` under Explain plots and tools by pointing.

## Introduction

**Every figure gets a proper introduction** before any intuition or interpretation. It says what the diagram shows, what each axis measures, what each mark, dot and line means, and the architecture or setup it sits in, in plain words. It lives with the figure, in the caption or the short paragraph right after it, before the Intuition.

## Readability and markers

A marker dot that sits on a plotted line is a hollow ring, never a solid dot, so the line shows through the dot. Every plot must be readable on its own: each axis is labeled in plain words with its variable, using the words the page itself gives them, and every variable the plot uses is shown on the plot. A figure gets axis numbers and a y-axis label for every value the prose quotes beside it; numbers recomputing correctly does not pass a figure that shows none of them. A curve built from a paper's table must pass through the table's points; a legibility floor that forces it off a sourced point is unsatisfiable, so the point governs and the rest position is the free variable. The plot states its reading order: which panel first, and where the eye goes next. No text overlaps a plot line: labels sit clear of the lines, with leader lines where a label must point at a line. A figure whose axes are bare words, whose variables are missing, whose reading order is unstated, or whose text runs over its lines is not ready for its intuition.

## Nothing covers a diagram

**Nothing covers a diagram** or the box that contains it while the diagram is shown or narrated: no text, no marker, no fixed UI sits over the plotted content. A marker sits beside the line it marks, with the line visible, and never covers the mark it sits on, in any view that draws both. Draw the marker under the marks, arrows over the robot, and count visible arrows against tried cells in every view that draws arrows. The walkthrough scroll lands a figure fully above the player bar and below the header. A bar chart with exact values printed is fine even when two figures use different scales; no value is read from bar position. A label or arrow that shares a fixed-height wrap with a bar must not grow with the value the bar shows: when the annotation grows, the tallest bars shrink to fit it and the ordering inverts, so the best value draws the shortest bar.
