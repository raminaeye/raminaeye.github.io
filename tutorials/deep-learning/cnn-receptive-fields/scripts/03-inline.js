
    // Static diagram data: draws the RF growth figure above (no interactivity).
    (function () {
        var NS = "http://www.w3.org/2000/svg";
        var g = document.getElementById("rf-rows");
        if (!g) return;
        var pitch = 28, size = 24, x0 = 230;
        var rows = [
            { y: 14,  lo: -1, hi: -1 },  // input: no highlight
            { y: 54,  lo: 4,  hi: 6  },  // RF = 3
            { y: 94,  lo: 3,  hi: 7  },  // RF = 5
            { y: 134, lo: 2,  hi: 8  }   // RF = 7
        ];
        rows.forEach(function (row) {
            for (var c = 0; c < 11; c++) {
                var r = document.createElementNS(NS, "rect");
                var hot = c >= row.lo && c <= row.hi;
                r.setAttribute("x", x0 + c * pitch);
                r.setAttribute("y", row.y);
                r.setAttribute("width", size);
                r.setAttribute("height", size);
                r.style.fill = hot ? "var(--fig-teal)" : "var(--fig-bg)";
                r.style.stroke = hot ? "var(--fig-ink)" : "var(--fig-border)";
                r.setAttribute("stroke-width", hot ? 2 : 1);
                g.appendChild(r);
            }
        });
    })();
    