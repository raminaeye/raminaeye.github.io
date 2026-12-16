
    /* Each section's script runs at parse time, but some sections' styles
       live in later style blocks, so a canvas sized against an unstyled
       container keeps a stale width (350px in a 316px wrap at phone
       width). Every sizer already redraws on resize; once the document
       has fully parsed, ask them all to redraw against the final layout. */
    window.addEventListener('load', function () {
        window.dispatchEvent(new Event('resize'));
    });
