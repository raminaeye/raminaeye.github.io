
/* adc fixwave 11: stage links carry their plain stage name as title,
   not the first folded pill title naming a later topic. */
document.querySelectorAll(".aud-map a.aud-stage-link").forEach(function(a){a.title=a.textContent;});
