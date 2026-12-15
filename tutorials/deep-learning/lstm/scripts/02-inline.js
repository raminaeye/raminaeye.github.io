
    /* lstmToy steps 2 and 3 draw one tank in the middle of a 640-wide
       viewBox; on a phone that shrank the tank and its gate labels to about
       6 px. Below 600 px the viewBox crops to the tank and its three gates,
       so they draw at full phone width. Display only. */
    (function () {
        function fitLstm() {
            var phone = window.matchMedia('(max-width: 600px)').matches;
            ['lstmS2', 'lstmS3'].forEach(function (id) {
                var svg = document.querySelector('#' + id + ' > svg.wk-svg');
                if (svg) svg.setAttribute('viewBox', phone ? '236 0 244 388' : '0 0 640 388');
            });
        }
        window.addEventListener('DOMContentLoaded', fitLstm);
        window.addEventListener('resize', fitLstm);
    })();
    