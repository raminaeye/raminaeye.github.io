/* podcast-player.js: "Listen to the podcast" row under each tutorial's title block.
   Plan: ~/workspace/tutorial-podcasts/player/PLAN.md (rev 2). Loaded by the
   PODCAST-HOOK in tutorial-nav.js. The EPISODES block is written by
   ingest.py; do not edit it by hand. With no episode for a page, nothing renders. */
(function () {
  'use strict';
  if (window.__pcPlayer) return;
  window.__pcPlayer = true;

  /* EPISODES-BEGIN */
  var EPISODES = {
  };
  /* EPISODES-END */

  /* NOTEBOOKLM-BEGIN: permanent NotebookLM Audio Overview links, one per
     tutorial page. Ramin's order 2026-11-11: once a link is at the top of a
     tutorial page it stays there, never removed, replaced or changed.
     2026-11-24: Ramin's approved episode-length plan removes 20 links
     outside 15 to 25 minutes; in-band links stay.
     2026-11-26: Ramin's order removes three links whose episodes need
     replacing: dqn.html, grpo.html and rl-policy-gradients.html.
     ingest.py replaces only the EPISODES block above, so this block survives
     episode ingests. Do not edit the URLs here; a link that fails its check
     is reported, never swapped. */
  var NOTEBOOKLM = {
    "rl.html": "https://notebook.google.com/notebook/60a870ea-c41b-4263-8106-efbd9185b2a9",
    "rl-methods.html": "https://notebooklm.google.com/notebook/be0bf37b-64a8-433d-956f-57fee8b024e2",
    "rl-policy-gradients.html": "https://notebooklm.google.com/notebook/09d4fdfd-d88f-4402-89b9-93cb434bed52",
    "q-learning.html": "https://notebooklm.google.com/notebook/120c274d-44f6-4a6f-af5b-c16d5b0176a6",
    "sarsa.html": "https://notebooklm.google.com/notebook/ab71e4bc-32d4-438b-b406-30481ecaf919",
    "dqn.html": "https://notebooklm.google.com/notebook/e84e36a5-bfd6-4427-b1fc-034e43073012",
    "reinforce.html": "https://notebooklm.google.com/notebook/5ca46267-a609-41e9-8fb7-5532181bb9bd",
    "actor-critic.html": "https://notebooklm.google.com/notebook/d37cbd05-0f45-4e1d-aae0-f9c39c6b70b1",
    "ppo.html": "https://notebooklm.google.com/notebook/b6b78822-ac10-480e-9012-20821a236444",
    "rl-continuous-actions.html": "https://notebooklm.google.com/notebook/e9a2ce43-8a7d-4c8f-baf5-020e073a9d68",
    "rl-model-based.html": "https://notebook.google.com/notebook/ea640875-f28e-424e-9e75-6eb021424cda",
    "dyna.html": "https://notebook.google.com/notebook/2d13d8e3-137e-4cbd-ad33-37f0d2b4cb42",
    "alphazero.html": "https://notebook.google.com/notebook/5fb9d760-86c1-42fe-9fe6-9052558bc090",
    "muzero.html": "https://notebook.google.com/notebook/125f4471-d0c2-4193-8b7c-98117ee85c04",
    "dreamer.html": "https://notebook.google.com/notebook/b5db42d3-5a6c-4653-b446-7027824b60bf",
    "sac.html": "https://notebooklm.google.com/notebook/6310aef6-357c-49a0-b917-38147123548d",
    "reward-models.html": "https://notebook.google.com/notebook/5d5be49c-76a8-4eb1-99f5-b38f929eb0a3",
    "rlhf.html": "https://notebook.google.com/notebook/be365f2c-1a11-401a-ae84-c3d735b5f6b7",
    "constitutional-ai.html": "https://notebook.google.com/notebook/f1120e7f-ec89-4f30-bd98-81b0b1d6c953",
    "rlaif.html": "https://notebook.google.com/notebook/9181c6f0-0e69-45da-bfbc-82aea86a4d4f",
    "dpo.html": "https://notebook.google.com/notebook/b6680f4f-9f85-4287-8a34-27860314ac59",
    "double-dqn.html": "https://notebooklm.google.com/notebook/c8ca057a-707a-425a-9ec6-c3f32892a500",
    "dueling-dqn.html": "https://notebooklm.google.com/notebook/2fb9c887-0291-4f40-b5ab-8bd410e857ac",
    "grpo.html": "https://notebooklm.google.com/notebook/a7674841-1963-4091-9a27-17e833497231",
    "ddpg.html": "https://notebooklm.google.com/notebook/764150c4-0ade-44b5-be09-c537d64c848f",
    "ddpg-training.html": "https://notebooklm.google.com/notebook/4ce9946a-c7fd-4509-b0bf-3676b168b9dc",
    "td3.html": "https://notebooklm.google.com/notebook/774fef0f-e7c6-4075-8761-9b3fb6240c94",
    "multi-agent-rl.html": "https://notebook.google.com/notebook/e3897f2c-93d4-4a3f-ad73-14b25b5a5cf9",
    "rl-alignment.html": "https://notebook.google.com/notebook/3dc8468b-d5e1-4d20-bf67-fc6e45f223a4",
    "tokenizers.html": "https://notebook.google.com/notebook/8ea17045-fe45-45a5-8a48-f36676edeaa6",
    "subword-tokenization.html": "https://notebook.google.com/notebook/e267f68f-4e48-4bbc-a839-9ad46edbf0bb",
    "sentencepiece.html": "https://notebooklm.google.com/notebook/baea4420-3c8a-4a0f-85c1-c73eec6ae033",
    "beam-search.html": "https://notebook.google.com/notebook/88c06a71-686f-4bfb-aaea-45933826982e",
    "sampling.html": "https://notebook.google.com/notebook/6e6ad94c-f4e6-4b26-a7c7-152ecfb62dcf",
    "speculative-decoding.html": "https://notebook.google.com/notebook/d33d3a6b-9fc9-4cd4-91d5-b1a68246eeef",
    "muse-glimmer-1-0.html": "https://notebook.google.com/notebook/8050e720-ab48-4c5e-b869-c7b0afcff249",
    "muse-glimmer-1-5.html": "https://notebook.google.com/notebook/a541b1a7-44d8-4416-baab-592e3e27e01c",
    "muse-spark-open.html": "https://notebook.google.com/notebook/1ccb003a-da4a-4065-9c23-d59c00d59d55",
    "gemma-4.html": "https://notebook.google.com/notebook/3504f8e4-e5bb-41ce-b8d7-280d9fa55a27",
    "moe-bias-balancing.html": "https://notebooklm.google.com/notebook/90a72ae9-de0a-44b4-b11a-e35a812d52fe",
    "moe-expert-parallelism.html": "https://notebooklm.google.com/notebook/11b239af-0e87-4e9d-a8a1-c8bd109e88a9",
    "probes.html": "https://notebooklm.google.com/notebook/98d723eb-ad45-42d0-ab84-dd4037122b83",
    "qformer.html": "https://notebooklm.google.com/notebook/2c1d0c18-cdb0-4353-96b9-46c53c965c83",
    "deepseek-r1.html": "https://notebooklm.google.com/notebook/485592fa-02df-4269-860b-d0b84d9b691b",
    "attention-masks.html": "https://notebook.google.com/notebook/926ca40a-09f2-4101-93ed-f7a79b39a7be",
    "transformer-architectures.html": "https://notebook.google.com/notebook/9f2999ae-3ef7-4324-818e-89b8ecb5e0af",
    "transformers.html": "https://notebook.google.com/notebook/aa1fae41-dbde-417d-ad6c-1a132fc5996a",
    "rope.html": "https://notebook.google.com/notebook/a590c1b4-94a7-41cc-8ee6-f22759aa2871",
    "transformer-position-masking.html": "https://notebook.google.com/notebook/8fd7ada7-6dad-4e7f-b9a8-f19f53bad9f0",
    "transformer-block.html": "https://notebook.google.com/notebook/e06b92f1-9559-48e6-9f77-4e41102f782b",
    "cross-attention.html": "https://notebook.google.com/notebook/3b87196c-4ae9-42dc-a2e6-883f60e3858a",
    "transformer-cost.html": "https://notebook.google.com/notebook/89748520-d0fb-48d8-8134-d0647d4dbc43",
    "flash-attention.html": "https://notebook.google.com/notebook/a2d0a2fe-29e4-4a4b-b38e-bbd3ae2e9d91",
    "kv-cache.html": "https://notebook.google.com/notebook/a8cff4ff-edf9-4b79-a85b-5da01180b490",
    "grouped-query-attention.html": "https://notebook.google.com/notebook/0a766248-f56b-4fe5-9e2e-4532d03cafbe",
    "sliding-window-attention.html": "https://notebook.google.com/notebook/fc6d9121-12aa-4063-86e4-82cf1877b1d4",
    "attention-sinks.html": "https://notebook.google.com/notebook/a95aa44f-8942-40bd-a0f3-7779277d1c75",
    "adapter.html": "https://notebook.google.com/notebook/ae19d3fe-01bb-4581-9e6a-7102863334c1",
    "conformer-pytorch.html": "https://notebook.google.com/notebook/db2bbfdc-b9f7-4ac0-9342-879d228cfb17",
    "loop-transformers.html": "https://notebook.google.com/notebook/5ab12113-4d4f-48db-9d07-6b9dc31a292b",
    "cnn.html": "https://notebook.google.com/notebook/1b9ca2b8-e6e8-4317-a655-d285d15d7161",
    "cnn-receptive-fields.html": "https://notebook.google.com/notebook/32e64332-201b-4f88-a9fa-2eb8b2fe4486",
    "cnn-architectures.html": "https://notebook.google.com/notebook/be2318c0-0694-464f-b4f1-754a5f655b25",
    "alexnet.html": "https://notebook.google.com/notebook/b96ee115-14ee-41dd-84b3-df5d3971df07",
    "vgg.html": "https://notebook.google.com/notebook/e46a0c21-57cc-4460-8dc0-c89789648bc7",
    "inception.html": "https://notebook.google.com/notebook/ed375cec-0dc5-497b-9870-d00cd5d26639",
    "resnet.html": "https://notebook.google.com/notebook/c0922936-7a14-41bb-b8aa-b3a644f47b9f",
    "efficient-cnns.html": "https://notebook.google.com/notebook/1ff4ea2a-f249-49d0-a683-d4201349e331",
    "squeeze-excitation.html": "https://notebook.google.com/notebook/ebf65e9e-5305-4251-9f52-2cf1f3ebde5a",
    "efficientnet.html": "https://notebook.google.com/notebook/bfea6025-4834-41d0-a1ec-59344ed10a44",
    "rnn.html": "https://notebook.google.com/notebook/7bc5c2b3-28a4-4f84-bced-fd2bda84c14c",
    "gru.html": "https://notebook.google.com/notebook/a09c7d6f-5bb9-4266-ae35-dff7f5ee8a32",
    "gru-lstm.html": "https://notebook.google.com/notebook/90ba85d8-5d74-4adb-a040-ac2a4ccee32a",
    "lstm.html": "https://notebook.google.com/notebook/612f33d8-ebb9-4a46-b730-e5de27c98449",
    "crossentropy-loss.html": "https://notebook.google.com/notebook/cb78f7ae-59ff-4caf-b05d-18e1414c4226",
    "kl-divergence.html": "https://notebook.google.com/notebook/2d5ac536-5eef-49cf-b183-e2f3e1a9ca38",
    "gradient-descent.html": "https://notebook.google.com/notebook/a15d4f21-eecc-42a3-987b-38644cae0e7c",
    "backpropagation.html": "https://notebook.google.com/notebook/ab25f12b-daf5-4964-b79f-b805e1ede759",
    "ctc-loss.html": "https://notebook.google.com/notebook/d6d679d4-2c77-4c54-bd74-573dde2f4a78",
    "errors.html": "https://notebook.google.com/notebook/d1e00b62-5d3b-48a5-a55c-8eb65e2b7a3d",
    "regularization.html": "https://notebook.google.com/notebook/bb492d03-c875-441a-9fbb-7378199da82c",
    "dropout.html": "https://notebook.google.com/notebook/f76824f8-b02e-4985-994f-de57932f720c",
    "l1-l2-regularization.html": "https://notebook.google.com/notebook/fc34f2ad-f00f-4ca7-8ec1-be2fa46145ab",
    "data-augmentation.html": "https://notebook.google.com/notebook/3086ff7e-687d-4113-abe5-0f2ccdf10516",
    "mixup.html": "https://notebook.google.com/notebook/5609b2cf-6bb4-4d24-93ab-e0a10a0526cb",
    "class-imbalance.html": "https://notebook.google.com/notebook/3bc9bad0-a7a7-4c85-a761-fc4b4fcd202e",
    "optimizers.html": "https://notebook.google.com/notebook/32783cda-8343-4902-982d-763fad53076d",
    "adaptive-optimizers.html": "https://notebook.google.com/notebook/a9c85acb-ef33-48df-9835-4683182290bd",
    "adagrad.html": "https://notebook.google.com/notebook/0f0e277e-87d6-4668-af49-224b81a6b73e",
    "lora.html": "https://notebook.google.com/notebook/3f2260d3-8426-42e9-9538-48ba8d52662b",
    "conformer.html": "https://notebook.google.com/notebook/9ae83fb6-49b8-4966-b051-6f78671d2bde",
    "mixture-of-experts.html": "https://notebooklm.google.com/notebook/78d37319-adce-41e5-a69f-97319231482c",
    "mixture-of-experts-designs.html": "https://notebooklm.google.com/notebook/36164f5a-1c4a-4dec-8c49-89cab8a74a1f",
    "moe-fine-tuning.html": "https://notebooklm.google.com/notebook/471652e2-bb80-44bd-bbb3-388ab35894d9",
    "blip.html": "https://notebooklm.google.com/notebook/35cbf089-27b5-4995-8cc3-2273e3ee8efb",
    "torl.html": "https://notebooklm.google.com/notebook/40792c2c-1de6-4835-be86-b85e1a121f7e",
    "search-rl.html": "https://notebooklm.google.com/notebook/dc4fe885-745e-40da-a856-18d2bd04f122",
    "tool-r1.html": "https://notebooklm.google.com/notebook/5fa8be72-5c7b-447e-8d0f-916a3cb52c68",
    "fewer-calls.html": "https://notebooklm.google.com/notebook/ca9a0492-aeb7-4269-9492-ae21d2e33137",
    "judging-tools.html": "https://notebooklm.google.com/notebook/6948f7f3-cce4-4617-8252-1e742882940a",
    "mcp.html": "https://notebooklm.google.com/notebook/52af737c-0179-42ce-ab3e-448fe9bf3dd1",
    "building-agents.html": "https://notebooklm.google.com/notebook/e12d7d2c-66a3-4d03-8661-788ac79457f9",
    "agents-intro.html": "https://notebooklm.google.com/notebook/4801a76f-d594-45c0-9b27-1164020d1a22",
    "chain-of-thought.html": "https://notebooklm.google.com/notebook/bba20606-666f-4a8f-b619-24ad3348a6df",
    "quantization.html": "https://notebooklm.google.com/notebook/63dadb8e-64ab-4539-a9fa-e33e1ca47459",
    "mrkl.html": "https://notebooklm.google.com/notebook/fce00653-2087-405b-8b08-d94a18a4409b",
    "reasoning-models.html": "https://notebooklm.google.com/notebook/4eb65072-84ea-4f7b-bcbe-4301bbd250df",
    "retool.html": "https://notebooklm.google.com/notebook/473eaeab-032c-464d-9eef-97a7b716c7c1",
    "react.html": "https://notebooklm.google.com/notebook/3765a117-18fe-4c53-96f9-40cf8c8c178f",
    "toolformer.html": "https://notebooklm.google.com/notebook/86269e89-8819-4edb-b811-c2469e7972ed",
    "ssl.html": "https://notebooklm.google.com/notebook/3330357f-4e48-4a37-ad79-6e10385c08b4",
    "simclr.html": "https://notebooklm.google.com/notebook/36b285fd-08ae-48bf-91cf-17bcee2113d7",
    "moco.html": "https://notebooklm.google.com/notebook/1da59616-4e0e-4cfa-be89-e66a241d8de0",
    "non-contrastive-ssl.html": "https://notebooklm.google.com/notebook/551e3c9a-8cb1-4db6-bc5a-471954e3b045",
    "simsiam.html": "https://notebooklm.google.com/notebook/fc6a0e5a-54b6-44c6-a0ba-5af6e068cbc0",
    "clip.html": "https://notebooklm.google.com/notebook/1ac447bf-1feb-4dd3-b4aa-13ca9c9927f2",
    "generative-models.html": "https://notebooklm.google.com/notebook/23ef9fda-938e-45bd-90af-46de993618d7",
    "gans.html": "https://notebooklm.google.com/notebook/14f16b2f-1866-4422-a7d2-d53a9e06201d",
    "gan-training.html": "https://notebooklm.google.com/notebook/ddcbccc4-a90a-4877-936e-ab60c9991d87",
    "diffusion.html": "https://notebooklm.google.com/notebook/6deba0f9-92b4-4a88-b14a-56cd0a6fe153",
    "diffusion-training.html": "https://notebooklm.google.com/notebook/0fe3d9f9-76cc-449f-b21d-1fd1c0ab2f1e",
    "diffusion-sampling.html": "https://notebooklm.google.com/notebook/7b6d79a4-5237-4bbd-8e77-d276c829cc53",
    "diffusion-guidance.html": "https://notebooklm.google.com/notebook/416b5f34-069b-4996-b247-5571dc0e082a",
    "normalization-quantization.html": "https://notebooklm.google.com/notebook/b0a61736-4537-4e9d-9632-efe5890a508e",
    "quantization-ptq-qat.html": "https://notebooklm.google.com/notebook/fd97b311-10d8-4930-8cb6-427b7653d6e7",
    "qat.html": "https://notebooklm.google.com/notebook/d024e372-bc0d-4153-be49-1f4bcdd89c2b",
    "quantization-debugging.html": "https://notebooklm.google.com/notebook/f5b6cb9e-6204-49b0-8101-4b6a3ba085f1",
    "prune.html": "https://notebooklm.google.com/notebook/51480823-fdde-4232-83fc-a6fb3553995a",
    "darts.html": "https://notebook.google.com/notebook/fbb4c749-0be1-4a7e-b1ef-b9844eaf9708",
    "kd.html": "https://notebook.google.com/notebook/7caef845-afea-4e2e-b80f-fd93115fe922",
    "masked-image-modeling.html": "https://notebook.google.com/notebook/9488b35f-454e-4873-b3b1-e1eb8cf1bb8a",
    "dino.html": "https://notebook.google.com/notebook/f7d0b1c0-1ab6-48da-aa05-3ee9d18c96f6",
    "ssl-failure-modes.html": "https://notebook.google.com/notebook/1f0a7bd1-ecd0-4a25-af7d-20e7a933b065",
    "wordpiece.html": "https://notebook.google.com/notebook/9d80fe3d-fcf5-41bf-aa70-4a4b4b08eb3a",
    "unigram-tokenizer.html": "https://notebook.google.com/notebook/2bfe172e-c379-4f2f-8a30-9bb6bfa8f2ce",
    "decoding.html": "https://notebook.google.com/notebook/a3764547-7844-42d7-a9e5-63c969652e3e"
  };
  /* NOTEBOOKLM-END */

  var SELF = document.currentScript;
  var BASE = (SELF && SELF.src) || document.baseURI;

  function pageName(pathname) {
    var p = String(pathname || '');
    try { p = decodeURIComponent(p); } catch (e) { /* keep raw */ }
    if (p.length > 1 && p.charAt(p.length - 1) === '/') p = p.slice(0, -1);
    var seg = p.split('/').pop().toLowerCase();
    if (!seg) return null;
    if (seg.indexOf('.') < 0) seg += '.html';
    if (seg === 'index.html') return null;
    return seg;
  }

  function fmt(s) {
    s = Math.max(0, Math.floor(s || 0));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function mins(s) { return Math.max(1, Math.round((s || 0) / 60)) + ' min'; }

  function load(key) {
    try { var v = JSON.parse(localStorage.getItem(key) || 'null'); return v && typeof v === 'object' ? v : null; }
    catch (e) { return null; }
  }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  function clear(key) { try { localStorage.removeItem(key); } catch (e) { /* ignore */ } }

  var CSS =
    '.pc-row{margin:.5rem 0 .75rem;display:flex;flex-wrap:wrap;align-items:center;gap:.35rem .5rem;color-scheme:light;' +
    'border:1px solid #1f618d;border-radius:8px;padding:.45rem .55rem;background:#f8f9fa}' +
    '.pc-row>span{display:block;min-width:0}' +
    '.pc-row>span .pc-btn{width:100%}' +
    '.pc-btn{display:inline-flex;align-items:center;gap:.35em;min-height:36px;padding:.35rem .6rem;' +
    'font:inherit;font-size:1rem;line-height:1.2;white-space:normal;max-width:100%;text-align:left;cursor:pointer;' +
    'color:#1f618d;background:#fff;border:1px solid #1f618d;border-radius:8px}' +
    '@media (hover:hover){.pc-btn:hover{background:#eef4f9}}' +
    '.pc-btn:focus-visible,.pc-row audio:focus-visible{outline:2px solid #1f618d;outline-offset:2px}' +
    '.pc-btn svg{width:.8em;height:.8em;flex:none}' +
    '.pc-row audio{width:100%;max-width:560px;height:44px}' +
    '.pc-msg{color:#333}' +
    '.pc-nb{color:#1f618d}' +
    '@media (min-width:641px){[data-wt-span="notebooklm"] .pc-nb{white-space:nowrap}}' +
    '[data-wt-span="notebooklm"] .pc-msg{display:block;font-size:.85rem;color:#5a6b7a}' +
    '@media (max-width:640px){.pc-row{flex-direction:column;align-items:stretch}.pc-row>span{width:100%}}' +
    '@media print{.pc-row{display:none}}';

  function svgPlay() {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 10 10');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', 'M1 0.5 L9.5 5 L1 9.5 Z');
    p.setAttribute('style', 'fill:currentColor');
    s.appendChild(p);
    return s;
  }

  function button(text, withIcon) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pc-btn';
    if (withIcon) b.appendChild(svgPlay());
    b.appendChild(document.createTextNode(text));
    return b;
  }

  /* Worst-case labels for span sizing, shared with walkthrough-player.js so
     whichever player creates the row sizes every span the same way. */
  var WORST_PODCAST = 'Resume podcast (27:55 of 28 min)';
  var WORST_WALKTHROUGH = 'Resume walkthrough (71:55 of 72 min)';
  var WORST_NOTEBOOKLM = 'Listen on NotebookLM';

  var measurer = null;

  function measureButton(text) {
    if (!measurer) {
      measurer = document.createElement('div');
      measurer.className = 'pc-btn';
      measurer.style.cssText = 'position:absolute;visibility:hidden;left:-9999px;top:0;pointer-events:none';
      document.body.appendChild(measurer);
    }
    measurer.textContent = '';
    measurer.appendChild(svgPlay());
    measurer.appendChild(document.createTextNode(text));
    return measurer;
  }

  function sizeSpan(span, text, row) {
    var rowWidth = row.clientWidth || document.documentElement.clientWidth || 360;
    var m = measureButton(text);
    m.style.maxWidth = '100%';
    m.style.width = 'auto';
    var natural = m.offsetWidth;
    var capped = Math.min(natural, rowWidth);
    m.style.width = capped + 'px';
    var h = Math.max(44, m.offsetHeight);
    span.style.minWidth = capped + 'px';
    span.style.minHeight = h + 'px';
    m.style.width = 'auto';
  }

  function makeSpan(kind) {
    var s = document.createElement('span');
    s.setAttribute('data-wt-span', kind);
    return s;
  }

  function findSpan(row, kind) {
    return row.querySelector('[data-wt-span="' + kind + '"]');
  }

  function removeRowIfEmpty(row) {
    if (row && !row.querySelector('span') && !row.children.length) {
      if (row.parentNode) row.parentNode.removeChild(row);
    }
  }

  function removeSpanNow(span) {
    if (!span || !span.parentNode) return;
    var row = span.parentNode;
    row.removeChild(span);
    removeRowIfEmpty(row);
  }

  /* A removal that becomes due after setup settles waits until the reader
     scrolls the row fully out of view, with no time cap. Where the row is
     already out of view, it fires at once. The emptiness is re-checked at
     fire time: this player removes the other player's span, and the other
     player may have filled it since setup. */
  function removeSpanDeferred(span) {
    if (!span || !span.parentNode) return;
    var row = span.parentNode;
    var r = row.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) {
      if (!span.hasChildNodes()) removeSpanNow(span);
      return;
    }
    var onScroll = function () {
      var r2 = row.getBoundingClientRect();
      if (r2.bottom < 0 || r2.top > window.innerHeight) {
        window.removeEventListener('scroll', onScroll);
        if (span.parentNode && !span.hasChildNodes()) removeSpanNow(span);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Find the row or create it, with this player's owned spans in order:
     podcast, walkthrough, NotebookLM. This player owns the podcast and
     NotebookLM spans only; it never creates the walkthrough span, which
     the walkthrough player creates when it runs. A row built in the old
     shape, with its button directly inside, has its children moved into
     the podcast span. Spans are sized from worst-case content so the row
     never shifts when a player fills its span. */
  function ensureRow(h1) {
    var row = document.querySelector('.pc-row');
    if (!row) {
      row = document.createElement('div');
      row.className = 'pc-row';
      var a = anchorAfter(h1);
      a.parentNode.insertBefore(row, a.nextSibling);
    }
    var pcSpan = findSpan(row, 'podcast');
    var wtSpan = findSpan(row, 'walkthrough');
    var nbSpan = findSpan(row, 'notebooklm');
    if (!pcSpan) {
      pcSpan = makeSpan('podcast');
      row.insertBefore(pcSpan, row.firstChild);
    }
    /* Old-shape direct children (a podcast button placed directly in the
       row) belong in the podcast span. */
    var olds = Array.prototype.slice.call(row.children).filter(function (c) {
      return !c.hasAttribute || !c.hasAttribute('data-wt-span');
    });
    for (var ci = 0; ci < olds.length; ci++) pcSpan.appendChild(olds[ci]);
    if (!nbSpan) { nbSpan = makeSpan('notebooklm'); row.appendChild(nbSpan); }
    if (!pcSpan.style.minWidth) sizeSpan(pcSpan, WORST_PODCAST, row);
    if (!nbSpan.style.minWidth) sizeSpan(nbSpan, WORST_NOTEBOOKLM, row);
    return { row: row, pcSpan: pcSpan, wtSpan: wtSpan, nbSpan: nbSpan };
  }

  /* Insert right after the H1 and its dek or subtitle, before any series map,
     so the row is on the first phone screen (DECISIONS D2 rev 3). */
  function anchorAfter(h1) {
    var n = h1.nextElementSibling;
    if (n && n.tagName === 'P' && (n.classList.contains('dek') || n.classList.contains('subtitle'))) return n;
    return h1;
  }

  function init() {
    var page = pageName(location.pathname);
    var ep = page && EPISODES[page];
    var nb = page && NOTEBOOKLM[page];
    var foreignRow = document.querySelector('.pc-row');
    if ((!ep || !ep.src) && !nb && !foreignRow) return;
    var h1 = document.querySelector('h1');
    if (!h1) return;
    var title = (h1.textContent || '').replace(/\s+/g, ' ').trim();
    var src = null;
    if (ep && ep.src) { try { src = new URL(ep.src, BASE).href; } catch (e) { return; } }
    var key = 'pc:' + page;
    var ver = ep ? String(ep.src) : '';

    var st = document.createElement('style');
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);

    /* Take over a row the walkthrough player built, or build the row with
       the three owned spans. This player fills only its own spans and
       never clears the whole row. */
    var spans = ensureRow(h1);
    var row = spans.row;
    var pcSpan = spans.pcSpan;
    var wtSpan = spans.wtSpan;
    var nbSpan = spans.nbSpan;

    /* A filled span hugs its real content; the worst-case sizing only
       reserved space while it was empty. Clearing in the same step as
       filling keeps the row from shifting after the content paints. */
    function hug(span) {
      if (span) { span.style.minHeight = ''; span.style.minWidth = ''; }
    }

    var current = null;
    var currentAudio = null;
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && current) current(); });
    window.addEventListener('pagehide', function () { if (current) current(); });
    /* Cross-pause: starting the walkthrough pauses the podcast. The
       walkthrough player dispatches the same event with source
       'walkthrough' and pauses its own audio on 'podcast'. */
    document.addEventListener('audio-started', function (e) {
      if (e && e.detail && e.detail.source === 'walkthrough' && currentAudio && !currentAudio.paused) {
        try { currentAudio.pause(); } catch (err) { /* ignore */ }
      }
    });

    /* Setup removals of this player's own spans run at once during setup:
       no episode means no podcast span, no link means no NotebookLM span. */
    if (!ep || !ep.src) { removeSpanNow(pcSpan); pcSpan = null; }
    if (!nb) { removeSpanNow(nbSpan); nbSpan = null; }
    /* A span the other player never filled is removed when this player
       settles, deferred while the row is in view. */
    if (wtSpan && !wtSpan.hasChildNodes()) removeSpanDeferred(wtSpan);
    if (!row.querySelector('span') && !row.children.length) {
      if (row.parentNode) row.parentNode.removeChild(row);
      return;
    }

    /* Permanent NotebookLM link for this page, if one exists. Ramin's order
       2026-11-11: once the link is at the top of a tutorial page it stays
       there, never removed, replaced or changed. */
    function nbLink() {
      if (!nb) return null;
      var w = document.createElement('span');
      var l = document.createElement('a');
      l.href = nb;
      l.target = '_blank';
      l.rel = 'noopener';
      l.className = 'pc-nb';
      l.textContent = 'Listen on NotebookLM';
      w.appendChild(l);
      /* F-1552: no "Opens in NotebookLM." note under the link. The
         link already says it, so the second line is redundant. The
         link itself stays, per the 2026-11-11 order. */
      return w;
    }

    function rest() {
      if (pcSpan) {
        pcSpan.textContent = '';
        pcSpan.style.flex = '';
        hug(pcSpan);
        if (ep && ep.src) {
          var saved = load(key);
          var t = saved && saved.v === ver && typeof saved.t === 'number' && isFinite(saved.t) ? saved.t : 0;
          var pos = t > 5 && (!ep.secs || t < ep.secs - 5) ? t : 0;
          var label = pos ? 'Resume podcast (' + fmt(pos) + ' of ' + mins(ep.secs) + ')'
                          : 'Listen to the podcast (' + mins(ep.secs) + ')';
          var b = button(label, true);
          b.addEventListener('click', function () { open(pos); });
          pcSpan.appendChild(b);
        }
      }
      if (nbSpan) {
        nbSpan.textContent = '';
        hug(nbSpan);
        var n = nbLink();
        if (n) nbSpan.appendChild(n);
      }
    }

    function fail(pos) {
      current = null;
      currentAudio = null;
      if (pcSpan) {
        pcSpan.textContent = '';
        pcSpan.style.flex = '';
        hug(pcSpan);
        var m = document.createElement('span');
        m.className = 'pc-msg';
        m.setAttribute('role', 'status');
        m.id = 'pc-msg';
        var again = button('Try again', false);
        again.setAttribute('aria-describedby', 'pc-msg');
        again.addEventListener('click', function () {
          var sv = load(key);
          var t = sv && sv.v === ver && typeof sv.t === 'number' && isFinite(sv.t) ? sv.t : 0;
          open(Math.max(pos || 0, t));
        });
        pcSpan.appendChild(m);
        pcSpan.appendChild(again);
        setTimeout(function () { m.textContent = 'The podcast could not load.'; again.focus(); }, 50);
      }
      if (nbSpan) {
        nbSpan.textContent = '';
        hug(nbSpan);
        var n = nbLink();
        if (n) nbSpan.appendChild(n);
      }
    }

    function open(pos) {
      /* The audio takes the full row width, as it did as a direct child of
         the row; the span grows to its own line for the audio state only. */
      if (pcSpan) {
        pcSpan.textContent = '';
        pcSpan.style.flex = '1 1 100%';
        hug(pcSpan);
      }
      var au = document.createElement('audio');
      au.controls = true;
      au.preload = 'none';
      au.setAttribute('aria-label', 'Podcast: ' + title);
      var sp = load('pc:speed');
      var r = sp && sp.r > 0.4 && sp.r < 4 ? sp.r : 1;
      au.defaultPlaybackRate = r;
      au.playbackRate = r;
      var seeked = false;
      function keep() { if (au.currentTime > 0 && !au.ended) save(key, { t: au.currentTime, v: ver }); }
      au.addEventListener('error', function () { fail(pos); });
      au.addEventListener('play', function () {
        document.dispatchEvent(new CustomEvent('audio-started', { detail: { source: 'podcast' } }));
      });
      au.addEventListener('loadedmetadata', function () {
        if (pos && !seeked) { seeked = true; try { au.currentTime = pos; } catch (e) { /* ignore */ } }
        au.playbackRate = r;
      });
      au.addEventListener('ratechange', function () {
        if (au.playbackRate > 0) { r = au.playbackRate; save('pc:speed', { r: r }); }
      });
      var last = 0;
      au.addEventListener('timeupdate', function () {
        var now = Date.now();
        if (now - last > 5000) { last = now; keep(); }
      });
      au.addEventListener('pause', keep);
      au.addEventListener('seeked', keep);
      au.addEventListener('ended', function () { clear(key); currentAudio = null; });
      current = keep;
      currentAudio = au;
      au.src = src;
      if (pcSpan) pcSpan.appendChild(au);
      else row.appendChild(au);
      if (nbSpan) {
        nbSpan.textContent = '';
        hug(nbSpan);
        var n = nbLink();
        if (n) nbSpan.appendChild(n);
      }
      if ('mediaSession' in navigator && window.MediaMetadata) {
        try { navigator.mediaSession.metadata = new MediaMetadata({ title: title, artist: "Ramin's tutorials" }); } catch (e) { /* ignore */ }
      }
      try { au.focus(); } catch (e) { /* ignore */ }
      var p = au.play();
      if (p && p.catch) p.catch(function () { /* controls stay for a second tap */ });
    }

    rest();
  }

  function safeInit() { try { init(); } catch (e) { /* nothing renders */ } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safeInit);
  else safeInit();
})();
