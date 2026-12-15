
(function () {
  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var links = document.querySelectorAll(".aud-map a");
  for (var i = 0; i < links.length; i++) {
    if (links[i].getAttribute("href").toLowerCase() === here) { links[i].classList.add("is-here"); links[i].setAttribute("aria-current", "page"); }
  }
})();
