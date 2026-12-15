
    /* Split forwarder (quantization split 2026-11-08): the five QAT anchors
       moved to qat.html. Runs at parse time and on hashchange; only ids in
       MAP move. Page 1 keeps no element with these ids. */
    (function () {
        var MAP = {'quantization-aware-training-qat':'qat.html','fig-11':'qat.html','quantEmaEqStatic':'qat.html','qat-training-fakequantize-details':'qat.html','fig-12':'qat.html'};
        function go() {
            var h = location.hash.slice(1), id;
            if (!h) return;
            try { id = decodeURIComponent(h); } catch (e) { return; }
            if (Object.prototype.hasOwnProperty.call(MAP, id)) location.replace(MAP[id] + '#' + encodeURIComponent(id));
        }
        go();
        window.addEventListener('hashchange', go);
    })();
    