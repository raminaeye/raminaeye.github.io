# raminaeye.github.io

Source for [raminaeye.github.io](https://raminaeye.github.io), Ramin Anushiravani's personal site. Its main part is a catalog of 193 hands-on machine learning tutorials with interactive demos that run in the browser. 27 tutorials also have an audio walkthrough.

## Tutorials by category

- Math Foundations (6)
- Classical Machine Learning (20)
- Deep Learning Fundamentals (41)
- Self-Supervised Learning (10)
- Transformers (17)
- LLMs (17)
- Generative Models (7)
- Reinforcement Learning (29)
- AI Agents (14)
- Model Efficiency (10)
- Multitask Learning (9)
- Audio and Signals (13)

## What's inside

- `index.html` is the home page
- `tutorial.html` is the tutorial catalog, and each tutorial is its own HTML file
- `cv.html` is the CV
- `pubs.html` lists patents, papers and slides
- `work.html` lists projects and their repos
- `podcasts/` holds the audio walkthrough files (audio, sidecar and script per tutorial) and the background music tracks

## How to run

The site is plain static HTML with no build step. Open any HTML file in a browser, or serve the folder:

```bash
python3 -m http.server
```

Every push to `main` deploys to GitHub Pages.
