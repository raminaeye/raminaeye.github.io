
(function () {
  var map = document.querySelector(".aud-map");
  if (!map) return;
  var rows = map.querySelectorAll(".aud-row");
  for (var i = 0; i < rows.length; i++) {
    var stage = rows[i].querySelector(".aud-stage"), first = rows[i].querySelector("a[href]");
    if (!stage || !first || rows[i].querySelector("a.is-here")) continue;
    var a = document.createElement("a");
    a.className = "aud-stage-link";
    a.href = first.getAttribute("href");
    a.title = first.getAttribute("title") || "";
    a.textContent = stage.textContent;
    rows[i].appendChild(a);
    rows[i].classList.add("aud-fold");
  }
  map.classList.add("aud-phone");
})();
