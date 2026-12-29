
    /* lstmToy steps 2 and 3 draw one tank in the middle of a 400-wide
       viewBox. Below 600 px the viewBox crops to the tank, its three
       gates, and their labels (x 140 to 340), so they draw at the full
       phone cap width with the 15 px labels unshrunk. Display only. */
    (function () {
        function fitLstm() {
            var phone = window.matchMedia('(max-width: 600px)').matches;
            ['lstmS2', 'lstmS3'].forEach(function (id) {
                var svg = document.querySelector('#' + id + ' > svg.wk-svg');
                if (svg) svg.setAttribute('viewBox', phone ? '140 0 200 242.5' : '0 0 400 242.5');
            });
        }
        window.addEventListener('DOMContentLoaded', fitLstm);
        window.addEventListener('resize', fitLstm);
    })();
    