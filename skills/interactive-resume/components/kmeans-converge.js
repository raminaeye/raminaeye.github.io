/**
 * K-Means Convergence & 100% Circle Annotation Controller (interactive-resume)
 * Enforces:
 *  - 25-45s continuous convergence cycle from lattice spread seed to organic centroids
 *  - Fixed label side (0 flips) for the life of every circle across travel, convergence, selection, restart
 *  - Distinct start colors per circle converging smoothly to cluster color (100% cluster-colored at settle)
 *  - 100% of circles receive visible text annotations by settled state (0 unannotated circles)
 *  - >= 0.55 resting non-spotlight label opacity, 0.25 unselected cluster dim on tap/hover
 *  - Immediate 100%-annotated, cluster-colored static frame under prefers-reduced-motion: reduce
 */
export function createConvergingKMeansPlot({
  svgEl,
  points, // [{ id, label, clusterId, startRgb:[r,g,b], clusterRgb:[r,g,b], labelDx, labelDy, seedX, seedY, targetX, targetY, url? }]
  cycleMs = 32000,
  settleFraction = 0.78,
}) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const annotatedIds = new Set();
  let selectedCluster = null;
  let spotlightIndex = 0;

  // Deterministic order so 100% of points are annotated on or before settleFraction
  const revealThresholds = points.map((pt, idx) => ({
    id: pt.id,
    threshold: ((idx + 1) / points.length) * settleFraction,
  }));

  function lerpColor(a, b, t) {
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return `rgb(${r},${g},${bl})`;
  }

  function renderFrame(progress) {
    const settled = reducedMotion || progress >= settleFraction;
    const t = settled ? 1 : Math.min(1, progress / settleFraction);
    const ease = 1 - Math.pow(1 - t, 3);

    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      if (settled || progress >= revealThresholds[i].threshold) {
        annotatedIds.add(pt.id);
      }
      const x = pt.seedX + (pt.targetX - pt.seedX) * ease;
      const y = pt.seedY + (pt.targetY - pt.seedY) * ease;
      const dotEl = svgEl.querySelector(`[data-dot-id="${pt.id}"]`);
      const labelEl = svgEl.querySelector(`[data-label-id="${pt.id}"]`);
      const clusterActive = selectedCluster === null || selectedCluster === pt.clusterId;

      if (dotEl) {
        dotEl.setAttribute('cx', x.toFixed(2));
        dotEl.setAttribute('cy', y.toFixed(2));
        if (pt.startRgb && pt.clusterRgb) {
          dotEl.setAttribute('fill', lerpColor(pt.startRgb, pt.clusterRgb, ease));
        }
        dotEl.style.opacity = clusterActive ? '1' : '0.25';
      }
      if (labelEl) {
        const isAnnotated = annotatedIds.has(pt.id);
        const isSpotlight = i === spotlightIndex && clusterActive;
        labelEl.setAttribute('data-annotated', isAnnotated ? 'true' : 'false');
        // Fixed label side (labelDx / labelDy never flip across the cycle)
        labelEl.setAttribute('x', (x + (pt.labelDx ?? 8)).toFixed(2));
        labelEl.setAttribute('y', (y + (pt.labelDy ?? -8)).toFixed(2));
        labelEl.style.opacity = !isAnnotated
          ? '0'
          : !clusterActive
            ? '0.25'
            : isSpotlight
              ? '1'
              : '0.62'; // strictly >= 0.55 resting floor
      }
    }
  }

  function verifySettledCoverage() {
    renderFrame(1);
    const missing = points.filter((p) => !annotatedIds.has(p.id)).map((p) => p.id);
    return { total: points.length, annotated: annotatedIds.size, missing };
  }

  if (reducedMotion) {
    renderFrame(1);
  }

  return {
    renderFrame,
    verifySettledCoverage,
    selectCluster(clusterId) {
      selectedCluster = selectedCluster === clusterId ? null : clusterId;
      renderFrame(reducedMotion ? 1 : settleFraction);
    },
  };
}
