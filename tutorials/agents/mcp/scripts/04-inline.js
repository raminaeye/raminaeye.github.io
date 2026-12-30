
    /* Tool caller (Figure 4): pick a tool from the server list and call it.
       The request and result messages appear in the log only after the
       reader approves. At rest the exact weather call waits for approval.
       No numbers shown. */
    (function () {
      var TOOLS = {
        get_weather: {
          want: 'get_weather, city Lisbon',
          req: '<span class="mc-dir">Client to server</span><code>tools/call</code> get_weather, city Lisbon',
          res: '<span class="mc-dir">Server to client</span>The tool returns clear skies in Lisbon.',
          verdict: 'The user approved the call, the weather tool ran with the city the model chose, and its answer goes back to the model.'
        },
        search_docs: {
          want: 'search_docs, query refunds',
          req: '<span class="mc-dir">Client to server</span><code>tools/call</code> search_docs, query refunds',
          res: '<span class="mc-dir">Server to client</span>The tool returns the refunds page it found.',
          verdict: 'The user approved the call, the search tool ran with the words the model chose, and its answer goes back to the model.'
        },
        translate: {
          want: 'translate, text hello, language French',
          req: '<span class="mc-dir">Client to server</span><code>tools/call</code> translate, text hello, language French',
          res: '<span class="mc-dir">Server to client</span>The tool returns Bonjour.',
          verdict: 'The user approved the call, the translate tool ran with the text the model chose, and its answer goes back to the model.'
        }
      };
      var PICKS = {
        get_weather: document.getElementById('mcPickWeather'),
        search_docs: document.getElementById('mcPickSearch'),
        translate: document.getElementById('mcPickTranslate')
      };
      var current = 'get_weather';
      var called = false;
      var req = document.getElementById('mcToolReq');
      var res = document.getElementById('mcToolRes');
      var status = document.getElementById('mcStatus');
      var verdict = document.getElementById('mcVerdict');
      var callBtn = document.getElementById('mcCall');
      var lanes = document.getElementById('mcToolLanes');
      var log = document.getElementById('mcToolLog');
      function show() {
        var t = TOOLS[current];
        Object.keys(PICKS).forEach(function (k) {
          var on = k === current;
          PICKS[k].classList.toggle('mc-pick-on', on);
          PICKS[k].setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        lanes.style.display = called ? '' : 'none';
        log.hidden = !called;
        if (called) {
          req.innerHTML = t.req;
          res.innerHTML = t.res;
          req.hidden = false;
          res.hidden = false;
          status.textContent = 'Answered';
          callBtn.disabled = true;
          if (document.activeElement === callBtn) PICKS[current].focus();
          status.classList.remove('mc-wait');
          verdict.textContent = t.verdict;
        } else {
          req.hidden = true;
          res.hidden = true;
          status.textContent = 'Ready to call';
          callBtn.disabled = false;
          status.classList.add('mc-wait');
          verdict.textContent = 'The model wants this exact call: ' + t.want + '. Consent covers this call only, so picking a different tool asks again.';
        }
      }
      Object.keys(PICKS).forEach(function (k) {
        PICKS[k].addEventListener('click', function () {
          
          current = k;
          called = false;
          show();
        });
      });
      callBtn.addEventListener('click', function () { called = true; show(); });
      show();
      var WT = [
        ['get_weather', false],
        ['search_docs', false],
        ['search_docs', false],
        ['search_docs', false],
        ['search_docs', false],
        ['search_docs', false],
        ['translate', false],
        ['get_weather', false],
        ['get_weather', true]
      ];
      document.getElementById('mcTool').wtStep = function (n) {
        if (typeof n !== 'number') return;
        n = Math.max(0, Math.min(WT.length - 1, n));
        current = WT[n][0];
        called = WT[n][1];
        show();
      };
    })();
    
    /* Connector-count plot: 4 hosts, M servers. Pairwise 4M, MCP 4+M. */
    (function(){var s=document.getElementById('mcServers');if(!s)return;var v=document.getElementById('mcServersVal'),o=document.getElementById('mcPlotOut'),g=document.getElementById('mcGuide'),pd=document.getElementById('mcPairDot'),md=document.getElementById('mcMcpDot');
    function X(m){return 70+40*(m-1);} function Y(c){return 158-3.6*c;}
    function render(){var m=+s.value,pair=4*m,mcp=4+m;v.textContent=m;g.setAttribute('x1',X(m));g.setAttribute('x2',X(m));pd.setAttribute('cx',X(m));pd.setAttribute('cy',Y(pair));md.setAttribute('cx',X(m));md.setAttribute('cy',Y(mcp));o.textContent='With 4 hosts and '+m+' servers, pairwise wiring needs '+pair+' connectors. MCP needs '+mcp+', saving '+(pair-mcp)+'.';s.setAttribute('aria-valuetext',m+' servers, pairwise '+pair+', MCP '+mcp);}
    s.addEventListener('input',render);render();document.getElementById('mcPlot').wtStep=function(n){if(typeof n==='number'){s.value=String(1+Math.max(0,Math.min(7,n)));render();}};})();
