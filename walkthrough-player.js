/* walkthrough-player.js: "Walk through with audio" read-along companion.
   Plan: notebooklm-walkthrough-player-plan.md (sections 1, 2, 3 and 5).
   Loaded by tutorial-nav.js beside the PODCAST-HOOK. The WALKTHROUGHS
   block is written by ingest.py walkthrough mode; do not edit it by hand.
   Vanilla script, no dependencies. With no walkthrough for a page, the
   walkthrough span is removed and nothing renders. */
(function () {
  'use strict';
  if (window.__wtPlayer) return;
  window.__wtPlayer = true;

  /* WALKTHROUGHS-BEGIN */
  var WALKTHROUGHS = {
    "actor-critic.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/actor-critic-walkthrough.mp3?v=6b4baaac", "sidecar": "podcasts/actor-critic-walkthrough-sidecar.json?v=6b4baaac", "script": "podcasts/actor-critic-walkthrough-script.json?v=6b4baaac", "version": "6b4baaac", "fingerprint": "2f98141be7e40ffb6e51f7ecb86441d8c5bea69f654e200654dbde5773924c09", "contentFingerprint": "a3720737fa45ddceebc5b029001264c600983fe21be1c61ba023f7e257f61605", "formatVersion": 1, "totalSecs": 2641},
    "alexnet.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/alexnet-walkthrough.mp3?v=2215c17c", "sidecar": "podcasts/alexnet-walkthrough-sidecar.json?v=2215c17c", "script": "podcasts/alexnet-walkthrough-script.json?v=2215c17c", "version": "2215c17c", "fingerprint": "ea8ec16f4b6b128f35121e055c0ddc522c1e4aace17b1cd87a6e80dcdf6da164", "contentFingerprint": "0ab645a18c61fa51ab0c184270a55188d215b7e617060ab72256ba3c00391de3", "formatVersion": 1, "totalSecs": 1070 },
    "alphazero.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/alphazero-walkthrough.mp3?v=c1beac92", "sidecar": "podcasts/alphazero-walkthrough-sidecar.json?v=c1beac92", "script": "podcasts/alphazero-walkthrough-script.json?v=c1beac92", "version": "c1beac92", "fingerprint": "2ef3faf84ec9669cc817337a5909a916a59f8ff5d1feb5afea550123f72482d7", "contentFingerprint": "0de595a636ca2e65fdb6f658c32d2b90c46020367c36cbcab5ad6fbdad698701", "formatVersion": 1, "totalSecs": 2350},
    "batch-normalization.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/batch-normalization-walkthrough.mp3?v=48ca8816", "sidecar": "podcasts/batch-normalization-walkthrough-sidecar.json?v=48ca8816", "script": "podcasts/batch-normalization-walkthrough-script.json?v=48ca8816", "version": "48ca8816", "fingerprint": "1640bc12043a0374726333056ce9370a2858be8fa116264ed317d23066e3a51c", "contentFingerprint": "cf19ba704265429614c0552ae71479057826abc59e8a93c89f776cfcaf41ff4f", "formatVersion": 1, "totalSecs": 1587 },
    "beam-search.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/beam-search-walkthrough.mp3?v=40d830a2", "sidecar": "podcasts/beam-search-walkthrough-sidecar.json?v=40d830a2", "script": "podcasts/beam-search-walkthrough-script.json?v=40d830a2", "version": "40d830a2", "fingerprint": "0d674a63651f5c6bd113e4416c92cc10b052d9eb656f6546395bdc2078ad0c2a", "contentFingerprint": "bd4c0cc0be3b80404d5159ea5093de3e28b92a5015a180e8edf06fe00d95bc10", "formatVersion": 1, "totalSecs": 2257 },
    "cnn-architectures.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/cnn-architectures-walkthrough.mp3?v=00e00ff6", "sidecar": "podcasts/cnn-architectures-walkthrough-sidecar.json?v=00e00ff6", "script": "podcasts/cnn-architectures-walkthrough-script.json?v=00e00ff6", "version": "00e00ff6", "fingerprint": "e231e25bd3105f9b4ae839cbb9f6ff55246fb3585e74e17e74e1a101d30aeca8", "contentFingerprint": "dd415f3361702b522f1954bde50108c5c36dd55f9aec8f972faa1a02cc78b2ba", "formatVersion": 1, "totalSecs": 456 },
    "cnn-receptive-fields.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/cnn-receptive-fields-walkthrough.mp3?v=12e2c3db", "sidecar": "podcasts/cnn-receptive-fields-walkthrough-sidecar.json?v=12e2c3db", "script": "podcasts/cnn-receptive-fields-walkthrough-script.json?v=12e2c3db", "version": "12e2c3db", "fingerprint": "a8d0bc333a11b356252a5271dac67a14a55ff4da2c049a705511402d9067f36d", "contentFingerprint": "77e1ee3b5a2fc7b85a1a921c598f4ca309154dfc1656b1038165eedd634e741f", "formatVersion": 1, "totalSecs": 1611 },
    "cnn.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/cnn-walkthrough.mp3?v=403dcdbe", "sidecar": "podcasts/cnn-walkthrough-sidecar.json?v=403dcdbe", "script": "podcasts/cnn-walkthrough-script.json?v=403dcdbe", "version": "403dcdbe", "fingerprint": "e98374e446d77a8d813e2bf0836e5dd6b8c4dcca8edcd684a459ea3a0950023e", "contentFingerprint": "62d8509b6d9c36fcb9ce3d22f79d214a89e7e36e5fa593adeacbf84dce75b0b2", "formatVersion": 1, "totalSecs": 1664 },
    "constitutional-ai.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/constitutional-ai-walkthrough.mp3?v=528727ec", "sidecar": "podcasts/constitutional-ai-walkthrough-sidecar.json?v=528727ec", "script": "podcasts/constitutional-ai-walkthrough-script.json?v=528727ec", "version": "528727ec", "fingerprint": "55642ad3f7e5c6f6d6afc0141feb09b0bb2e7d743f7e86b7aa0d94e2d35c71ac", "contentFingerprint": "4c4bd6f3a7979469a53b6313d3f2249c10c1a5c3be6dc4e4adad926d48c46ff8", "formatVersion": 1, "totalSecs": 1513},
    "ddpg-training.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/ddpg-training-walkthrough.mp3?v=ea861c31", "sidecar": "podcasts/ddpg-training-walkthrough-sidecar.json?v=ea861c31", "script": "podcasts/ddpg-training-walkthrough-script.json?v=ea861c31", "version": "ea861c31", "fingerprint": "39c5ccafedb7a0baf2dd3e1fad9fbb7738de3d3c66c0830cd76f0e3248666db0", "contentFingerprint": "06a1464cc3543bca45e17682eb3e062c6bcc7686c65a8d7c015cd67a4053bff6", "formatVersion": 1, "totalSecs": 2380},
    "ddpg.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/ddpg-walkthrough.mp3?v=2b049ce2", "sidecar": "podcasts/ddpg-walkthrough-sidecar.json?v=2b049ce2", "script": "podcasts/ddpg-walkthrough-script.json?v=2b049ce2", "version": "2b049ce2", "fingerprint": "2ad62649503f856f4b146c292ef6ee2b36d3c883df212384c56b78466c8e7f65", "contentFingerprint": "63997d12f84d023281351b3dc8ce710fc3ffb3ccff9792645d9146a5ea5a2469", "formatVersion": 1, "totalSecs": 2950},
    "decoding.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/decoding-walkthrough.mp3?v=2538b5e1", "sidecar": "podcasts/decoding-walkthrough-sidecar.json?v=2538b5e1", "script": "podcasts/decoding-walkthrough-script.json?v=2538b5e1", "version": "2538b5e1", "fingerprint": "37665f8e9ff36ffbe5e00a4c81f809480d0f57a22920e6428e758a6d28ee1e99", "contentFingerprint": "2a58974fe5420d499f31f3fede2c9447cb019bcdf4115cab48d2549d0b27f206", "formatVersion": 1, "totalSecs": 2151},
    "double-dqn.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/double-dqn-walkthrough.mp3?v=b1118114", "sidecar": "podcasts/double-dqn-walkthrough-sidecar.json?v=b1118114", "script": "podcasts/double-dqn-walkthrough-script.json?v=b1118114", "version": "b1118114", "fingerprint": "bd6d0d138a7e552660338d061ed818f5ad6380cb541dfdc4d944253eb86a066c", "contentFingerprint": "c4abffc306fb9440b70121d65d8f5f9f3740601f0740a2a03cdf829ab6c3bbba", "formatVersion": 1, "totalSecs": 2331},
    "dpo.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/dpo-walkthrough.mp3?v=719471ab", "sidecar": "podcasts/dpo-walkthrough-sidecar.json?v=719471ab", "script": "podcasts/dpo-walkthrough-script.json?v=719471ab", "version": "719471ab", "fingerprint": "10ff4b93b7a4303d6e7bb1f10643eb402f84d6f430e63dad31882c96ee09072f", "contentFingerprint": "75d03d71dd462568194aef89daaf5fa9d48848a5a54c0d34ba890443396ea579", "formatVersion": 1, "totalSecs": 2285},
    "dqn.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/dqn-walkthrough.mp3?v=897a6d48", "sidecar": "podcasts/dqn-walkthrough-sidecar.json?v=897a6d48", "script": "podcasts/dqn-walkthrough-script.json?v=897a6d48", "version": "897a6d48", "fingerprint": "7d656b0375cc579ac70523fc3cd915c30e46270b08310c91cdcc30216fc4623a", "contentFingerprint": "98765db5437a3db6038ffe48567a9ca894732ebf7335097a724ab005405ed349", "formatVersion": 1, "totalSecs": 2767},
    "dreamer.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/dreamer-walkthrough.mp3?v=28c93b58", "sidecar": "podcasts/dreamer-walkthrough-sidecar.json?v=28c93b58", "script": "podcasts/dreamer-walkthrough-script.json?v=28c93b58", "version": "28c93b58", "fingerprint": "ea724e2deec100aa2541d9d1f79f02f3972db1e7db074cf9983a242f2cd50cfc", "contentFingerprint": "681cbe3f7f2fd335b62dd8a96d4e4df43f24f7d1dbc5d4073ac4e37faa976a38", "formatVersion": 1, "totalSecs": 3184},
    "dueling-dqn.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/dueling-dqn-walkthrough.mp3?v=cce33544", "sidecar": "podcasts/dueling-dqn-walkthrough-sidecar.json?v=cce33544", "script": "podcasts/dueling-dqn-walkthrough-script.json?v=cce33544", "version": "cce33544", "fingerprint": "c2e4aa9536f3b51e47fb752d8de4f1f0ebe66f89dd5a529fef5930d8a2ee822e", "contentFingerprint": "f790aa8e09f26dbd6ec0baab9184841455f019f6aae07e58657a083721bc3558", "formatVersion": 1, "totalSecs": 2208},
    "dyna.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/dyna-walkthrough.mp3?v=1284c0e2", "sidecar": "podcasts/dyna-walkthrough-sidecar.json?v=1284c0e2", "script": "podcasts/dyna-walkthrough-script.json?v=1284c0e2", "version": "1284c0e2", "fingerprint": "0957d317258c13b282dcdf8d79380fc509e911e525aaeea7cd78b8d2d0eaf400", "contentFingerprint": "b89a35eac4956fd65c4917b1fd9157fd1a892a408fa73a16316c83d8081606b5", "formatVersion": 1, "totalSecs": 2348},
    "gradient-clipping.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/gradient-clipping-walkthrough.mp3?v=07f3d39f", "sidecar": "podcasts/gradient-clipping-walkthrough-sidecar.json?v=07f3d39f", "script": "podcasts/gradient-clipping-walkthrough-script.json?v=07f3d39f", "version": "07f3d39f", "fingerprint": "83be3742d15ca2202e9abc725f679625ce5937c385f79894f68e1502ad062549", "contentFingerprint": "3fd8bfef8f39ee37af34d25a44513a4004e8a80d79fd1dce1874431c3432b57f", "formatVersion": 1, "totalSecs": 1233 },
    "group-normalization.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/group-normalization-walkthrough.mp3?v=84514926", "sidecar": "podcasts/group-normalization-walkthrough-sidecar.json?v=84514926", "script": "podcasts/group-normalization-walkthrough-script.json?v=84514926", "version": "84514926", "fingerprint": "819c5ac86e062c7072b3199f9098a17a6ec11d316d5588e69ac24b1e063ebe37", "contentFingerprint": "255da78a0c8352a76b30e6356a2e248cfd941cccb6846cd7b0aed20398fa6b0b", "formatVersion": 1, "totalSecs": 1388 },
    "grpo.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/grpo-walkthrough.mp3?v=a0205964", "sidecar": "podcasts/grpo-walkthrough-sidecar.json?v=a0205964", "script": "podcasts/grpo-walkthrough-script.json?v=a0205964", "version": "a0205964", "fingerprint": "0d5cb54c1a4665440cdc5b5486ef3914ba433b5d321ea6c026a7e17c6aab9b93", "contentFingerprint": "8bdbdc20a12e7e645b1cef836a096051e63f433144738cd94a035314ec00f5be", "formatVersion": 1, "totalSecs": 3371},
    "layer-normalization.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/layer-normalization-walkthrough.mp3?v=eb023cf7", "sidecar": "podcasts/layer-normalization-walkthrough-sidecar.json?v=eb023cf7", "script": "podcasts/layer-normalization-walkthrough-script.json?v=eb023cf7", "version": "eb023cf7", "fingerprint": "bb3f0b57c56e74d7298ce9c52875ccfa9a5aed2b3a3ec8096a783c3815c48239", "contentFingerprint": "203163b0a25a77246439846a997f74a9731f62b43b2868d26707aa189ce01528", "formatVersion": 1, "totalSecs": 1225 },
    "lr-schedules.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/lr-schedules-walkthrough.mp3?v=6d0e0879", "sidecar": "podcasts/lr-schedules-walkthrough-sidecar.json?v=6d0e0879", "script": "podcasts/lr-schedules-walkthrough-script.json?v=6d0e0879", "version": "6d0e0879", "fingerprint": "9b4cba87b58a8a5cc22e7fc1faa8945507f35abd77ae2cfbdd1dc3f0567aca18", "contentFingerprint": "4b71dd987c46aa9a90e1f13ae9da4f279cea5bc140ca2a144f7e80dc737d4974", "formatVersion": 1, "totalSecs": 1670 },
    "mixture-of-experts-designs.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/mixture-of-experts-designs-walkthrough.mp3?v=20261226c", "sidecar": "podcasts/mixture-of-experts-designs-walkthrough-sidecar.json?v=20261226c", "script": "podcasts/mixture-of-experts-designs-walkthrough-script.json?v=20261226c", "version": "20261226c", "fingerprint": "75654b12faf5dd92247d99704f7283bc18d3596d8d6574798cfec04a4ba1b7b3", "contentFingerprint": "2b5c46fda19528712816b3f1d1bb5195d8b54078951166c9701153733bc9a749", "formatVersion": 1, "totalSecs": 1322},
    "moe-bias-balancing.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/moe-bias-balancing-walkthrough.mp3?v=95aa551b", "sidecar": "podcasts/moe-bias-balancing-walkthrough-sidecar.json?v=95aa551b", "script": "podcasts/moe-bias-balancing-walkthrough-script.json?v=95aa551b", "version": "95aa551b", "fingerprint": "7459ae939a2ed716a4295e2671f07bfa9a31b2553a0072a851b81822bde719b3", "contentFingerprint": "3cbe57705cbe4ececef9acfb07c89d158764c566ec8d248434626b31d1321fcc", "formatVersion": 1, "totalSecs": 1420 },
    "moe-fine-tuning.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/moe-fine-tuning-walkthrough.mp3?v=c6eed7cb", "sidecar": "podcasts/moe-fine-tuning-walkthrough-sidecar.json?v=c6eed7cb", "script": "podcasts/moe-fine-tuning-walkthrough-script.json?v=c6eed7cb", "version": "c6eed7cb", "fingerprint": "c415a0876ad7a6117fde9c32cd631705a387e4b0df322cc8d4b812ec7f47d2e7", "contentFingerprint": "ff2a4517ffae4afdac416996e9d004d4e4a425a9c2390edb873742dfbe4ffc3f", "formatVersion": 1, "totalSecs": 1429 },
    "multi-agent-rl.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/multi-agent-rl-walkthrough.mp3?v=578865e9", "sidecar": "podcasts/multi-agent-rl-walkthrough-sidecar.json?v=578865e9", "script": "podcasts/multi-agent-rl-walkthrough-script.json?v=578865e9", "version": "578865e9", "fingerprint": "b180c7f076a396a4568b491965567278318bf1513286cbf1cb69b6001c27ac33", "contentFingerprint": "1e7e772c4485bd8a851eb497f3acc96b1f081a43018c169885548fb22b379685", "formatVersion": 1, "totalSecs": 4244},
    "normalization.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/normalization-walkthrough.mp3?v=3c821d65", "sidecar": "podcasts/normalization-walkthrough-sidecar.json?v=3c821d65", "script": "podcasts/normalization-walkthrough-script.json?v=3c821d65", "version": "3c821d65", "fingerprint": "bebc22e0487de6b2a451f1c7c7917431dbdf8036372840afa490eaf1907594d8", "contentFingerprint": "34fae7195213f4ee9268a6122ec38fc8e289bc3c8ee3049f3449bb060b21759e", "formatVersion": 1, "totalSecs": 1290 },
    "ppo.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/ppo-walkthrough.mp3?v=c5659609", "sidecar": "podcasts/ppo-walkthrough-sidecar.json?v=c5659609", "script": "podcasts/ppo-walkthrough-script.json?v=c5659609", "version": "c5659609", "fingerprint": "1528e02d21fbe4db3a81d9ea37cca163d597c08bdeebbe7f36268b089c6292dc", "contentFingerprint": "3d8678a74e8814472fae0c940bd750d67e05b6c22d3649c5273c9a3115755865", "formatVersion": 1, "totalSecs": 3180},
    "q-learning.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/q-learning-walkthrough.mp3?v=4ce800ac", "sidecar": "podcasts/q-learning-walkthrough-sidecar.json?v=4ce800ac", "script": "podcasts/q-learning-walkthrough-script.json?v=4ce800ac", "version": "4ce800ac", "fingerprint": "30e06a8716719350ac94fb9679766b1ba4f5a721e3cadffaaaae67e664272454", "contentFingerprint": "24b1cdaf6217c553cfff9f7f9cdc1fb500eadd07ff04dc70f7910a920b2fbdaf", "formatVersion": 1, "totalSecs": 3168},
    "reinforce.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/reinforce-walkthrough.mp3?v=4dfead9c", "sidecar": "podcasts/reinforce-walkthrough-sidecar.json?v=4dfead9c", "script": "podcasts/reinforce-walkthrough-script.json?v=4dfead9c", "version": "4dfead9c", "fingerprint": "52f2fb21de342899a8330d979fb7487d1e656f226e0ed934f16a9c2c127534dd", "contentFingerprint": "f2d484f4e28eb162c71deed968e526a67c5fcaf9c540bc9af00978d20aeb609e", "formatVersion": 1, "totalSecs": 3619},
    "reward-models.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/reward-models-walkthrough.mp3?v=578e4c3a", "sidecar": "podcasts/reward-models-walkthrough-sidecar.json?v=578e4c3a", "script": "podcasts/reward-models-walkthrough-script.json?v=578e4c3a", "version": "578e4c3a", "fingerprint": "48e5852f4f013cca77bfb3dadfe10197e44d467b014ce0dd06294157732c6851", "contentFingerprint": "2f69d05a6884fbed843b1265a79ec67e53d2a5f0ec0503071995d44867fd1a77", "formatVersion": 1, "totalSecs": 1773},
    "rl-alignment.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/rl-alignment-walkthrough.mp3?v=3aee3f12", "sidecar": "podcasts/rl-alignment-walkthrough-sidecar.json?v=3aee3f12", "script": "podcasts/rl-alignment-walkthrough-script.json?v=3aee3f12", "version": "3aee3f12", "fingerprint": "10b85b05862f100b38210ce3d2713007810c815905f081ddc482f272e6709ec9", "contentFingerprint": "e53be93fe4346f0a29450685483592a40ea2d4747dd7355ac44998130e18c4ff", "formatVersion": 1, "totalSecs": 2064},
    "rl-continuous-actions.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/rl-continuous-actions-walkthrough.mp3?v=14d97171", "sidecar": "podcasts/rl-continuous-actions-walkthrough-sidecar.json?v=14d97171", "script": "podcasts/rl-continuous-actions-walkthrough-script.json?v=14d97171", "version": "14d97171", "fingerprint": "6250dd1866ef8776f87b1de913296861c9993d2ed5c49a1057f960372098480f", "contentFingerprint": "13a6af42cdbcaa5af146ef764e4530b450febd0bb876e73f79c162efe6bb54a6", "formatVersion": 1, "totalSecs": 2239},
    "rl-methods.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/rl-methods-walkthrough.mp3?v=2ada1384", "sidecar": "podcasts/rl-methods-walkthrough-sidecar.json?v=2ada1384", "script": "podcasts/rl-methods-walkthrough-script.json?v=2ada1384", "version": "2ada1384", "fingerprint": "965097592d5c0b95a4a91e39808fbd4502078040bf8a8464320dab294c8556f2", "contentFingerprint": "04ec9116c79549c1a77679612c31647f7e9743b7b7eb699dad969464d7859e36", "formatVersion": 1, "totalSecs": 2746},
    "rl-model-based.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/rl-model-based-walkthrough.mp3?v=45615b21", "sidecar": "podcasts/rl-model-based-walkthrough-sidecar.json?v=45615b21", "script": "podcasts/rl-model-based-walkthrough-script.json?v=45615b21", "version": "45615b21", "fingerprint": "d00972225edb3419ce422e3d6470eb294e7d698469842e403a67c8e17ccac99e", "contentFingerprint": "01d66eceea0556b77a167ca2515786cec9ce1d16a74a41f85cbb6bb228813f0e", "formatVersion": 1, "totalSecs": 1565},
    "rl-policy-gradients.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/rl-policy-gradients-walkthrough.mp3?v=d1573d9e", "sidecar": "podcasts/rl-policy-gradients-walkthrough-sidecar.json?v=d1573d9e", "script": "podcasts/rl-policy-gradients-walkthrough-script.json?v=d1573d9e", "version": "d1573d9e", "fingerprint": "70918811c453475a6d8990be2b4cf7e849bcf0e9bfcc6e54bc8482cea7e91daf", "contentFingerprint": "d73c2231605c33c473ef391fd18de1ea951c6d22322159900c219459a13bad37", "formatVersion": 1, "totalSecs": 3795},
    "rl.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/rl-walkthrough.mp3?v=89a814d9", "sidecar": "podcasts/rl-walkthrough-sidecar.json?v=89a814d9", "script": "podcasts/rl-walkthrough-script.json?v=89a814d9", "version": "89a814d9", "fingerprint": "6d00c5dcfa4380bd9f9937193e8cefb5109ce6f8864aeb5f4f45c49b2a772606", "contentFingerprint": "eeb5e247b4b4302fa86c7ef994c413feaf844d8daf5c5e72f1f8115c240b198f", "formatVersion": 1, "totalSecs": 3984},
    "rlaif.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/rlaif-walkthrough.mp3?v=bd5d5e4a", "sidecar": "podcasts/rlaif-walkthrough-sidecar.json?v=bd5d5e4a", "script": "podcasts/rlaif-walkthrough-script.json?v=bd5d5e4a", "version": "bd5d5e4a", "fingerprint": "ef62c8a44082e9932b3b290759669ab93e310f5a988ac9cdf5dc863495c17dbd", "contentFingerprint": "d4d6db3d5f59707b7ec54009760bd3eb1105907294e15fa45edfe6a61d87aa34", "formatVersion": 1, "totalSecs": 1864},
    "rlhf.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/rlhf-walkthrough.mp3?v=4242c8f8", "sidecar": "podcasts/rlhf-walkthrough-sidecar.json?v=4242c8f8", "script": "podcasts/rlhf-walkthrough-script.json?v=4242c8f8", "version": "4242c8f8", "fingerprint": "42960ecb06ab865c6bc29f9088881a1fd2e61bf56b4823784268e5e0e98dedea", "contentFingerprint": "d9acdae2d7e9950b5633410201b16a9f1f99d8f99a503ce4a753d0c0ae0e1284", "formatVersion": 1, "totalSecs": 2501},
    "sac.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/sac-walkthrough.mp3?v=8e7b480c", "sidecar": "podcasts/sac-walkthrough-sidecar.json?v=8e7b480c", "script": "podcasts/sac-walkthrough-script.json?v=8e7b480c", "version": "8e7b480c", "fingerprint": "de4c33392d3caf22e1fc168ab64e3f76f5971fef0e80718a1981c5e03f78d2e5", "contentFingerprint": "5be3cbadee4a5264f3e1ea69674272253a5af550663fdea48f0265b7612702cb", "formatVersion": 1, "totalSecs": 4181},
    "sam.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/sam-walkthrough.mp3?v=419044f1", "sidecar": "podcasts/sam-walkthrough-sidecar.json?v=419044f1", "script": "podcasts/sam-walkthrough-script.json?v=419044f1", "version": "419044f1", "fingerprint": "33a35e5c763137bf9640e84bdba4e688c5e78c59fa95e0f048cc8d69927df351", "contentFingerprint": "6be93665e8d14b019814b476975209ec9bd881993b02a04b29391878bcffe64f", "formatVersion": 1, "totalSecs": 1184 },
    "sarsa.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/sarsa-walkthrough.mp3?v=c081e220", "sidecar": "podcasts/sarsa-walkthrough-sidecar.json?v=c081e220", "script": "podcasts/sarsa-walkthrough-script.json?v=c081e220", "version": "c081e220", "fingerprint": "c58fa5c51c2a4bdfcdfccad5f20173f3d07f30b98b8b81fe574e9682a2b9ba6c", "contentFingerprint": "82b51dfcc2df05283b9e1b75b67b1f5a29819fe66ad253dba15a6161a2b22492", "formatVersion": 1, "totalSecs": 2349},
    "scaling-laws.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/scaling-laws-walkthrough.mp3?v=23c77074", "sidecar": "podcasts/scaling-laws-walkthrough-sidecar.json?v=23c77074", "script": "podcasts/scaling-laws-walkthrough-script.json?v=23c77074", "version": "23c77074", "fingerprint": "73df420f55810cd0aaf2c51a33a589c5b02c25d63071afead6b0a1b5b073bacd", "contentFingerprint": "07e781348f3e1512e7241729d4de808916a118c2c7d751229fff7c3dec199d2f", "formatVersion": 1, "totalSecs": 1453 },
    "td3.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/td3-walkthrough.mp3?v=86d1761b", "sidecar": "podcasts/td3-walkthrough-sidecar.json?v=86d1761b", "script": "podcasts/td3-walkthrough-script.json?v=86d1761b", "version": "86d1761b", "fingerprint": "ac6155450955deb7d690a259d32169161216ca572c6677d35a80c40987e8c77e", "contentFingerprint": "74bed2142196ad09d8b117d77b33bd204144bd5e407c206bcc41a8c1b4e5894d", "formatVersion": 1, "totalSecs": 3186},
    "muzero.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/muzero-walkthrough.mp3?v=7d4c47da", "sidecar": "podcasts/muzero-walkthrough-sidecar.json?v=7d4c47da", "script": "podcasts/muzero-walkthrough-script.json?v=7d4c47da", "version": "7d4c47da", "fingerprint": "e2906164dc60a2ec9a76fc09b38442f19d4548918f1d6811ce665c9cb47da48a", "contentFingerprint": "96c1f3d1645338422e755d50d825440e856edd944b36521db98d396f78272866", "formatVersion": 1, "totalSecs": 3041},
    "generative-models.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/generative-models-walkthrough.mp3?v=5d63a106", "sidecar": "podcasts/generative-models-walkthrough-sidecar.json?v=5d63a106", "script": "podcasts/generative-models-walkthrough-script.json?v=5d63a106", "version": "5d63a106", "fingerprint": "41e8c0b99dbabd37c9e17f4070f8bd34e730146010d651b192c1407b2aebd299", "contentFingerprint": "0f43013d354feb341e06f08e8982062ff17af8d9933e0576a3c7d97bc813ff8f", "formatVersion": 1, "totalSecs": 961},
    "torl.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/torl-walkthrough.mp3?v=bc19fa23", "sidecar": "podcasts/torl-walkthrough-sidecar.json?v=bc19fa23", "script": "podcasts/torl-walkthrough-script.json?v=bc19fa23", "version": "bc19fa23", "fingerprint": "dbba8b8bbab52fac72a005f7dc638594f63c30e81621f725c0484d580280c911", "contentFingerprint": "bb13d09cb79c3f6cb35fc7b6bd20dc3540a6b16ac0963418f797f5639618d563", "formatVersion": 1, "totalSecs": 1799},
    "search-rl.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/search-rl-walkthrough.mp3?v=a0b10dba", "sidecar": "podcasts/search-rl-walkthrough-sidecar.json?v=a0b10dba", "script": "podcasts/search-rl-walkthrough-script.json?v=a0b10dba", "version": "a0b10dba", "fingerprint": "810b9714b9262485e97c03e51b26755922bd56c64ba58380cf747931e4997010", "contentFingerprint": "259c6aba7a01628facf628d67aa42b045c784e612e8e0ee7a8fc52b85db9e548", "formatVersion": 1, "totalSecs": 2013},
    "tool-r1.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/tool-r1-walkthrough.mp3?v=da9e8802", "sidecar": "podcasts/tool-r1-walkthrough-sidecar.json?v=da9e8802", "script": "podcasts/tool-r1-walkthrough-script.json?v=da9e8802", "version": "da9e8802", "fingerprint": "339cb6763fc0cf62de97b166fe7188a1849ccdc72bfeee620eb113d45bd02e90", "contentFingerprint": "cb7e82c4af89424f116c40c1c25db9a18896cc6c871935fa69e39c8cf99d4445", "formatVersion": 1, "totalSecs": 1823},
    "building-agents.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/building-agents-walkthrough.mp3?v=dee6c767", "sidecar": "podcasts/building-agents-walkthrough-sidecar.json?v=dee6c767", "script": "podcasts/building-agents-walkthrough-script.json?v=dee6c767", "version": "dee6c767", "fingerprint": "ef7f7b1445be2038c170c3367cf0bdb91ce7224969d3c0a5e62d322d5c694ec8", "contentFingerprint": "2628a8eaa5c6571885ce3ff699a39c360ee813d39d0a78fb9640a71d7c066eb6", "formatVersion": 1, "totalSecs": 1884},
    "mcp.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/mcp-walkthrough.mp3?v=9bcbdc09", "sidecar": "podcasts/mcp-walkthrough-sidecar.json?v=9bcbdc09", "script": "podcasts/mcp-walkthrough-script.json?v=9bcbdc09", "version": "9bcbdc09", "fingerprint": "d7821e21c70a81db4b9d0679d402d5894a5c322391b268b6293861c780747a67", "contentFingerprint": "f2dcecad9356a6138a2a7094b7cf1f1d8e3a8da0f977fe63d50e4622f3755318", "formatVersion": 1, "totalSecs": 1437},
    "fewer-calls.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/fewer-calls-walkthrough.mp3?v=e66620db", "sidecar": "podcasts/fewer-calls-walkthrough-sidecar.json?v=e66620db", "script": "podcasts/fewer-calls-walkthrough-script.json?v=e66620db", "version": "e66620db", "fingerprint": "26f01efecc6b2dd6b06bcd8846a3eefc184827c6ac533950dc8f14fb23a8510a", "contentFingerprint": "6f069e19882ec826fafb85c5ecb62bf7e18b3c83f7929f15ca0f1a4b14481f43", "formatVersion": 1, "totalSecs": 2270},
    "judging-tools.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/judging-tools-walkthrough.mp3?v=6882fd5e", "sidecar": "podcasts/judging-tools-walkthrough-sidecar.json?v=6882fd5e", "script": "podcasts/judging-tools-walkthrough-script.json?v=6882fd5e", "version": "6882fd5e", "fingerprint": "77f4af9497724842974d07c084034afcfd65f0b68612893170ce0893cfda408b", "contentFingerprint": "81255239a6f7f044f389066ad7b331da1285916e0c96b3eb473ca755a2c57a39", "formatVersion": 1, "totalSecs": 1914},
    "agents-intro.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/agents-intro-walkthrough.mp3?v=5122cc71", "sidecar": "podcasts/agents-intro-walkthrough-sidecar.json?v=5122cc71", "script": "podcasts/agents-intro-walkthrough-script.json?v=5122cc71", "version": "5122cc71", "fingerprint": "c962b8e9010e47731734889cf26b36c0706de67ac06f59afee5ec0d861bf1594", "contentFingerprint": "668f2547d6d8fbce826b207cb3c6e061250ee7fbba91d4bbc13566c79d5d5f05", "formatVersion": 1, "totalSecs": 1339},
    "mrkl.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/mrkl-walkthrough.mp3?v=9e91e28f", "sidecar": "podcasts/mrkl-walkthrough-sidecar.json?v=9e91e28f", "script": "podcasts/mrkl-walkthrough-script.json?v=9e91e28f", "version": "9e91e28f", "fingerprint": "40ee5fab5a70d8a32559a1da06970b11e6ec1917d71b47adb05fd45eedebc7f0", "contentFingerprint": "f5b551ae3ee1ceb5a29e97424cac3185bbc323b15246864411ab03d404a56e10", "formatVersion": 1, "totalSecs": 1421},
    "chain-of-thought.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/chain-of-thought-walkthrough.mp3?v=73a68aef", "sidecar": "podcasts/chain-of-thought-walkthrough-sidecar.json?v=73a68aef", "script": "podcasts/chain-of-thought-walkthrough-script.json?v=73a68aef", "version": "73a68aef", "fingerprint": "c77b258ad8e88e0bff53bb134c99949ec1d3b86ce70f870e2ba70b2309a4a9c3", "contentFingerprint": "3093d21c935ed1382a50260985bad57e84dd3d4300f3185b4d6c40c1d333d921", "formatVersion": 1, "totalSecs": 1223},
    "reasoning-models.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/reasoning-models-walkthrough.mp3?v=3c8dd83f", "sidecar": "podcasts/reasoning-models-walkthrough-sidecar.json?v=3c8dd83f", "script": "podcasts/reasoning-models-walkthrough-script.json?v=3c8dd83f", "version": "3c8dd83f", "fingerprint": "f20caa431725be3b7eee962f4ec785f7ede890b6ebe17b55cf0b8a5e9d6b516b", "contentFingerprint": "9ce9521dd6d3cea1b13d456370b06cbfa87094d85be003443ae6bc523052eb79", "formatVersion": 1, "totalSecs": 1579},
    "retool.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/retool-walkthrough.mp3?v=da1053ef", "sidecar": "podcasts/retool-walkthrough-sidecar.json?v=da1053ef", "script": "podcasts/retool-walkthrough-script.json?v=da1053ef", "version": "da1053ef", "fingerprint": "bba677fa5a4c262bfcb8b2d2d1bf0586176f66b02b5c7e0064d4896cb2cad8b2", "contentFingerprint": "eb4962bddba5d3bcf8cad9bdd970242b923154093d91ee1809b47317e4c559ef", "formatVersion": 1, "totalSecs": 1842},
    "react.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/react-walkthrough.mp3?v=3cf29a8a", "sidecar": "podcasts/react-walkthrough-sidecar.json?v=3cf29a8a", "script": "podcasts/react-walkthrough-script.json?v=3cf29a8a", "version": "3cf29a8a", "fingerprint": "1b214db8934d2366e8771d2d424c21eba79e41a85efae968c5fcd9a0cac15f6c", "contentFingerprint": "f78fd516e6c4174ad04f2c6d226e5228138547804bd424edf479605dd767d69b", "formatVersion": 1, "totalSecs": 1865},
    "toolformer.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/toolformer-walkthrough.mp3?v=5caabdfd", "sidecar": "podcasts/toolformer-walkthrough-sidecar.json?v=5caabdfd", "script": "podcasts/toolformer-walkthrough-script.json?v=5caabdfd", "version": "5caabdfd", "fingerprint": "71ea6dcafc07e302c1dff745cd3b71c2a188892eecd3dfa74ea21b94bcf17b9d", "contentFingerprint": "6807fe0c3a9f2fb1099d3dbf206a6b9ad68fab7f55bb7dfbf91bb0fd70bb9987", "formatVersion": 1, "totalSecs": 1997},
    "vgg.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/vgg-walkthrough.mp3?v=86ed2c67", "sidecar": "podcasts/vgg-walkthrough-sidecar.json?v=86ed2c67", "script": "podcasts/vgg-walkthrough-script.json?v=86ed2c67", "version": "86ed2c67", "fingerprint": "55140836c6ebe87e3d6f30dd0817a3169614dedd11b222f2ce2b9b425c9ad334", "contentFingerprint": "d9d1da3397e12166c63f6e50c372fac7e534dafb48a4bc609b4134187b3db3b1", "formatVersion": 1, "totalSecs": 910 },
    "inception.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/inception-walkthrough.mp3?v=5ca9a1a1", "sidecar": "podcasts/inception-walkthrough-sidecar.json?v=5ca9a1a1", "script": "podcasts/inception-walkthrough-script.json?v=5ca9a1a1", "version": "5ca9a1a1", "fingerprint": "ee41c2737e5997501b9c5e2898551eb10fd94a98eaae6911550a06b4bc62d1df", "contentFingerprint": "535aa33ebf9c16f4d163c054b023846a50b94939cf8494177de1fcbaf55ff46b", "formatVersion": 1, "totalSecs": 953 },
    "efficient-cnns.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/efficient-cnns-walkthrough.mp3?v=13279433", "sidecar": "podcasts/efficient-cnns-walkthrough-sidecar.json?v=13279433", "script": "podcasts/efficient-cnns-walkthrough-script.json?v=13279433", "version": "13279433", "fingerprint": "40cf22f0e6052d578ac2e90ef0e23cc910b00db378d9aba92da208c62c4d202b", "contentFingerprint": "7a0b9bdcfc643635f5d0f189536647b74b4566d13bc93533bc5fad5a68f82569", "formatVersion": 1, "totalSecs": 1032 },
    "squeeze-excitation.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/squeeze-excitation-walkthrough.mp3?v=b02f02e0", "sidecar": "podcasts/squeeze-excitation-walkthrough-sidecar.json?v=b02f02e0", "script": "podcasts/squeeze-excitation-walkthrough-script.json?v=b02f02e0", "version": "b02f02e0", "fingerprint": "624774963075b73398bf489eeeefe4309ff2d98644329bff223d8ecc09918252", "contentFingerprint": "699ee1f3e78ac59f7210482deb7c9a75487a82b6ff91776adce110845abf5bd3", "formatVersion": 1, "totalSecs": 717 },
    "efficientnet.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/efficientnet-walkthrough.mp3?v=d9b00cb3", "sidecar": "podcasts/efficientnet-walkthrough-sidecar.json?v=d9b00cb3", "script": "podcasts/efficientnet-walkthrough-script.json?v=d9b00cb3", "version": "d9b00cb3", "fingerprint": "45aa3dd032ac55da53e6d4cc084c7cb1128ecc968f60d528e21fd625109bb2df", "contentFingerprint": "bf3bf4706641d35e478332b480187cd521dfa71fb2b5931d0374416c1064db5c", "formatVersion": 1, "totalSecs": 812 },
    "rnn.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/rnn-walkthrough.mp3?v=c38ebca1", "sidecar": "podcasts/rnn-walkthrough-sidecar.json?v=c38ebca1", "script": "podcasts/rnn-walkthrough-script.json?v=c38ebca1", "version": "c38ebca1", "fingerprint": "b1c283c296f3bf48e3a76165aafdec8cea5da34e55c28489fbd33baaa5c56d0e", "contentFingerprint": "481c4c11100b7e81a17e3fbda498ab8923284222df61fdb6302bb6b9d3e551a0", "formatVersion": 1, "totalSecs": 1266 },
    "gru-lstm.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/gru-lstm-walkthrough.mp3?v=86d4b132", "sidecar": "podcasts/gru-lstm-walkthrough-sidecar.json?v=86d4b132", "script": "podcasts/gru-lstm-walkthrough-script.json?v=86d4b132", "version": "86d4b132", "fingerprint": "53dac5b5c0247a5043ffc0f153f8f5eb4fd652551458726f662cca626cdd1843", "contentFingerprint": "2f004773e4753b81ac819d4a7f43e06768c844f9db59366ba589e9410ce31c57", "formatVersion": 1, "totalSecs": 675 },
    "resnet.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/resnet-walkthrough.mp3?v=61beaecb", "sidecar": "podcasts/resnet-walkthrough-sidecar.json?v=61beaecb", "script": "podcasts/resnet-walkthrough-script.json?v=61beaecb", "version": "61beaecb", "fingerprint": "5acd8504364e850adb4cd361ec0017093e185e823f819d70697ec2954e55d2f3", "contentFingerprint": "c8342c0c3b21d3a3cd91e14c2085cdd136085b2f1b39fc4aa34d588f47bf802f", "formatVersion": 1, "totalSecs": 1276 },
    "gru.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/gru-walkthrough.mp3?v=d751f052", "sidecar": "podcasts/gru-walkthrough-sidecar.json?v=d751f052", "script": "podcasts/gru-walkthrough-script.json?v=d751f052", "version": "d751f052", "fingerprint": "6b8e73c279effd2187ae68359fc6f30d1acc1a5df5088ba7e6ba0ab7c05a5c3b", "contentFingerprint": "1c78eec4fcef10a188e78541aab6376dc174bf0734c8f4accf9ab7a34e4cd179", "formatVersion": 1, "totalSecs": 1097 },
    "lstm.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/lstm-walkthrough.mp3?v=644cabb2", "sidecar": "podcasts/lstm-walkthrough-sidecar.json?v=644cabb2", "script": "podcasts/lstm-walkthrough-script.json?v=644cabb2", "version": "644cabb2", "fingerprint": "1962a2770823b20d039e9e37f222ef427ef42f5c15535209360a161829c8e8c1", "contentFingerprint": "bc7e51dd146633eae7dc7c9c2abce3b51232c45c2cc84d99de9cac8a99fa1622", "formatVersion": 1, "totalSecs": 1279 },
    "crossentropy-loss.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/crossentropy-loss-walkthrough.mp3?v=1b3faab2", "sidecar": "podcasts/crossentropy-loss-walkthrough-sidecar.json?v=1b3faab2", "script": "podcasts/crossentropy-loss-walkthrough-script.json?v=1b3faab2", "version": "1b3faab2", "fingerprint": "33b1d6e437ed34f5482738e3fbde6fd8eab6f704a30f16296da4defa9a3a92fa", "contentFingerprint": "52a4b086ee2afd3a1e890c54ca63bc3616767daea1dd21af69410b8c2735e58e", "formatVersion": 1, "totalSecs": 1418 },
    "kl-divergence.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/kl-divergence-walkthrough.mp3?v=aa18432b", "sidecar": "podcasts/kl-divergence-walkthrough-sidecar.json?v=aa18432b", "script": "podcasts/kl-divergence-walkthrough-script.json?v=aa18432b", "version": "aa18432b", "fingerprint": "be7100a4b872d88ca26fae3b326a653bb391baad9140a827680da481f76e4597", "contentFingerprint": "dbefb1f0a8c5263cde2c5ad0b6a2c68df60971d07ea448095ae136c6492d3654", "formatVersion": 1, "totalSecs": 1327 },
    "gradient-descent.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/gradient-descent-walkthrough.mp3?v=8c7e8aa8", "sidecar": "podcasts/gradient-descent-walkthrough-sidecar.json?v=8c7e8aa8", "script": "podcasts/gradient-descent-walkthrough-script.json?v=8c7e8aa8", "version": "8c7e8aa8", "fingerprint": "4bce0e041f65f2d21b06b2b98233cae3c811c5368352c776639bad2d0a1508de", "contentFingerprint": "db7e78cde5d3dbc7d57ac81d19031e13a513c0c4d151ce550192e420ea03b2c3", "formatVersion": 1, "totalSecs": 726 },
    "backpropagation.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/backpropagation-walkthrough.mp3?v=ae9bcd94", "sidecar": "podcasts/backpropagation-walkthrough-sidecar.json?v=ae9bcd94", "script": "podcasts/backpropagation-walkthrough-script.json?v=ae9bcd94", "version": "ae9bcd94", "fingerprint": "6681a25c5382ccc1ed04cd694e99dbccbb57f431a9be926b991950e83ba121f6", "contentFingerprint": "cb70ff2a46902a297deb029ba699efe7a7b3e0786ad670f29ab2cc527fa570fc", "formatVersion": 1, "totalSecs": 1442 },
    "ctc-loss.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/ctc-loss-walkthrough.mp3?v=4d791b98", "sidecar": "podcasts/ctc-loss-walkthrough-sidecar.json?v=4d791b98", "script": "podcasts/ctc-loss-walkthrough-script.json?v=4d791b98", "version": "4d791b98", "fingerprint": "0ad9d93d427ebeebbef08532abbbd0f547db70a1de47f16b8cfa89a1ce2772d9", "contentFingerprint": "11043752352225a1b785007b9ada653930f9200c5d5b008023c72fe952bf2946", "formatVersion": 1, "totalSecs": 2362 },
    "errors.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/errors-walkthrough.mp3?v=c8bb81e0", "sidecar": "podcasts/errors-walkthrough-sidecar.json?v=c8bb81e0", "script": "podcasts/errors-walkthrough-script.json?v=c8bb81e0", "version": "c8bb81e0", "fingerprint": "c8a941ae4cd9ab7cb21ee31984e6468530cecdf397fbba8e7fc7b03222f83fb4", "contentFingerprint": "519691b9df2239b7f6506677d382d586d077f3df0874a005b323206a0fab0e32", "formatVersion": 1, "totalSecs": 1310 },
    "regularization.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/regularization-walkthrough.mp3?v=822ac5ca", "sidecar": "podcasts/regularization-walkthrough-sidecar.json?v=822ac5ca", "script": "podcasts/regularization-walkthrough-script.json?v=822ac5ca", "version": "822ac5ca", "fingerprint": "11e0f0a3ba12cebaf0b67ebd0a940651219fd0a7410ae5b091d35e86c16bb68e", "contentFingerprint": "5c1e3dc8a8c82325e9e5a788117ec35d016ffe0e7c1fa115d8738aa212cd351a", "formatVersion": 1, "totalSecs": 1212 },
    "dropout.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/dropout-walkthrough.mp3?v=701b64cd", "sidecar": "podcasts/dropout-walkthrough-sidecar.json?v=701b64cd", "script": "podcasts/dropout-walkthrough-script.json?v=701b64cd", "version": "701b64cd", "fingerprint": "4db5c6f8093f0c73f97fa02a48438dd91163d77c8934091cdc4b7eb3c6093e09", "contentFingerprint": "79b8bd7ea7a1ed1ea38f3e0332bbd8a1281be42d04fab615a68e5f1329ca55b9", "formatVersion": 1, "totalSecs": 1129 },
    "l1-l2-regularization.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/l1-l2-regularization-walkthrough.mp3?v=6ae27bdc", "sidecar": "podcasts/l1-l2-regularization-walkthrough-sidecar.json?v=6ae27bdc", "script": "podcasts/l1-l2-regularization-walkthrough-script.json?v=6ae27bdc", "version": "6ae27bdc", "fingerprint": "f10d8bd7814cb0f5f701eddcb1c2ca895d0db5bcea35867026a0b34ed32f8048", "contentFingerprint": "946028f544eb8cae8e6d5751a86e5b0bd2f92be9e54360a04ca9af93f4219fca", "formatVersion": 1, "totalSecs": 1181 },
    "data-augmentation.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/data-augmentation-walkthrough.mp3?v=af1349e0", "sidecar": "podcasts/data-augmentation-walkthrough-sidecar.json?v=af1349e0", "script": "podcasts/data-augmentation-walkthrough-script.json?v=af1349e0", "version": "af1349e0", "fingerprint": "ef847b09ff43dcd1320a27c4452cb1b663cab33a21cfdbd6900e66fa830a7d63", "contentFingerprint": "9dfdfadef5e358bbb8dc0a85f05634daa7302a536872a7eff690ca477cf01470", "formatVersion": 1, "totalSecs": 1829 },
    "mixup.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/mixup-walkthrough.mp3?v=3d6c88c5", "sidecar": "podcasts/mixup-walkthrough-sidecar.json?v=3d6c88c5", "script": "podcasts/mixup-walkthrough-script.json?v=3d6c88c5", "version": "3d6c88c5", "fingerprint": "52e3e13aaf4241d08ea8c787e5356f33796bfc5b66c6376db2b67cd88fca2b00", "contentFingerprint": "898135dc99632de164aef68176b683edcaa1cf547e4a4f83abc3811a9bb053ac", "formatVersion": 1, "totalSecs": 910 },
    "class-imbalance.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/class-imbalance-walkthrough.mp3?v=20bbb0bf", "sidecar": "podcasts/class-imbalance-walkthrough-sidecar.json?v=20bbb0bf", "script": "podcasts/class-imbalance-walkthrough-script.json?v=20bbb0bf", "version": "20bbb0bf", "fingerprint": "2dd21553e3fec4a62914cb950c3e46e63d1e6288e65cbdfde0e3d98d55b2c3f0", "contentFingerprint": "eef3962fc4e61a308109508218a2d6c009637a829a52e2f6edf8a511adcb90d0", "formatVersion": 1, "totalSecs": 1348 },
    "optimizers.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/optimizers-walkthrough.mp3?v=4a00b9f2", "sidecar": "podcasts/optimizers-walkthrough-sidecar.json?v=4a00b9f2", "script": "podcasts/optimizers-walkthrough-script.json?v=4a00b9f2", "version": "4a00b9f2", "fingerprint": "4282e151f0ff2f523377ae3268d6a1b41623ad0d6477a96efde42d184aeb231e", "contentFingerprint": "097e43234832a5dbc8dd400453a90be04da85d70a31fe6d9cb8de77e00a9c23c", "formatVersion": 1, "totalSecs": 1280 },
    "adaptive-optimizers.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/adaptive-optimizers-walkthrough.mp3?v=add8471e", "sidecar": "podcasts/adaptive-optimizers-walkthrough-sidecar.json?v=add8471e", "script": "podcasts/adaptive-optimizers-walkthrough-script.json?v=add8471e", "version": "add8471e", "fingerprint": "f20709235007ea36904aef64fb128b66768efd37230740d351dc557c3fe2c25c", "contentFingerprint": "25ed49d9a85d7dfbd3cf7008b4021ce35aa5f072c6bc7f1c5c87c503438d493f", "formatVersion": 1, "totalSecs": 766 },
    "adagrad.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/adagrad-walkthrough.mp3?v=c610b39e", "sidecar": "podcasts/adagrad-walkthrough-sidecar.json?v=c610b39e", "script": "podcasts/adagrad-walkthrough-script.json?v=c610b39e", "version": "c610b39e", "fingerprint": "2bc2d62dd148a369d2fbdc7fb75fb944096e9459b738f560e856f4e16bd417e0", "contentFingerprint": "f366a2d7f2f65f0621146ac885fa700556b8fea8dae026bdc8340bad13996dc2", "formatVersion": 1, "totalSecs": 1041 },
    "rmsprop.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/rmsprop-walkthrough.mp3?v=2a29df85", "sidecar": "podcasts/rmsprop-walkthrough-sidecar.json?v=2a29df85", "script": "podcasts/rmsprop-walkthrough-script.json?v=2a29df85", "version": "2a29df85", "fingerprint": "8b77184363065bc280959e55e8c6b23f85675bae38053f132b18c6df92f9fa2c", "contentFingerprint": "945b6639ea16457e2df5f1541b92db15fab15253f94798ca87e058ff044b55f1", "formatVersion": 1, "totalSecs": 1173 },
    "adam.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/adam-walkthrough.mp3?v=e9a6e032", "sidecar": "podcasts/adam-walkthrough-sidecar.json?v=e9a6e032", "script": "podcasts/adam-walkthrough-script.json?v=e9a6e032", "version": "e9a6e032", "fingerprint": "a73baad28e488b178d48282e9e4506372b80e91b52ca494d3e71244ddee613f2", "contentFingerprint": "17994ba01f2d160b553cc84e2d171e588356f557b6d7c64f58f191920a8392d9", "formatVersion": 1, "totalSecs": 1632 },
    "optimizers-in-practice.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/optimizers-in-practice-walkthrough.mp3?v=481b3d6e", "sidecar": "podcasts/optimizers-in-practice-walkthrough-sidecar.json?v=481b3d6e", "script": "podcasts/optimizers-in-practice-walkthrough-script.json?v=481b3d6e", "version": "481b3d6e", "fingerprint": "0de09bc404d68234e58415e4642ad758cd3980fbabc09cb72041818de0ba3cdc", "contentFingerprint": "25a920bf37f0facc64914e18fb28fc2b59e2815cbe9f6c8a7fb5484d75824b9e", "formatVersion": 1, "totalSecs": 1187 },
    "adamw.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/adamw-walkthrough.mp3?v=29ff2510", "sidecar": "podcasts/adamw-walkthrough-sidecar.json?v=29ff2510", "script": "podcasts/adamw-walkthrough-script.json?v=29ff2510", "version": "29ff2510", "fingerprint": "5cb943d8fd5c862a1bb146506fcd8b8a34047f4d5e7ec8eb2621d5ca7a06193f", "contentFingerprint": "eb2a37a87eb9f8f3ba4bc6ecd8242396fd21977bf0815eac19b6333ceb779bd0", "formatVersion": 1, "totalSecs": 1484 },
    "loop-transformers.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/loop-transformers-walkthrough.mp3?v=46cc9b30", "sidecar": "podcasts/loop-transformers-walkthrough-sidecar.json?v=46cc9b30", "script": "podcasts/loop-transformers-walkthrough-script.json?v=46cc9b30", "version": "46cc9b30", "fingerprint": "c81c58e149f413bfefff3ece51d47444d0f59f8ce6257bf676518c51440cea45", "contentFingerprint": "c2f0e4f8c276a0ffc2ff1e735fa28ad84be0705e3dbd349947237e1b3c33f18e", "formatVersion": 1, "totalSecs": 1326},
    "wordpiece.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/wordpiece-walkthrough.mp3?v=82c9c1f2", "sidecar": "podcasts/wordpiece-walkthrough-sidecar.json?v=82c9c1f2", "script": "podcasts/wordpiece-walkthrough-script.json?v=82c9c1f2", "version": "82c9c1f2", "fingerprint": "925d613cebf7e555a6f6e208d168f2e96e49e191094177598ebf330b721e45fd", "contentFingerprint": "3767ff5c8b49c4f22bfcf9855d1bf135c9ec74d1c6fbe0d83b7f19cbc38343b8", "formatVersion": 1, "totalSecs": 1703},
    "quantization-debugging.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/quantization-debugging-walkthrough.mp3?v=8af1e477", "sidecar": "podcasts/quantization-debugging-walkthrough-sidecar.json?v=8af1e477", "script": "podcasts/quantization-debugging-walkthrough-script.json?v=8af1e477", "version": "8af1e477", "fingerprint": "a0ad9354e4f65c37eee13516bfb9fcd185e18297ebbbe4439e454cf20043f2ce", "contentFingerprint": "39bef97f4eaf198095eec6358f255a4af48abf823ac3ed7d372b9310f9cbd190", "formatVersion": 1, "totalSecs": 2292},
    "conformer-pytorch.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/conformer-pytorch-walkthrough.mp3?v=0f4aea6b", "sidecar": "podcasts/conformer-pytorch-walkthrough-sidecar.json?v=0f4aea6b", "script": "podcasts/conformer-pytorch-walkthrough-script.json?v=0f4aea6b", "version": "0f4aea6b", "fingerprint": "2bfa3c3333579e069e4830195bad8c4dabf48750f1ffcbdf3dec9221595e004e", "contentFingerprint": "24895aa1f8165ec2ba45976980e9cc68b848d30123fb1f69d1bacadc030c99ce", "formatVersion": 1, "totalSecs": 1099},
    "cross-attention.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/cross-attention-walkthrough.mp3?v=92873a53", "sidecar": "podcasts/cross-attention-walkthrough-sidecar.json?v=92873a53", "script": "podcasts/cross-attention-walkthrough-script.json?v=92873a53", "version": "92873a53", "fingerprint": "1b2367b93b2599441adfabdcb0a38431d69bc249a50bfe61a4daee89a99fe38b", "contentFingerprint": "ca72f577235f2c49cbd10edc1566684ab51ec4a9e2571bc1a7dd61d73c950d63", "formatVersion": 1, "totalSecs": 921 },
    "kv-cache.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/kv-cache-walkthrough.mp3?v=20261224e", "sidecar": "podcasts/kv-cache-walkthrough-sidecar.json?v=20261224e", "script": "podcasts/kv-cache-walkthrough-script.json?v=20261224e", "version": "20261224e", "fingerprint": "5ec9ca7c97e5cda28f176fa6ea90f86a11c7763b642a1920f663601064065ab2", "contentFingerprint": "f447ff9dac74b372a69d4eb583606b97212b7ee262c5b9bb425c3ba7f49915fa", "formatVersion": 1, "totalSecs": 1006 },
    "sliding-window-attention.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/sliding-window-attention-walkthrough.mp3?v=20261224d", "sidecar": "podcasts/sliding-window-attention-walkthrough-sidecar.json?v=20261224d", "script": "podcasts/sliding-window-attention-walkthrough-script.json?v=20261224d", "version": "20261224d", "fingerprint": "7572be6dda939451a08df63583d861c9c5ebec18911d9d031a2b9865bc2ca0fa", "contentFingerprint": "250543a2b01fd9f96a8bbce8eacfec9bce65233bd8bd5c8e529f879aead1233e", "formatVersion": 1, "totalSecs": 875 },
    "adapter.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/adapter-walkthrough.mp3?v=20261224f", "sidecar": "podcasts/adapter-walkthrough-sidecar.json?v=20261224f", "script": "podcasts/adapter-walkthrough-script.json?v=20261224f", "version": "20261224f", "fingerprint": "ec1eb8102987f44844ffaa2c23dbc2ef480507d33860596549645d0cf5a1990e", "contentFingerprint": "c24aa0ea7781e8a79a4074909af1be2c916e34c32341ef935b9834673583f2b7", "formatVersion": 1, "totalSecs": 1187 },
    "transformer-position-masking.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/transformer-position-masking-walkthrough.mp3?v=20261224g", "sidecar": "podcasts/transformer-position-masking-walkthrough-sidecar.json?v=20261224g", "script": "podcasts/transformer-position-masking-walkthrough-script.json?v=20261224g", "version": "20261224g", "fingerprint": "8d0668b21bb6d6a9448f5269255dd7f68f8a9713e6e59e72572f39b3a2852cfa", "contentFingerprint": "c037a3f45be9658324b23b95ef811236e1f0f941d9b4fa9f8e3f80f48b4bb2f6", "formatVersion": 1, "totalSecs": 778 },
    "conformer.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/conformer-walkthrough.mp3?v=20261224i", "sidecar": "podcasts/conformer-walkthrough-sidecar.json?v=20261224i", "script": "podcasts/conformer-walkthrough-script.json?v=20261224i", "version": "20261224i", "fingerprint": "710033f4e2856b51fde863f2299383be9539fcfdb45dc10a13971028375ab6b1", "contentFingerprint": "d717aecffac8361f9f61a14a414fb4635e58588365e0b60635d2d3aa4ce43844", "formatVersion": 1, "totalSecs": 888 },
    "flash-attention.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/flash-attention-walkthrough.mp3?v=2639122c", "sidecar": "podcasts/flash-attention-walkthrough-sidecar.json?v=2639122c", "script": "podcasts/flash-attention-walkthrough-script.json?v=2639122c", "version": "2639122c", "fingerprint": "8623bacb86bdce8b4bbeb0474d7560b097c6f912d9755114ba0737c754d36952", "contentFingerprint": "bb3278c6539b4005e2f2686a27e922468db59c2a56cc1a2e01507a93947071aa", "formatVersion": 1, "totalSecs": 828 },
    "transformers.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/transformers-walkthrough.mp3?v=20261224j", "sidecar": "podcasts/transformers-walkthrough-sidecar.json?v=20261224j", "script": "podcasts/transformers-walkthrough-script.json?v=20261224j", "version": "20261224j", "fingerprint": "eda4468cb66c9c443f7f3b82de6115a3459e39bfccb3db98e66306d250bbd24c", "contentFingerprint": "218b7b12c664b69fccf32490cef5984884eb814ab7e194c5e4bc7413e1e6b6e8", "formatVersion": 1, "totalSecs": 894 },
    "transformer-block.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/transformer-block-walkthrough.mp3?v=20261224k", "sidecar": "podcasts/transformer-block-walkthrough-sidecar.json?v=20261224k", "script": "podcasts/transformer-block-walkthrough-script.json?v=20261224k", "version": "20261224k", "fingerprint": "20d65a64f3b798350c6228ca7cd96ae065a7da9093e529385615ab6c1d521ab0", "contentFingerprint": "e41a36f201fcdcbce547ae9563049941d0c36d58336a315da56ab3bb1d147c9e", "formatVersion": 1, "totalSecs": 790 },
    "attention-sinks.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/attention-sinks-walkthrough.mp3?v=20261224o", "sidecar": "podcasts/attention-sinks-walkthrough-sidecar.json?v=20261224o", "script": "podcasts/attention-sinks-walkthrough-script.json?v=20261224o", "version": "20261224o", "fingerprint": "36e6948b83c8d8354f355bb672002df1c07f8fc22b746d6d24068f46b9eef2c1", "contentFingerprint": "9ce43204fb7d7c211e707eb1e702a4f47a05888ea382db2f6e5b4234130d176a", "formatVersion": 1, "totalSecs": 1075 },
    "grouped-query-attention.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/grouped-query-attention-walkthrough.mp3?v=20261224p", "sidecar": "podcasts/grouped-query-attention-walkthrough-sidecar.json?v=20261224p", "script": "podcasts/grouped-query-attention-walkthrough-script.json?v=20261224p", "version": "20261224p", "fingerprint": "81081cba73d292d177c568e9c2ee5b3ccf64b5fcbdb8922c5422f82b8ed1563b", "contentFingerprint": "8040cc27239577d3849386065556c3dec0f04d8f79ae37f6d3917c1242379152", "formatVersion": 1, "totalSecs": 1033 },
    "transformer-architectures.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/transformer-architectures-walkthrough.mp3?v=18dfe64f", "sidecar": "podcasts/transformer-architectures-walkthrough-sidecar.json?v=18dfe64f", "script": "podcasts/transformer-architectures-walkthrough-script.json?v=18dfe64f", "version": "18dfe64f", "fingerprint": "46a65e63455f2be1729187ea36193354a55bbf35a0b02d49f4640f3e0e6c148f", "contentFingerprint": "75e9ddcd084faedfb4582fb049d52911b0a3ab1c788d920109c17765ab7d7923", "formatVersion": 1, "totalSecs": 1451 },
    "rope.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/rope-walkthrough.mp3?v=27fe083d", "sidecar": "podcasts/rope-walkthrough-sidecar.json?v=27fe083d", "script": "podcasts/rope-walkthrough-script.json?v=27fe083d", "version": "27fe083d", "fingerprint": "d7e2b6f265cf1141955b08b207647db48a9b924897ecdfd83ef01852e5fcd925", "contentFingerprint": "c0c7e16a4524cd750465a1a29ae57406356de44305f024542457651850143380", "formatVersion": 1, "totalSecs": 1349 },
    "transformer-cost.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/transformer-cost-walkthrough.mp3?v=c8a4e326", "sidecar": "podcasts/transformer-cost-walkthrough-sidecar.json?v=c8a4e326", "script": "podcasts/transformer-cost-walkthrough-script.json?v=c8a4e326", "version": "c8a4e326", "fingerprint": "35651e8ddd9d53480535500eb3f864b646870e18b5077e7f56f5aea30fcad7d5", "contentFingerprint": "ca9054935bbd02808225e124d56f1b3fab0010cad46a1b53701a735cff59c992", "formatVersion": 1, "totalSecs": 767 },
    "attention-masks.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/attention-masks-walkthrough.mp3?v=81ce33f4", "sidecar": "podcasts/attention-masks-walkthrough-sidecar.json?v=81ce33f4", "script": "podcasts/attention-masks-walkthrough-script.json?v=81ce33f4", "version": "81ce33f4", "fingerprint": "94e7a7e2fef4ccf666dd902d4352a53b477c7876ce6610d1cb10405e761519f5", "contentFingerprint": "cd354607ac7efb38e6697860575d42496d7506958b71793ba0024220368cea56", "formatVersion": 1, "totalSecs": 1144 },
    "tokenizers.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/tokenizers-walkthrough.mp3?v=f219970c", "sidecar": "podcasts/tokenizers-walkthrough-sidecar.json?v=f219970c", "script": "podcasts/tokenizers-walkthrough-script.json?v=f219970c", "version": "f219970c", "fingerprint": "0bfb46e23d896d38df5c9f986137dcdfb15f153f2e9c01de809c5930ea6c7d9f", "contentFingerprint": "c54eceddf7915a96212af11d40d159633040997332334f00100eec129fa4ef44", "formatVersion": 1, "totalSecs": 1745 },
    "subword-tokenization.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/subword-tokenization-walkthrough.mp3?v=1a03d4d6", "sidecar": "podcasts/subword-tokenization-walkthrough-sidecar.json?v=1a03d4d6", "script": "podcasts/subword-tokenization-walkthrough-script.json?v=1a03d4d6", "version": "1a03d4d6", "fingerprint": "c9b9436a621cce6dee6b2896e69dc22f0121866349a45408422125344d7d0b29", "contentFingerprint": "a6b15d662b03b26984d19acca4a54674d3a346909f1298480924829f6081cc83", "formatVersion": 1, "totalSecs": 1948 },
    "sentencepiece.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/sentencepiece-walkthrough.mp3?v=566895b2", "sidecar": "podcasts/sentencepiece-walkthrough-sidecar.json?v=566895b2", "script": "podcasts/sentencepiece-walkthrough-script.json?v=566895b2", "version": "566895b2", "fingerprint": "258e06688a528e8fa1c3beb3636c2e9db496165e2b2d6667b0fdfe2d36d430f7", "contentFingerprint": "540263f6a5f54d479f00c814b5a0d4426988e8f6029336d26f38abd31f6bdee4", "formatVersion": 1, "totalSecs": 2023 },
    "unigram-tokenizer.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/unigram-tokenizer-walkthrough.mp3?v=ba4cb109", "sidecar": "podcasts/unigram-tokenizer-walkthrough-sidecar.json?v=ba4cb109", "script": "podcasts/unigram-tokenizer-walkthrough-script.json?v=ba4cb109", "version": "ba4cb109", "fingerprint": "8a673fdb701341382cbdb11b8df15287aa51d20177337ae0b889712a2f3ba0e9", "contentFingerprint": "d2c9bd9957e22ab16edee6464c74ec173d7445e658abe75cc2ba5c6be0d2fb54", "formatVersion": 1, "totalSecs": 3201 },
    "sampling.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/sampling-walkthrough.mp3?v=36c11d67", "sidecar": "podcasts/sampling-walkthrough-sidecar.json?v=36c11d67", "script": "podcasts/sampling-walkthrough-script.json?v=36c11d67", "version": "36c11d67", "fingerprint": "f65ed1010bdc3e8af7dd1703310c0abc4a8d96f9c5eea99c63fa4f100368889d", "contentFingerprint": "0ed7ad73004bb5f279502caff92e5b1efa9c3a3c948eb3af855f5c2c86d7bb7a", "formatVersion": 1, "totalSecs": 2992 },
    "speculative-decoding.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/speculative-decoding-walkthrough.mp3?v=866c7f52", "sidecar": "podcasts/speculative-decoding-walkthrough-sidecar.json?v=866c7f52", "script": "podcasts/speculative-decoding-walkthrough-script.json?v=866c7f52", "version": "866c7f52", "fingerprint": "2aba775f1eb2e6d11cf03609c021cfe00caffada2c9586dc026534e6c801ed25", "contentFingerprint": "202ca20c0234c927fc0aebec121ea7eebe0a2bc44839b1688c05dc403196a725", "formatVersion": 1, "totalSecs": 520 },
    "blip.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/blip-walkthrough.mp3?v=b192a966", "sidecar": "podcasts/blip-walkthrough-sidecar.json?v=b192a966", "script": "podcasts/blip-walkthrough-script.json?v=b192a966", "version": "b192a966", "fingerprint": "d696cc32d6a63a6494c04a484995fdcb955b654f1c1fbe2965e9dac70edb8eac", "contentFingerprint": "51a34e5f58fd91f003bad46ac5d7431a04aa52066a215405643f32a6c1224c45", "formatVersion": 1, "totalSecs": 1326 },
    "mixture-of-experts.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/mixture-of-experts-walkthrough.mp3?v=e894cc2b", "sidecar": "podcasts/mixture-of-experts-walkthrough-sidecar.json?v=e894cc2b", "script": "podcasts/mixture-of-experts-walkthrough-script.json?v=e894cc2b", "version": "e894cc2b", "fingerprint": "d3589a1c1558b0dc1a3296ee3f9dd5c7657764ed5ae4ef75ce2bc568c60bdfa1", "contentFingerprint": "4aee9c2617bacca6a5c36646d5c4ed03e5cef1bd1e6c67c1928d353ce0f3e550", "formatVersion": 1, "totalSecs": 2483 },
    "qformer.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/qformer-walkthrough.mp3?v=e1e84fb4", "sidecar": "podcasts/qformer-walkthrough-sidecar.json?v=e1e84fb4", "script": "podcasts/qformer-walkthrough-script.json?v=e1e84fb4", "version": "e1e84fb4", "fingerprint": "7209ea372c3bb16a4f1c81b70f6fa0ec5be7299f9a9b78d39fb50ac35a12e943", "contentFingerprint": "722e66bf781fad32ceabab65b42d60ae5a7936ff18ec362a59f95eefd3ec8f6d", "formatVersion": 1, "totalSecs": 1812 },
    "probes.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/probes-walkthrough.mp3?v=e4e19611", "sidecar": "podcasts/probes-walkthrough-sidecar.json?v=e4e19611", "script": "podcasts/probes-walkthrough-script.json?v=e4e19611", "version": "e4e19611", "fingerprint": "e2a85b107a29be55f12dc896f7da83cc7ac14e7d4b912138e4b61b09da21fdd1", "contentFingerprint": "e7581b7758c418e8112a85b4894c9335a581fd0704ebf0b071052a9987110d9c", "formatVersion": 1, "totalSecs": 2571 },
    "gemma-4.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/gemma-4-walkthrough.mp3?v=7992f376", "sidecar": "podcasts/gemma-4-walkthrough-sidecar.json?v=7992f376", "script": "podcasts/gemma-4-walkthrough-script.json?v=7992f376", "version": "7992f376", "fingerprint": "fd25f94fc1eef48e585d1cf8ed27af26fef07e565750fc3671a1c2ee84cf1a78", "contentFingerprint": "aab2eef998c67469aedf2c9595934d4a85ae143e14292f008c31061d702f5676", "formatVersion": 1, "totalSecs": 2039 },
    "muse-spark-open.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/muse-spark-open-walkthrough.mp3?v=90b830b0", "sidecar": "podcasts/muse-spark-open-walkthrough-sidecar.json?v=90b830b0", "script": "podcasts/muse-spark-open-walkthrough-script.json?v=90b830b0", "version": "90b830b0", "fingerprint": "9f7f7ff8570543ec5a9692975ba6531254bd56e90f045d375b63d3cdf753aaef", "contentFingerprint": "2c607015948b749e45e87b76eba5d9e3054164b70bc0c4f14d2e87a9d2ecfbff", "formatVersion": 1, "totalSecs": 1865 },
    "moe-expert-parallelism.html": {"audio": "https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/podcasts/moe-expert-parallelism-walkthrough.mp3?v=a33939ee", "sidecar": "podcasts/moe-expert-parallelism-walkthrough-sidecar.json?v=a33939ee", "script": "podcasts/moe-expert-parallelism-walkthrough-script.json?v=a33939ee", "version": "a33939ee", "fingerprint": "8dd73f3982932f976da2da0badc1cbdee6df082190e4cae48f098e778ad7755c", "contentFingerprint": "b74ddfad31adacec64efded67fa9e4455695e84421fe33509d088603fb90809b", "formatVersion": 1, "totalSecs": 1394 },
  };
  /* WALKTHROUGHS-END */

  var SELF = document.currentScript;
  var BASE = (SELF && SELF.src) || document.baseURI;
  /* R2 (Cloudflare): walkthrough audio and music live in the public
     R2 bucket, not in the GitHub repo. The registry audio URLs are
     absolute R2 URLs; music is built against this base. */
  var R2_BASE = 'https://pub-551910d095bb4334b6bf4ae07551c225.r2.dev/';
  var FORMAT_VERSION = 1;
  var MAX_TOTAL_SECS = 4320;
  var SIDE_GATE_MS = 3000;
  var OUTER_MS = 10000;
  var RESUME_MIN_SECS = 5;
  var SPEEDS = [1.0, 1.1, 1.2];
  var SPEED_KEY = 'wt:speed';
  var MIN_KEY = 'wt:minimized';
  var MUSIC_KEY = 'wt:music';
  /* Background music, Ramin 2026-11-27: user-selected, behind the
     narration to mask voice artifacts. Volume is a user control: the
     slider runs 0 to 100 and maps to volume 0 to 0.2, default 0.09,
     always at default speed, loops. Setup
     plays by default; the choice and the volume persist across
     sessions like the speed. 2026-12-05, Ramin: about 10% lower,
     0.1 to 0.09 (0.1 times 0.9). Saved volumes from before this cut
     are scaled once at load, marked with r, and saved back, so a
     reload never scales again. */
  var MUSIC_VOLUME = 0.09;
  var MUSIC_VOL_REV = 4;
  var MUSIC_VOLUME_MAX = 0.2;
  /* Ramin 2026-12-09: the nine tracks above Setup are gone; only the
     four he added 2026-12-08 remain (Setup, Baryon, Space, Momo). */
  var MUSIC_TRACKS = [
    { title: 'Setup', file: 'setup.mp3' },
    { title: 'Baryon', file: 'baryon.mp3' },
    { title: 'Space', file: 'space.mp3' },
    { title: 'Momo', file: 'momo.mp3' }
  ];
  /* The default track, Ramin 2026-12-08: Setup plays
     when a tutorial loads, unless a saved choice says otherwise. */
  var MUSIC_DEFAULT_TRACK = 0;
  var WORST_PODCAST = 'Resume podcast (27:55 of 28 min)';
  var WORST_WALKTHROUGH = 'Resume walkthrough (69:59 of 99 min)';
  /* Worst-case label for a part button. The Resume form carries the
     saved time (P24), so it is the longest label a part button ever
     carries, and the part spans are sized from it so the row never
     shifts when a part button fills. The Playing form stays bare. */
  var WORST_WALKTHROUGH_PART = 'Resume part 1 (69:59)';
  var WORST_NOTEBOOKLM = 'Listen on NotebookLM';

  var CSS =
    '.pc-row{font-size:.75rem;margin:.5rem 0 .75rem;display:flex;flex-wrap:wrap;align-items:center;gap:.35rem .5rem;color-scheme:light;' +
    'border:1px solid #1f618d;border-radius:8px;padding:.35rem .45rem;background:#f8f9fa}' +
    '.pc-row>span{display:block;min-width:0}' +
    '.pc-row>span .pc-btn{width:100%}' +
    '.pc-btn{display:inline-flex;align-items:center;gap:.35em;min-height:28px;padding:.25rem .5rem;' +
    'font:inherit;font-size:.75rem;line-height:1.2;white-space:normal;max-width:100%;text-align:left;cursor:pointer;' +
    'color:#1f618d;background:#fff;border:1px solid #1f618d;border-radius:8px}' +
    '@media (hover:hover){.pc-btn:hover{background:#eef4f9}}' +
    '.pc-btn:focus-visible,.pc-row audio:focus-visible{outline:2px solid #1f618d;outline-offset:2px}' +
    '.pc-btn svg{width:.8em;height:.8em;flex:none}' +
    '.pc-btn[disabled]{opacity:.6;cursor:default}' +
    '.pc-row audio{width:100%;max-width:560px;height:44px}' +
    '.pc-msg{color:#333}' +
    '@media (max-width:640px){.pc-row{flex-direction:column;align-items:stretch;gap:.35rem .5rem;padding:.35rem .45rem}.pc-row>span{width:100%}.pc-btn{min-height:28px;padding:.25rem .5rem}.wt-part-cover{margin-top:.15rem}.wt-music select{flex:1 1 auto;min-width:0}}' +
    '@media (max-width:640px){.wt-music select{flex:1 1 0;min-width:0}}' +
    '@media (min-width:641px){.wt-row-break{flex-basis:100%;height:0}}' +
    '@media (min-width:641px){[data-wt-span="notebooklm"] .pc-nb{white-space:nowrap}}' +
    '[data-wt-span="notebooklm"] .pc-msg{display:block;font-size:.85rem;color:#5a6b7a}' +
    '@media print{.pc-row{display:none}.wt-marker{display:none!important}.wt-topic-marker{display:none!important}.wt-topic-box{display:none!important}.wt-section-current{outline:none!important}.wt-bar{display:none!important}.wt-sheet{display:none!important}.wt-panel{display:none!important}}' +
    '.wt-section-current{outline:2px solid #d97706;outline-offset:2px}' +
    /* F-1459: the main marker triangle is a darker yellow
       (dark goldenrod), so it is a little more noticeable than the
       transparent blue it replaces. The 0.65 alpha is unchanged:
       the marker stays transparent. The topic ring stays red. */
    '.wt-marker{position:absolute;width:8px;height:8px;pointer-events:none;z-index:54;color:rgba(184,134,11,0.65)}' +
    /* F-1436: the Intuition and Mathematics text below each
       equation (and figure) reads smaller: .eq-why-part goes
       from 1rem to .875rem. The player injects this <style>
       into the head after the page's inline <style>, so this
       same-specificity rule wins, and it applies site-wide
       because the player loads on every tutorial page. */
    '.eq-why-part{font-size:.875rem}' +
    /* F-2020: inline math inside a part keeps the 1.06 ratio
       against the part prose. The page-local .eq-why .katex
       rule does not reach converted parts, so without this
       the symbols render at the old 16px scale beside 14px
       prose. 1.06em of .875rem is about 14.84px. */
    '.eq-why-part .katex{font-size:1.06em}' +
    '.wt-marker svg{width:8px;height:8px;display:block}' +
    /* F-1435/L6: the player adds eqt-active, so the player paints
       it. Page-local rules left the term highlight invisible on
       pages with no .eqt.eqt-active background of their own. */
    '.eqt.eqt-active{background:#fde68a;text-decoration:none;border-radius:3px}' +
    /* A legacy term segment names its equation line but no term
       span, so the line being walked term by term carries the
       background instead of guessing which term is spoken. */
    '.eq-line.wt-term-line{background:#fef3c7}' +
    '.eq-card .eq-line{font-size:1.05rem!important;font-weight:400!important;line-height:1.85}' +
    '.eq-card .eq-line .katex{font-size:1.02em;font-weight:400}' +
    '@media (max-width:480px){.eq-card .eq-line{font-size:1rem!important}}' +
    '.eq-drop{margin:.4rem 0 .2rem;border-top:1px solid #e2e8f0;padding-top:.45rem;text-align:left}' +
    '.eq-drop-head{display:block;width:100%;background:none;border:0;padding:.25rem .1rem;cursor:pointer;font:inherit;font-size:.9rem;font-weight:500;color:#475569;text-align:left}' +
    '.eq-drop-head::before{content:"\\25b8  "}' +
    '.eq-drop.eq-open .eq-drop-head::before{content:"\\25be  "}' +
    '.eq-drop-body{display:none;font-size:.92em;margin-top:.35rem}' +
    '.eq-drop.eq-open .eq-drop-body{display:block}' +
    '.eq-drop.eq-open .eq-drop-body:not(:has(.eq-why-part.eq-active,.eq-why.eq-active)) .eq-why-part,' +
    '.eq-drop.eq-open .eq-drop-body:not(:has(.eq-why-part.eq-active,.eq-why.eq-active)) .eq-why{display:block!important;visibility:visible!important;opacity:1!important}' +
    '.eq-drop:has(.eq-drop-body:empty) .eq-drop-head{display:none}' +
    '.fig-drop{margin:.4rem 0 0;border-top:1px solid #e2e8f0;padding-top:.35rem;text-align:left}' +
    '.fig-drop-head{display:block;width:100%;background:none;border:0;padding:.2rem .1rem;cursor:pointer;font:inherit;font-size:.88rem;font-weight:500;color:#475569;text-align:left}' +
    '.fig-drop-head::before{content:"\\25b8  "}' +
    '.fig-drop.fig-open .fig-drop-head::before{content:"\\25be  "}' +
    '.fig-drop-body{display:none;font-size:.88rem;color:#334155;margin-top:.3rem;line-height:1.55}' +
    '.fig-drop.fig-open .fig-drop-body,.fig-drop.fig-open .adc-drop-body,.fig-drop.fig-open .lti-drop-body{display:block}' +
    '.fig-drop:has(.fig-drop-body:empty) .fig-drop-head,.code-drop:has(.code-drop-body:empty) .code-drop-head{display:none}' +
    '.code-drop{margin:-.25rem 0 1rem;border:1px solid #e2e8f0;border-radius:8px;padding:.35rem .65rem;background:#f8fafc}' +
    '.code-drop-head{display:flex;align-items:center;justify-content:space-between;width:100%;background:none;border:0;padding:.15rem 0;cursor:pointer;font:inherit;font-size:.86rem;font-weight:600;color:#334155;text-align:left}' +
    '.code-drop-head::after{content:"\\25BE";font-size:.85em;color:#64748b;transition:transform .15s ease}' +
    '.code-drop.code-open .code-drop-head::after{transform:rotate(180deg)}' +
    '.code-drop-body{display:none;margin-top:.45rem;font-size:.88rem}' +
    '.code-drop.code-open .code-drop-body{display:block}' +
    '.code-drop ol.cs-notes{margin:0}' +
    'pre.cs{position:relative}' +
    'pre.cs .cs-g{position:absolute;left:5px;width:16px;font:700 10px/13px ui-monospace,SFMono-Regular,Menlo,monospace;text-align:center;pointer-events:none;user-select:none}' +
    'pre.cs .cs-g::before{content:attr(data-n)}' +
    '.wt-code-band{position:absolute;left:0;right:0;pointer-events:none;border-left:4px solid rgb(121,184,255);background:rgba(121,184,255,0.22);box-sizing:border-box;z-index:2}' +
    /* Living interactive diagrams (all tutorials): modern card elevation,
       tactile hover/tap spotlight, and smooth audio-synced part focus. */
    'figure svg.mtd-svg{border-radius:14px;box-shadow:0 2px 14px rgba(15,23,42,0.06);transition:box-shadow .22s ease}' +
    'figure svg.mtd-svg:hover{box-shadow:0 6px 22px rgba(15,23,42,0.10)}' +
    'svg.mtd-svg g[id],svg.mtd-svg rect[id],svg.mtd-svg circle[id],svg.mtd-svg path[id],svg.mtd-svg line[id],svg.mtd-svg text[id],svg.mtd-svg polygon[id],svg.mtd-svg ellipse[id],svg.mtd-svg polyline[id]{transition:opacity .24s ease,filter .24s ease;cursor:pointer}' +
    'svg.mtd-svg g[id]:hover,svg.mtd-svg rect[id]:hover,svg.mtd-svg circle[id]:hover,svg.mtd-svg path[id]:hover,svg.mtd-svg text[id]:hover,svg.mtd-svg polygon[id]:hover,svg.mtd-svg ellipse[id]:hover{filter:drop-shadow(0 0 6px rgba(37,99,235,0.34))}' +
    'svg.wt-svg-focus g[id]:not(.wt-part-active):not(.wt-part-topic):not(:has(.wt-part-active)):not(:has(.wt-part-topic)) :is(rect,circle,path,line,polygon,ellipse,polyline),' +
    'svg.wt-svg-focus rect[id]:not(.wt-part-active):not(.wt-part-topic),' +
    'svg.wt-svg-focus circle[id]:not(.wt-part-active):not(.wt-part-topic),' +
    'svg.wt-svg-focus path[id]:not(.wt-part-active):not(.wt-part-topic),' +
    'svg.wt-svg-focus line[id]:not(.wt-part-active):not(.wt-part-topic),' +
    'svg.wt-svg-focus polygon[id]:not(.wt-part-active):not(.wt-part-topic),' +
    'svg.wt-svg-focus ellipse[id]:not(.wt-part-active):not(.wt-part-topic),' +
    'svg.wt-svg-focus polyline[id]:not(.wt-part-active):not(.wt-part-topic){opacity:.55}' +
    'svg.wt-svg-focus .wt-part-active,svg.wt-svg-focus .wt-part-active *{opacity:1!important}' +
    'svg.wt-svg-focus .wt-part-active{filter:drop-shadow(0 0 8px rgba(37,99,235,0.52))!important}' +
    'svg.wt-svg-focus .wt-part-topic,svg.wt-svg-focus .wt-part-topic *{opacity:1!important}' +
    'svg.wt-svg-focus .wt-part-topic{filter:drop-shadow(0 0 8px rgba(167,139,250,0.45))!important}' +
    /* Reading highlight (Ramin, 2026-12-14): the words being read
       carry a translucent amber wash, from the current marker to
       the next. The Custom Highlight API paints the Range with no
       DOM change and no layout shift; the overlay class is the
       fallback where that API is missing. Translucent, so the
       page text colour stays readable in light and dark. */
    '::highlight(wt-reading){background:rgba(250,204,21,0.38)}' +
    '.wt-reading-overlay{position:absolute;background:rgba(250,204,21,0.35);pointer-events:none;z-index:53;border-radius:2px}' +
    '@keyframes wt-spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}' +
    '.wt-topic-box{position:absolute;pointer-events:none;z-index:53;border-radius:10px;box-sizing:border-box;border:1.5px solid rgba(124,58,237,0.48);background:rgba(124,58,237,0.08);box-shadow:none;animation:none!important}' +
    'html[data-theme="dark"] .wt-topic-box{border-color:rgba(167,139,250,0.58);background:rgba(167,139,250,0.13);box-shadow:none;animation:none!important}' +
    '.wt-topic-marker{position:absolute;width:20px;height:20px;pointer-events:none;z-index:55;color:#7c3aed}' +
    'html[data-theme="dark"] .wt-topic-marker{color:#a78bfa}' +
    '.wt-topic-marker svg{width:20px;height:20px;display:block;animation:wt-spin 1.15s linear infinite;transform-origin:50% 50%}' +
    '@media (prefers-reduced-motion:reduce){.wt-topic-marker svg{animation:none}}' +
    '.wt-bar{position:fixed;left:0;right:0;bottom:0;z-index:50;background:#fff;color:#111;' +
    'border-top:1px solid #999;padding:.5rem .75rem;display:flex;flex-direction:column;gap:.4rem;align-items:stretch;' +
    'font:inherit;font-size:1rem;line-height:1.3;box-sizing:border-box}' +
    '.wt-bar button{font:inherit;cursor:pointer;background:#fff;color:#1f618d;border:1px solid #1f618d;border-radius:8px;padding:.35rem .6rem;min-height:36px;touch-action:manipulation}' +
    '.wt-bar button[disabled]{opacity:.5;cursor:default}' +
    '.wt-bar button:focus-visible{outline:2px solid #1f618d;outline-offset:2px}' +
    '.wt-bar-main{display:flex;flex-wrap:nowrap;gap:.4rem .6rem;align-items:center;min-width:0}' +
    '.wt-bar-main button{flex:none}' +
    '.wt-bar-mid{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:.2rem;justify-content:center}' +
    '.wt-bar-track{position:relative;height:18px;cursor:pointer;touch-action:none;border-radius:2px}' +
    '.wt-bar-track::before{content:"";position:absolute;left:0;right:0;top:6px;height:6px;background:#aeb9c2;border-radius:2px}' +
    '.wt-bar-trackfill{display:block;position:absolute;left:0;top:6px;height:6px;width:0%;background:#1f618d;border-radius:2px}' +
    '.wt-bar-track:focus-visible{outline:2px solid #1f618d;outline-offset:2px}' +
    '.wt-bar-scrubtime{display:none;font-size:.8rem;color:#1f618d;text-align:right;font-variant-numeric:tabular-nums}' +
    '.wt-bar-scrubtime.wt-on{display:block}' +
    '.wt-bar-msg{padding:.2rem 0}' +
    '.wt-bar-save{font-size:.8rem;color:#1f618d;padding:.1rem 0 0}' +
    '.wt-bar.wt-min .wt-bar-save{display:none}' +
    '.wt-saved{font-size:.85rem;color:#1f618d}' +
    /* The section range under a part button, so a learner can choose
       a part from the row without opening its Chapters sheet. Small
       and muted, it names the coverage, never the content. */
    '.wt-part-cover{font-size:.75rem;color:#5a6b7a;margin-top:.25rem}' +
    '.wt-music{display:flex;align-items:center;gap:.5rem;min-width:0;flex-wrap:wrap}' +
    '.wt-music label{font-size:.75rem;color:#1f618d;white-space:nowrap}' +
    '.wt-music select{font-size:.75rem;color:#1f618d;background:#fff;border:1px solid #1f618d;border-radius:8px;padding:.25rem .5rem;min-height:28px;cursor:pointer;max-width:180px}' +
    '.wt-music select:focus-visible{outline:2px solid #1f618d;outline-offset:2px}' +
    '.wt-music input[type=range]{flex:0 0 64px;min-width:64px;margin:0;accent-color:#1f618d;cursor:pointer}' +
    '.wt-music input[type=range]:focus-visible{outline:2px solid #1f618d;outline-offset:2px}' +
    '.wt-bar-elem{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:30vw}' +
    '.wt-bar-speed{font:inherit;color:#1f618d;background:#fff;border:1px solid #1f618d;border-radius:8px;padding:.35rem .3rem;min-height:36px;cursor:pointer;flex:none}' +
    '.wt-bar-speed:focus-visible{outline:2px solid #1f618d;outline-offset:2px}' +
    '.wt-bar-row3{display:flex;gap:.5rem;flex-wrap:wrap}' +
    '.wt-bar.wt-min .wt-bar-main>*:not(.wt-bar-minbtn):not(.wt-bar-play){display:none}' +
    /* When minimized the strip is Play and the triangle. Back, Next and
       Skip go, so a tap aimed at Next can never hit a shrunken control.
       Play stays so the listener can pause and resume without expanding
       first: a minimized strip with no Play is a dead bar. Pin the
       triangle to the far right so it never sits where a transport
       button sat. */
    '.wt-bar.wt-min .wt-bar-minbtn{margin-left:auto}' +
    '.wt-bar.wt-min .wt-bar-row3{display:none!important}' +
    '.wt-bar.wt-min{padding:.25rem .5rem}' +
    '.wt-bar.wt-min .wt-bar-minbtn{min-height:28px;padding:.25rem .5rem}' +
    '.wt-bar .wt-short{display:none}' +
    '@media (max-width:480px){.wt-bar{font-size:.85rem;padding:.4rem .5rem}.wt-bar-main{gap:.3rem .4rem;flex-wrap:wrap}.wt-bar-mid{flex:1 1 100%;order:10}.wt-bar-elem{display:block;order:11;flex:1 1 auto;max-width:none;font-size:.8rem;color:#1f618d}.wt-bar button{padding:.3rem .45rem;min-height:32px}.wt-bar-speed{padding:.3rem .2rem;min-height:32px}.wt-bar .wt-full{display:none}.wt-bar .wt-short{display:inline}}' +
    '.wt-sheet{position:fixed;left:0;right:0;z-index:55;background:#fff;color:#111;border-top:1px solid #999;' +
    'max-height:60vh;overflow:auto;padding:1rem;box-sizing:border-box}' +
    '.wt-sheet h2{font-size:1.1rem;margin:.2rem 0 .6rem}' +
    '.wt-sheet ul{list-style:none;margin:0;padding:0}' +
    '.wt-sheet li{margin:.15rem 0}' +
    '.wt-sheet button{font:inherit;cursor:pointer;background:none;border:0;color:#1f618d;text-align:left;padding:.3rem 0}' +
    '.wt-sheet button:focus-visible{outline:2px solid #1f618d;outline-offset:2px}' +
    '.wt-sheet .wt-sub{padding-left:1.2rem;font-size:.95rem}' +
    '.wt-sheet li.wt-chapter-current{background:#eef4f9;border-left:3px solid #1f618d;padding-left:.4rem}' +
    '.wt-sheet li.wt-chapter-current>button{font-weight:700;color:#111}' +
    '.wt-sheet .wt-now{font-weight:700;color:#1f618d}' +
    '.wt-panel{position:fixed;right:0;z-index:55;background:#fff;color:#111;border-left:1px solid #999;' +
    'width:360px;max-width:100vw;overflow:auto;padding:1rem;box-sizing:border-box}' +
    '.wt-panel h2{font-size:1.1rem;margin:.2rem 0 .6rem}' +
    '.wt-tr-line{margin:.45rem 0;padding-left:.6rem;border-left:3px solid transparent}' +
    '.wt-tr-line.wt-tr-current{border-left-color:currentColor;font-weight:600}' +
    '.wt-tr-expl{font-size:.9rem;color:#444}' +
    '.wt-tr-tag{font-size:.8rem;color:#1f618d}';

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

  function loadSpeed() {
    var sp = load(SPEED_KEY);
    var r = sp && typeof sp.r === 'number' ? sp.r : 1;
    return SPEEDS.indexOf(r) >= 0 ? r : 1.0;
  }

  function loadMinimized() {
    var m = load(MIN_KEY);
    return !!(m && m.m === true);
  }

  /* ---------- background music (Ramin, 2026-11-27) ---------- */

  function loadMusic() {
    var m = load(MUSIC_KEY);
    var track = (m && typeof m.t === 'number') ? m.t : MUSIC_DEFAULT_TRACK;
    /* Ramin 2026-12-09: the nine tracks at old indices 0 to 8 are gone.
       A saved index 0 to 8 names a removed track and falls back to the
       default, never silently remapping to a kept track. A saved index
       9 to 12 names a kept track (Setup, Baryon, Space, Momo) and moves
       to its new index (old minus 9). -1 is No music, a real choice. */
    /* The index migration runs once, on saves from before the
       2026-12-09 track cut. Those saves carry no r or r 1; a save
       with r 2 or later was written by code that already uses the
       new indices, so its track stands. Running the migration on
       every load reset Baryon, Space and Momo to Setup each visit. */
    var trackMigrated = false;
    if (!m || typeof m.r !== 'number' || m.r < 2) {
      if (track >= 0 && track <= 8) { track = MUSIC_DEFAULT_TRACK; trackMigrated = true; }
      else if (track >= 9 && track <= 12) { track = track - 9; trackMigrated = true; }
    } else if (track >= 9 && track <= 12) {
      track = track - 9; trackMigrated = true;
    }
    /* -1 is No music: a real choice, not a bad value. */
    if (track < -1 || track >= MUSIC_TRACKS.length) track = MUSIC_DEFAULT_TRACK;
    /* A saved value from before the volume control has no v, so it
       takes the default. A bad saved value is clamped, never trusted.
       A saved volume from before the 2026-12-05 cut carries no r, so
       it is scaled once by 0.9 (the same 10% cut as the default) and
       marked; the caller saves it back. A volume already cut, or a
       fresh default, is never scaled again. */
    var vol = (m && typeof m.v === 'number' && !isNaN(m.v)) ? m.v : MUSIC_VOLUME;
    if (vol < 0) vol = 0;
    if (vol > MUSIC_VOLUME_MAX) vol = MUSIC_VOLUME_MAX;
    var migrated = trackMigrated || !!(m && m.r !== MUSIC_VOL_REV);
    if (m && typeof m.v === 'number' && !isNaN(m.v) && (typeof m.r !== 'number' || m.r < 2)) {
      vol = vol * 0.9;
      if (vol > MUSIC_VOLUME_MAX) vol = MUSIC_VOLUME_MAX;
      migrated = true;
    }
    /* Ramin 2026-12-13: no mute control; the volume alone governs.
       A saved mute from before is ignored, never silences forever,
       and the rev 4 save-back drops it. */
    return { track: track, volume: vol, migrated: migrated };
  }

  function saveMusic() {
    save(MUSIC_KEY, { t: state.musicTrack, v: state.musicVolume, r: MUSIC_VOL_REV });
  }

  function musicUrl(i) {
    try { return new URL('podcasts/music/' + MUSIC_TRACKS[i].file, R2_BASE).href; } catch (e) { return ''; }
  }

  /* The music element is detached, loops, and starts at the
     default volume. Its speed is never touched: the walkthrough
     speed control only ever sets state.audio.playbackRate, never
     this element. The saved volume is applied by syncMusic on every
     play, so the volume is never only set here at creation. */
  function createMusicAudio() {
    var m = document.createElement('audio');
    m.preload = 'auto';
    m.loop = true;
    m.volume = MUSIC_VOLUME;
    m.setAttribute('aria-label', 'Background music');
    var src = musicUrl(state.musicTrack);
    if (!src) return null;
    m.src = src;
    /* Loop safety net, Ramin 2026-12-08: the music must loop over
       and over. loop is set above, but on some phones the element
       still stops at the end of a track, so if an ended event
       arrives the track restarts from the start at once, as long
       as the narration is playing and the music is wanted. */
    m.addEventListener('ended', function () {
      if (!musicWanted()) return;
      try { m.currentTime = 0; } catch (e) { /* ignore */ }
      var q = m.play();
      if (q && q.catch) q.catch(function () { /* silent */ });
    });
    /* A music load failure never touches the narration, but it
       must not leave the music dead either: retry the load once,
       then give up silently. */
    m.addEventListener('error', function () {
      if (m.__retried) return;
      m.__retried = true;
      try { m.load(); } catch (e) { /* ignore */ }
      if (musicWanted()) {
        var q = m.play();
        if (q && q.catch) q.catch(function () { /* silent */ });
      }
    });
    state.musicAudio = m;
    return m;
  }

  /* Music follows the narration: it plays only while the narration
     plays, and pauses the moment the narration pauses
     or ends. Called from the narration play, pause and ended
     handlers, so every play path (bar, top button, resume) syncs it. */
  /* A music play can be refused when it lands after the tap that
     started the narration has faded, Ramin 2026-12-08: the music
     then stayed silent until the next pause or play. So a refused
     play retries on its own a few times while the narration is
     still playing, instead of giving up silently. */
  function retryMusicPlay(m, left) {
    if (left <= 0) return;
    setTimeout(function () {
      if (!musicWanted()) return;
      if (!state.musicAudio || state.musicAudio !== m) return;
      if (!m.paused) return;
      if (m.ended) { try { m.currentTime = 0; } catch (e) { /* ignore */ } }
      var q = m.play();
      if (q && q.catch) q.catch(function () { retryMusicPlay(m, left - 1); });
    }, 1000);
  }

  function musicWanted() {
    if (state.musicTrack < 0 || !(state.musicVolume > 0)) return false;
    if (state.audio && !state.audio.paused && !state.audio.ended) return true;
    /* An explicit music action (pick a track, move the
       volume) starts the music at once, even with the narration
       paused, so the control answers audibly instead of doing
       nothing until the next narration play. */
    return !!state.musicPreview;
  }

  function syncMusic() {
    var m = state.musicAudio;
    if (!m) {
      if (!musicWanted()) return;
      m = createMusicAudio();
      if (!m) return;
    }
    /* The saved volume is applied on every sync, not only when the
       element is created, so a saved or changed volume always wins,
       even for an element made under an older volume. */
    m.volume = state.musicVolume;
    if (!musicWanted()) {
      m.pause();
      return;
    }
    /* A track that reached its end without looping restarts from
       the start here, so a resume after a pause never finds the
       music stuck at the end of its file. A failed element is
       rebuilt, so one bad load cannot silence the music for good. */
    /* Rebuild only on a real error. networkState 3 also reads true
       while a preload-none element has not started loading, and
       rebuilding there discarded the element on every sync and
       restarted the load, so on a slow phone the music never
       arrived. */
    if (m.error) {
      state.musicAudio = null;
      m = createMusicAudio();
      if (!m) return;
      m.volume = state.musicVolume;
    }
    if (m.ended) {
      try { m.currentTime = 0; } catch (e) { /* ignore */ }
    }
    var p = m.play();
    if (p && p.catch) p.catch(function () { retryMusicPlay(m, 5); });
  }

  function selectMusic(i) {
    if (i < -1 || i >= MUSIC_TRACKS.length) return;
    state.musicTrack = i;
    /* Preview is only for an explicit pick while the narration is
       paused: a pick while narration plays follows the narration,
       so a later narration pause pauses the music too. */
    state.musicPreview = i >= 0 && (!state.audio || state.audio.paused);
    saveMusic();
    if (state.musicSel) state.musicSel.value = String(i);
    refreshDownloadState();
    var m = state.musicAudio;
    if (!m) {
      /* No element yet (the page loaded on No music, or nothing has
         played): selecting a real track starts it at once when the
         narration is already playing. */
      if (i >= 0) syncMusic();
      return;
    }
    var src = musicUrl(i);
    /* No music: stop whatever is playing and play nothing. */
    if (!src) { m.pause(); return; }
    var wasPlaying = musicWanted();
    /* Re-selecting the track that is already loaded must still
       restart it when it is paused or ended: returning early here
       used to leave the music silent after a pause. */
    if (m.src === src) {
      if (wasPlaying && (m.paused || m.ended)) {
        if (m.ended) { try { m.currentTime = 0; } catch (e) { /* ignore */ } }
        var q = m.play();
        if (q && q.catch) q.catch(function () { /* silent */ });
      }
      return;
    }
    m.src = src;
    if (wasPlaying) {
      var p = m.play();
      if (p && p.catch) p.catch(function () { /* silent */ });
    }
  }

  /* The volume slider: 0 to 100 mapping to volume 0 to 0.2,
     persisted with the track. Moving it sets the
     music element volume at once, so the listener hears the
     change while dragging, and it persists across sessions. */
  function setMusicVolume(v) {
    if (typeof v !== 'number' || isNaN(v)) return;
    if (v < 0) v = 0;
    if (v > MUSIC_VOLUME_MAX) v = MUSIC_VOLUME_MAX;
    if (v > 0) state.musicLastNonZeroVol = v;
    state.musicVolume = v;
    saveMusic();
    if (state.musicVol) state.musicVol.value = String(Math.round(v * 500));
    if (state.musicVolSheet) state.musicVolSheet.value = String(Math.round(v * 500));
    var muteLabel = v > 0 ? 'Mute' : 'Unmute';
    var mutePressed = v === 0 ? 'true' : 'false';
    if (state.musicMuteBtn) {
      state.musicMuteBtn.textContent = muteLabel;
      state.musicMuteBtn.setAttribute('aria-pressed', mutePressed);
    }
    if (state.musicMuteBtnSheet) {
      state.musicMuteBtnSheet.textContent = muteLabel;
      state.musicMuteBtnSheet.setAttribute('aria-pressed', mutePressed);
    }
    /* Moving the volume is an explicit music action: start the
       music so the new level is heard at once, narration or not.
       Volume 0 pauses the element, so raising the volume again
       must sync in every narration state, not only while paused,
       or the music stays silent under a playing narration. The
       preview flag is only for the paused case: while narration
       plays, musicWanted already holds through the narration. */
    if (v > 0 && state.musicTrack >= 0 &&
        (!state.audio || state.audio.paused)) {
      state.musicPreview = true;
    }
    var m = state.musicAudio;
    if (m) m.volume = v;
    syncMusic();
  }

  /* The bar Music button opens the track picker. Its label stays
     'Music'; the picker carries the tracks and the volume slider,
     and the volume alone governs how loud the music is. */
  function updateMusicBtn() {
    var b = state.musicBtn;
    if (!b) return;
    var full = b.querySelector('.wt-full');
    var short = b.querySelector('.wt-short');
    if (full) full.textContent = 'Music';
    if (short) short.textContent = '\u266a';
    b.setAttribute('aria-label', 'Music picker');
  }

  /* The picker sits in the top audio row, after the walkthrough
     button: a label and a select with No music first, then all thirteen
     tracks by name. No music is a real choice (value -1); the
     default is Setup. */
  function showMusicRow(wtSpan) {
    var row = wtSpan && wtSpan.parentNode;
    /* The last part span may already be removed by a validation
       failure while other parts live: music still belongs in the
       row, before NotebookLM. */
    if (!row) row = document.querySelector('.pc-row');
    if (!row || state.musicSel) return;
    var span = makeSpan('music');
    var wrap = document.createElement('div');
    wrap.className = 'wt-music';
    var lab = document.createElement('label');
    lab.textContent = 'Music';
    var sel = document.createElement('select');
    sel.setAttribute('aria-label', 'Background music');
    var no = document.createElement('option');
    no.value = '-1';
    no.textContent = 'No music';
    sel.appendChild(no);
    MUSIC_TRACKS.forEach(function (t, i) {
      var opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = t.title;
      sel.appendChild(opt);
    });
    sel.value = String(state.musicTrack);
    sel.addEventListener('change', function () {
      selectMusic(parseInt(sel.value, 10));
    });
    wrap.appendChild(lab);
    wrap.appendChild(sel);
    /* The volume slider sits in the same row, next to the track
       select. The bar's Music button opens the track picker, so
       this row is where music is controlled at the top of the
       page. */
    var vol = document.createElement('input');
    vol.type = 'range';
    vol.min = '0';
    vol.max = '100';
    vol.step = '1';
    vol.value = String(Math.round(state.musicVolume * 500));
    vol.setAttribute('aria-label', 'Music volume');
    vol.addEventListener('input', function () {
      setMusicVolume(parseInt(vol.value, 10) / 500);
    });
    wrap.appendChild(vol);
    state.musicVol = vol;
    var muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = 'wt-music-mute';
    muteBtn.style.cssText = 'margin-left:.35rem;padding:.15rem .5rem;font-size:.75rem;border:1px solid #1f618d;border-radius:6px;background:#fff;color:#1f618d;cursor:pointer;width:auto';
    muteBtn.textContent = state.musicVolume > 0 ? 'Mute' : 'Unmute';
    muteBtn.setAttribute('aria-label', 'Mute background music');
    muteBtn.setAttribute('aria-pressed', state.musicVolume === 0 ? 'true' : 'false');
    muteBtn.addEventListener('click', function () {
      if (state.musicVolume > 0) {
        state.musicLastNonZeroVol = state.musicVolume;
        setMusicVolume(0);
      } else {
        setMusicVolume(state.musicLastNonZeroVol || 0.08);
      }
    });
    wrap.appendChild(muteBtn);
    state.musicMuteBtn = muteBtn;
    span.appendChild(wrap);
    if (wtSpan && wtSpan.parentNode === row && wtSpan.nextSibling) row.insertBefore(span, wtSpan.nextSibling);
    else if (wtSpan && wtSpan.parentNode === row) row.appendChild(span);
    else { var nb = findSpan(row, 'notebooklm'); if (nb) row.insertBefore(span, nb); else row.appendChild(span); }
    state.musicSel = sel;
  }

  /* ---------- offline download on demand (Ramin, 2026-11-27) ---------- */

  /* Cache names the worker serves offline from. They are spelled out
     here too so the download stores into the same caches; they only
     ever change when the stored format changes. */
  var DL_AUDIO_CACHE = 'wt-audio-v1';
  var DL_STATIC_CACHE = 'wt-static-v1877';
  var DL_MUSIC_CACHE = 'wt-music-v1';

  /* What the download saves. One button caches the whole walkthrough:
     for a two-part page, both parts' trios (audio, sidecar, script
     each), plus every music track in the list, so track switching
     works offline too. One button, one ready state: the reader wants
     the whole walkthrough offline, and two Download buttons would
     split that story and make "Ready offline" ambiguous. "Ready
     offline" means both parts are cached; a button that read ready
     with only one part cached would lie. No music selected means
     the trios alone, and no music download is needed. The files go
     into the same caches the worker serves offline from, so a
     downloaded walkthrough plays fully offline without playing
     first. Each item carries required: the trios are required, the
     music tracks are not. A track that will not save on flaky
     mobile data must not block Ready offline for the audio: the
     player already treats a missing track offline as just no
     music, and the narration never depends on it. */
  function downloadItems() {
    var entries = walkthroughEntries();
    if (!entries.length) return [];
    var items = [];
    entries.forEach(function (entry) {
      var a = audioUrlFor(entry);
      if (a) items.push({ url: a, cache: DL_AUDIO_CACHE, required: true });
      try {
        var sc = new URL(entry.sidecar, BASE).href;
        if (sc) items.push({ url: sc, cache: DL_STATIC_CACHE, required: true });
      } catch (e) { /* no sidecar */ }
      try {
        var sr = new URL(entry.script, BASE).href;
        if (sr) items.push({ url: sr, cache: DL_STATIC_CACHE, required: true });
      } catch (e) { /* no script */ }
    });
    /* Every track in the list, not just the selected one. Written
       against the list itself, so a new track added to it is
       included automatically. Tracks are attempted, retried and
       saved like the rest, but a track that still fails does not
       block Ready offline. */
    if (state.musicTrack >= 0) {
      MUSIC_TRACKS.forEach(function (t, i) {
        var mu = musicUrl(i);
        if (mu) items.push({ url: mu, cache: DL_MUSIC_CACHE, required: false });
      });
    }
    return items;
  }

  /* Ready means every required file is cached. Music tracks are
     attempted on every download but do not gate Ready: one track
     failing on flaky data used to flip a fully saved walkthrough
     back to Download, which is the bug this change fixes. */
  function downloadCached(items) {
    var checks = items.map(function (it) {
      if (!it.required) return Promise.resolve(true);
      return caches.open(it.cache).then(function (cache) {
        return cache.match(it.url);
      }).then(function (hit) { return !!hit; }).catch(function () { return false; });
    });
    return Promise.all(checks).then(function (flags) {
      for (var i = 0; i < flags.length; i++) if (!flags[i]) return false;
      return true;
    }).catch(function () { return false; });
  }

  function setDownloadBtn(text, disabled) {
    var b = state.dlBtn;
    if (!b) return;
    b.textContent = text;
    b.disabled = !!disabled;
  }

  function refreshDownloadState() {
    if (!state.dlBtn || state.dlBusy) return;
    var items = downloadItems();
    if (!items.length) return;
    downloadCached(items).then(function (all) {
      if (state.dlBusy || !state.dlBtn) return;
      if (all === true) setDownloadBtn('Ready offline', true);
      else setDownloadBtn('Download for offline', false);
    });
  }

  function showDownloadProgress(have, total, doneFiles, totalFiles) {
    if (total > 0) {
      var pct = Math.min(99, Math.floor(have / total * 100));
      setDownloadBtn('Downloading… ' + pct + '%', true);
    } else {
      setDownloadBtn('Downloading… ' + (doneFiles + 1) + ' of ' + totalFiles, true);
    }
  }

  function finishDownload(ok) {
    state.dlBusy = false;
    if (ok) {
      setDownloadBtn('Ready offline', true);
      /* Both parts' audios are cached now, so the saved line shows
         under each part's span, not only the active part's. */
      if (state.parts) state.parts.forEach(function (p) { showSavedIndicatorFor(p); });
      else showSavedIndicator();
      requestPersistOnce();
    } else {
      setDownloadBtn('Download for offline', false);
    }
    refreshDownloadState();
  }

  /* HEAD each file so the progress percent has a stable total. A
     HEAD failure just means that file counts by completion instead. */
  function fetchLengths(list) {
    return Promise.all(list.map(function (it) {
      return fetch(it.url, { method: 'HEAD' }).then(function (res) {
        var len = parseInt(res.headers.get('Content-Length') || '0', 10);
        return (isFinite(len) && len > 0) ? len : 0;
      }).catch(function () { return 0; });
    }));
  }

  function startDownload() {
    if (state.dlBusy || !walkthroughEntries().length) return;
    if (!('caches' in window)) return;
    var items = downloadItems();
    if (!items.length) return;
    state.dlBusy = true;
    setDownloadBtn('Downloading… 0%', true);
    /* Files already cached are skipped, so a retry after a failure
       only fetches what is missing. A required file failing leaves
       the button offering the download again; nothing half-saved
       is ever called ready. A music track failing does not: it is
       attempted and retried like the rest, but the walkthrough
       goes Ready without it. */
    var missing = [];
    var seq = Promise.resolve();
    items.forEach(function (it) {
      seq = seq.then(function () {
        return caches.open(it.cache).then(function (cache) {
          return cache.match(it.url);
        }).then(function (hit) {
          if (!hit) missing.push(it);
        }).catch(function () { missing.push(it); });
      });
    });
    seq.then(function () {
      if (!missing.length) { finishDownload(true); return; }
      return fetchLengths(missing).then(function (lengths) {
        var totalBytes = 0;
        var knownTotal = true;
        lengths.forEach(function (n) {
          if (!n) knownTotal = false;
          totalBytes += n;
        });
        if (!knownTotal || totalBytes <= 0) totalBytes = 0;
        var doneBytes = 0;
        var doneFiles = 0;
        /* Fetch one file and store it, with its progress
           accounting. Resolves when the file is cached, rejects
           when the fetch, clone or put fails. One file's failure
           is not the download's: the caller retries it and
           decides whether it blocks Ready. */
        function storeOne(it, idx) {
          return fetch(it.url).then(function (res) {
            if (!res || !res.ok) throw new Error('fetch failed');
            /* Clone before touching the body: getReader() locks the
               stream and a locked body cannot be cloned, so a
               clone after the reader throws and the download dies
               on its first file. The clone keeps the response
               exactly as served (headers and encoding included), so
               the worker's range slicing sees the same bytes it
               would have cached on first play. A clone that fails
               is a real failure, not a silent skip. */
            var copy;
            try { copy = res.clone(); } catch (e) { copy = null; }
            if (!copy) throw new Error('clone failed');
            var putP = caches.open(it.cache).then(function (cache) {
              return cache.put(it.url, copy);
            });
            var reader = res.body ? res.body.getReader() : null;
            if (!reader) {
              /* No stream: the clone put above stores the whole
                 response; just wait for it. */
              return putP.then(function () {
                doneBytes += lengths[idx];
                doneFiles++;
                showDownloadProgress(doneBytes, totalBytes, doneFiles, missing.length);
              });
            }
            var got = 0;
            function pump() {
              return reader.read().then(function (r) {
                if (r.done) return;
                got += r.value.byteLength;
                showDownloadProgress(doneBytes + got, totalBytes, doneFiles, missing.length);
                return pump();
              });
            }
            return pump().then(function () {
              doneBytes += got;
              doneFiles++;
              showDownloadProgress(doneBytes, totalBytes, doneFiles, missing.length);
              return putP;
            });
          });
        }
        /* Retry one file up to three attempts, with a short pause
           between them, so one dropped packet on mobile data does
           not fail a 15-file download. A file that still fails
           after three attempts is reported, not retried forever. */
        function storeWithRetry(it, idx, attempt) {
          attempt = attempt || 1;
          return storeOne(it, idx).catch(function (err) {
            if (attempt >= 3) throw err;
            return new Promise(function (resolve) {
              setTimeout(resolve, attempt === 1 ? 600 : 1500);
            }).then(function () { return storeWithRetry(it, idx, attempt + 1); });
          });
        }
        var chain = Promise.resolve();
        missing.forEach(function (it, idx) {
          chain = chain.then(function () {
            return storeWithRetry(it, idx).catch(function () {
              /* A required file that will not save fails the
                 download, as before. A music track that will not
                 save does not: count it done so the progress
                 finishes, and carry on to the next file. */
              if (it.required) throw new Error('required file failed');
              doneFiles++;
              showDownloadProgress(doneBytes, totalBytes, doneFiles, missing.length);
            });
          });
        });
        return chain.then(function () { finishDownload(true); });
      });
    }).catch(function () { finishDownload(false); });
  }

  function showDownloadBtn(wtSpan) {
    if (!walkthroughEntries().length) return;
    /* No Cache Storage, no control that cannot work. */
    if (!('caches' in window)) return;
    var row = wtSpan && wtSpan.parentNode;
    if (!row) row = document.querySelector('.pc-row');
    if (!row || state.dlBtn) return;
    var span = makeSpan('download');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pc-btn';
    b.setAttribute('aria-live', 'polite');
    b.addEventListener('click', function () {
      if (!state.dlBusy) startDownload();
    });
    span.appendChild(b);
    var anchor = findSpan(row, 'music');
    if (anchor && anchor.nextSibling) row.insertBefore(span, anchor.nextSibling);
    else if (anchor) row.appendChild(span);
    else if (wtSpan && wtSpan.parentNode === row && wtSpan.nextSibling) row.insertBefore(span, wtSpan.nextSibling);
    else if (wtSpan && wtSpan.parentNode === row) row.appendChild(span);
    else { var nb2 = findSpan(row, 'notebooklm'); if (nb2) row.insertBefore(span, nb2); else row.appendChild(span); }
    /* Compact card: a zero-height break before the download span puts
       the action group (Download, NotebookLM) on its own line. */
    var brk = document.createElement('div');
    brk.className = 'wt-row-break';
    /* Layout only: no data-wt-span, so span inventories and the
       validation-failure layout see only real spans. */
    row.insertBefore(brk, span);
    state.dlBtn = b;
    setDownloadBtn('Download for offline', false);
    refreshDownloadState();
  }

  /* The main marker's triangle in three orientations: 'right' is the
     Play-button icon (unchanged path, the default), 'up' points up
     from below its target, 'down' points down from above it. The
     10x10 viewBox renders at 8px, so the tip sits 2px from the
     target edge in either vertical orientation. */
  var TRIANGLE_PATHS = {
    right: 'M1 0.5 L9.5 5 L1 9.5 Z',
    up: 'M1 9.5 L5 0.5 L9 9.5 Z',
    down: 'M1 0.5 L5 9.5 L9 0.5 Z'
  };

  function svgTriangle(orientation) {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 10 10');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', TRIANGLE_PATHS[orientation] || TRIANGLE_PATHS.right);
    p.setAttribute('style', 'fill:currentColor');
    s.appendChild(p);
    return s;
  }

  function svgPlay() { return svgTriangle('right'); }

  function button(text, withIcon) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pc-btn';
    if (withIcon) b.appendChild(svgPlay());
    b.appendChild(document.createTextNode(text));
    return b;
  }

  function anchorAfter(h1) {
    var n = h1.nextElementSibling;
    if (n && n.tagName === 'P' && (n.classList.contains('dek') || n.classList.contains('subtitle'))) return n;
    return h1;
  }

  function sha256Hex(text) {
    var data = new TextEncoder().encode(text);
    return crypto.subtle.digest('SHA-256', data).then(function (buf) {
      var bytes = new Uint8Array(buf);
      var out = '';
      for (var i = 0; i < bytes.length; i++) out += ('0' + bytes[i].toString(16)).slice(-2);
      return out;
    });
  }

  /* ---------- readable units and fingerprints (plan section 4) ---------- */

  var IGNORED_SEL = 'pre,script,noscript,style,textarea,option,svg,.no-math,.katex';

  function stripMath(text) {
    var out = '';
    var i = 0;
    while (i < text.length) {
      var paren = text.indexOf('\\(', i);
      var bracket = text.indexOf('\\[', i);
      var next = -1;
      var close = '';
      if (paren >= 0 && (bracket < 0 || paren < bracket)) { next = paren; close = '\\)'; }
      else if (bracket >= 0) { next = bracket; close = '\\]'; }
      if (next < 0) { out += text.slice(i); break; }
      out += text.slice(i, next);
      var end = text.indexOf(close, next + 2);
      if (end < 0) { out += text.slice(next); break; }
      i = end + 2;
    }
    return out;
  }

  function normalizeText(text) {
    return text.replace(/\s+/g, ' ').trim().normalize('NFC');
  }

  function fingerprintInput(el, kind) {
    if (kind === 'code') return normalizeText(el.textContent || '');
    var clone = el.cloneNode(true);
    var bad = clone.querySelectorAll(IGNORED_SEL);
    for (var i = bad.length - 1; i >= 0; i--) {
      var node = bad[i];
      if (node.parentNode) node.parentNode.removeChild(node);
    }
    return normalizeText(stripMath(clone.textContent || ''));
  }

  function fingerprintHash(el, kind) {
    return sha256Hex(fingerprintInput(el, kind));
  }

  function inReferences(el, refH2) {
    if (!refH2) return false;
    var node = el;
    var seen = false;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
    var cur = walker.nextNode();
    while (cur) {
      if (cur === refH2) seen = true;
      else if (seen && cur.tagName === 'H2') seen = false;
      if (cur === el) return seen;
      cur = walker.nextNode();
    }
    return false;
  }

  function sectionIndexOf(el, h2s) {
    var idx = 0;
    for (var i = 0; i < h2s.length; i++) {
      if (h2s[i].compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) idx = i + 1;
      else break;
    }
    return idx;
  }

  /* Enumerate every readable unit in document order, with the manifest id
     scheme: prose s6-p3, figure s6-f1, equation s6-e2, labeled eqwhy
     s6-e2-l1, unlabeled eqwhy s6-e2-worked, code s6-c1, table s6-t1,
     tool s6-d1, step list s6-s1, subhead s6-h1, section title s6-title. */
  function enumerateUnits() {
    var h1 = document.querySelector('h1');
    var h2s = Array.prototype.slice.call(document.querySelectorAll('h2'));
    var refH2 = null;
    for (var i = 0; i < h2s.length; i++) if (h2s[i].id === 'references') refH2 = h2s[i];
    var units = [];
    var counters = {};
    function nextCount(section, kind) {
      var k = section + ':' + kind;
      counters[k] = (counters[k] || 0) + 1;
      return counters[k];
    }
    function push(unit) { units.push(unit); }
    function closest(el, sel) {
      var n = el;
      while (n) {
        if (n.nodeType === 1 && n.matches && n.matches(sel)) return n;
        n = n.parentNode;
      }
      return null;
    }
    function isIn(el, sel) { return !!closest(el, sel); }

    if (h1) push({ id: 's0-title', kind: 'section_title', section: 0, ordinal: 1, el: h1, domId: h1.id || null });
    var all = document.querySelectorAll('p,figure,div.eq-card,pre,table,div.demo,ol,ul,h2,h3,div.eq-why,div.eq-why-part');
    for (var u = 0; u < all.length; u++) {
      var el = all[u];
      var tag = el.tagName;
      if (isIn(el, '.wt-ui')) continue;
      if (tag === 'H2') {
        var sec = h2s.indexOf(el) + 1;
        if (sec < 1) continue;
        push({ id: 's' + sec + '-title', kind: 'section_title', section: sec, ordinal: 1, el: el, domId: el.id || null });
        continue;
      }
      if (tag === 'H3') {
        var s3 = sectionIndexOf(el, h2s);
        var n3 = nextCount(s3, 'subhead');
        push({ id: 's' + s3 + '-h' + n3, kind: 'subhead', section: s3, ordinal: n3, el: el, domId: el.id || null });
        continue;
      }
      if (tag === 'P') {
        if (el.classList.contains('crumb') || el.classList.contains('tabs-label')) continue;
        if (isIn(el, 'nav') || (isIn(el, 'figure') && !isIn(el, '.fig-drop-body')) || isIn(el, 'figcaption') || isIn(el, '.demo') || isIn(el, 'table') || (isIn(el, '.wt-ui') && !isIn(el, '.fig-drop-body'))) continue;
        /* A p.eq-what inside a card is already pushed by the card branch
           before the math lines, so it keeps its document position; the
           P branch must not push it a second time. */
        if (el.classList.contains('eq-what') && isIn(el, 'div.eq-card')) continue;
        if (inReferences(el, refH2)) continue;
        var sp = sectionIndexOf(el, h2s);
        var np = nextCount(sp, 'prose');
        push({ id: 's' + sp + '-p' + np, kind: 'prose', section: sp, ordinal: np, el: el, domId: null });
        continue;
      }
      if (tag === 'FIGURE') {
        if (isIn(el, 'nav') || isIn(el, '.wt-ui')) continue;
        var sf = sectionIndexOf(el, h2s);
        var nf = nextCount(sf, 'figure');
        push({ id: 's' + sf + '-f' + nf, kind: 'figure', section: sf, ordinal: nf, el: el, domId: el.id || null });
        /* One unit per addressable part inside the figure, so a
           diagram-part segment can put the marker on the part being
           talked about instead of the whole figure. The id is
           explicit in the literal because push assigns none, and
           unitForElement returns the scanner unit unchanged on an
           element match, so no later call supplies one. */
        var parts = el.querySelectorAll('[id]');
        for (var pi = 0; pi < parts.length; pi++) {
          var partEl = parts[pi];
          push({ id: 'ref-figure-part-' + sf + '-' + partEl.id, kind: 'figure-part', section: sf, ordinal: nextCount(sf, 'figure-part'), el: partEl, domId: partEl.id, part: partEl.id, figureDomId: el.id || null });
        }
        continue;
      }
      if (tag === 'PRE') {
        if (isIn(el, 'nav') || isIn(el, '.wt-ui')) continue;
        var sc = sectionIndexOf(el, h2s);
        var nc = nextCount(sc, 'code');
        push({ id: 's' + sc + '-c' + nc, kind: 'code', section: sc, ordinal: nc, el: el, domId: null });
        continue;
      }
      if (tag === 'TABLE') {
        if (isIn(el, 'nav') || isIn(el, '.wt-ui')) continue;
        var st = sectionIndexOf(el, h2s);
        var nt = nextCount(st, 'table');
        push({ id: 's' + st + '-t' + nt, kind: 'table', section: st, ordinal: nt, el: el, domId: null });
        continue;
      }
      if (tag === 'OL' || tag === 'UL') {
        if (closest(el, 'nav')) continue;
        if (inReferences(el, refH2)) continue;
        if (isIn(el, '.wt-ui')) continue;
        var ss = sectionIndexOf(el, h2s);
        var ns = nextCount(ss, 'step_list');
        push({ id: 's' + ss + '-s' + ns, kind: 'step_list', section: ss, ordinal: ns, el: el, domId: null });
        continue;
      }
      if (el.classList.contains('demo')) {
        if (isIn(el, 'nav') || isIn(el, '.wt-ui')) continue;
        var sd = sectionIndexOf(el, h2s);
        var nd = nextCount(sd, 'tool');
        push({ id: 's' + sd + '-d' + nd, kind: 'tool', section: sd, ordinal: nd, el: el, domId: el.id || null });
        /* One unit per slider in the demo, so a tool segment can put
           the marker on the slider being moved. Slider units do not
           consume the tool ordinal counter: they carry the input id
           in their own id, so the demo units keep their ordinals. */
        var sliders = el.querySelectorAll('input[type=range]');
        for (var si = 0; si < sliders.length; si++) {
          var sliderEl = sliders[si];
          if (!sliderEl.id) continue;
          push({ id: 's' + sd + '-d-' + sliderEl.id, kind: 'tool', section: sd, ordinal: nd, el: sliderEl, domId: sliderEl.id });
        }
        continue;
      }
      if (el.classList.contains('eq-card')) {
        if (isIn(el, 'nav') || isIn(el, '.wt-ui')) continue;
        var se = sectionIndexOf(el, h2s);
        var ne = nextCount(se, 'equation');
        push({ id: 's' + se + '-e' + ne, kind: 'equation', section: se, ordinal: ne, el: el, domId: el.id || null, cardOrdinal: ne });
        /* The card's lead-in is a prose paragraph the sidecar counts, so
           it is a prose unit with the next prose ordinal in this section,
           taken here before the math lines so it keeps its document
           position. The lead-in may be a div or a p; either form is taken
           here, and the P branch below skips a p.eq-what inside a card,
           so it is counted once. Before this the p form was collected by
           the P branch after the card's lines were pushed as a group, so
           it sat after the lines in the unit list and Previous from it
           stepped to a math line instead of the prose before the card. */
        var what = el.querySelector('.eq-what');
        if (what) {
          var nw = nextCount(se, 'prose');
          push({ id: 's' + se + '-p' + nw, kind: 'prose', section: se, ordinal: nw, el: what, domId: null });
        }
        /* One unit per math line inside the card, so an equation segment
           can point the marker at the line itself instead of the card as
           a whole. The id is deliberately not a manifest id: the manifest
           keys the card (s2-e1) and the eq-why divs (s2-e1-l1), so the
           hash check skips these line units. */
        var cardLines = el.querySelectorAll('.eq-line');
        for (var li = 0; li < cardLines.length; li++) {
          var lineEl = cardLines[li];
          var ln = lineEl.querySelector('.eq-ln');
          var lineNo = ln ? (ln.textContent || '').trim() : String(li + 1);
          push({ id: 's' + se + '-e' + ne + '-line' + lineNo, kind: 'equation', section: se, ordinal: ne, el: lineEl, domId: lineEl.id || null, cardOrdinal: ne, cardDomId: el.id || null, eqLine: lineNo });
        }
        /* One unit per drop-down in the card, holding that equation's
           Intuition, Mathematics and Example. The id is the
           drop-down id itself, so unitsById stays sound if a later
           segment shape ever names it. No specified segment shape
           resolves to an eqdrop unit today. */
        var drops = el.querySelectorAll('.eq-drop');
        for (var di = 0; di < drops.length; di++) {
          var dropEl = drops[di];
          push({ id: dropEl.id || ('s' + se + '-e' + ne + '-drop' + di), kind: 'eqdrop', section: se, ordinal: ne, el: dropEl, domId: dropEl.id || null, cardDomId: el.id || null, equation: dropEl.getAttribute('data-equation') });
        }
        continue;
      }
      if (el.classList.contains('eq-why-part')) {
        if (isIn(el, 'nav') || isIn(el, '.wt-ui')) continue;
        var drop = closest(el, 'div.eq-drop');
        var cardP = closest(el, 'div.eq-card');
        var sweP = sectionIndexOf(el, h2s);
        var cardOrdP = 0;
        if (cardP) {
          var cardsP = Array.prototype.slice.call(document.querySelectorAll('div.eq-card'));
          var inSecP = cardsP.filter(function (c) { return sectionIndexOf(c, h2s) === sweP; });
          cardOrdP = inSecP.indexOf(cardP) + 1;
        }
        var lineP = el.getAttribute('data-eqline') || '';
        var partP = el.getAttribute('data-part') || '';
        var strongsP = el.querySelectorAll('strong');
        var labelsP = [];
        for (var lp = 0; lp < strongsP.length; lp++) labelsP.push((strongsP[lp].textContent || '').trim());
        var labeledP = labelsP.some(function (t) {
          var n = (t || '').replace(/\.\s*$/, '');
          return n === 'Intuition' || n === 'The mathematics' || n === 'Example';
        });
        push({ id: 's' + sweP + '-e' + cardOrdP + '-l' + lineP + '-' + partP, kind: 'eqwhy', section: sweP, ordinal: nextCount(sweP, 'eqwhy'), el: el, domId: el.id || null, cardOrdinal: cardOrdP, eqLine: lineP, part: partP, cardDomId: cardP ? (cardP.id || null) : null, equation: drop ? drop.getAttribute('data-equation') : null, labeled: labeledP, labels: labelsP });
        continue;
      }
      if (el.classList.contains('eq-why')) {
        if (isIn(el, 'nav') || isIn(el, '.wt-ui')) continue;
        var card = closest(el, 'div.eq-card');
        var swe = sectionIndexOf(el, h2s);
        var cardOrd = 0;
        if (card) {
          var cards = Array.prototype.slice.call(document.querySelectorAll('div.eq-card'));
          var inSec = cards.filter(function (c) { return sectionIndexOf(c, h2s) === swe; });
          cardOrd = inSec.indexOf(card) + 1;
        }
        var line = el.getAttribute('data-eqline') || '';
        var strongs = el.querySelectorAll('strong');
        var labels = [];
        for (var li = 0; li < strongs.length; li++) labels.push((strongs[li].textContent || '').trim());
        /* The site writes the labels with a trailing period (Intuition.,
           The mathematics., Example.), so strip it before comparing, or
           every labeled eq-why div is misread as an unlabeled worked
           example, they all share one id, and the paragraphId hash lookup
           can only ever match the last one. */
        var labeled = labels.some(function (t) {
          var n = (t || '').replace(/\.\s*$/, '');
          return n === 'Intuition' || n === 'The mathematics' || n === 'Example';
        });
        var wid = labeled ? ('s' + swe + '-e' + cardOrd + '-l' + line) : ('s' + swe + '-e' + cardOrd + '-worked');
        push({ id: wid, kind: 'eqwhy', section: swe, ordinal: nextCount(swe, 'eqwhy'), el: el, domId: null, cardOrdinal: cardOrd, eqLine: line, labeled: labeled, labels: labels });
        continue;
      }
    }
    return units;
  }

  /* ---------- state ---------- */

  var state = {
    entry: null,
    sidecar: null,
    /* Two-part pages: the active part number (1 or 2) and the array of
       part objects, each carrying its own entry, sidecar, span, button,
       and save state. Single-part pages leave both null and behave
       exactly as today. */
    part: null,
    parts: null,
    slug: null,
    units: [],
    unitsById: {},
    hashes: null,
    hashVerified: false,
    audio: null,
    playing: false,
    loading: false,
    speed: 1.0,
    musicAudio: null,
    musicTrack: MUSIC_DEFAULT_TRACK,
    musicVolume: MUSIC_VOLUME,
    musicSel: null,
    musicVol: null,
    musicVolSheet: null,
    musicPreview: false,
    musicBtn: null,
    dlBtn: null,
    dlBusy: false,
    currentSeg: null,
    /* Dynamic marker anchors (plan 3.2): the segment whose anchor is
       currently displayed, the index of that anchor in the segment's
       anchor list, and the anchor's unit. Null / -1 when no anchor
       is displayed. */
    anchorSeg: null,
    anchorIdx: -1,
    anchorUnit: null,
    currentSection: -1,
    following: true,
    progScroll: false,
    scrollTimer: 0,
    markerEl: null,
    markedEl: null,
    /* Sentence anchors (plan 3.1): the Range currently marked, or null
       when the marker sits on an element. Second marker (plan 4): the
       ring element, its topic target, the segment it came from, and
       its ResizeObserver. */
    markedRange: null,
    /* F-1551: the sentence Range a punct step belongs to, so the
       marker stays on the sentence's line (not the comma's line).
       Null when the marked unit is not a punct step. */
    markedSentenceRange: null,
    /* Reading highlight: the Range being read, whether it is
       currently painted (it clears on pause), and fallback
       overlay boxes where the Highlight API is missing. */
    readingRange: null,
    readingApplied: false,
    readingOverlays: [],
    readingSig: '',
    topicEl: null,
    topicTarget: null,
    topicSeg: null,
    topicObs: null,
    outlinedEl: null,
    resizeObs: null,
    rafId: 0,
    lastTime: 0,
    lastSave: 0,
    tryIt: null,
    tryItFiredAt: -1,
    bar: null,
    barMid: null,
    barMidFill: null,
    barElem: null,
    barPlay: null,
    barBack: null,
    barNext: null,
    stepStops: null,
    liCache: null,
    scrollGen: 0,
    refUnits: {},
    barMinBtn: null,
    barSpeed: null,
    minimized: false,
    row3: null,
    chaptersSheet: null,
    musicSheet: null,
    toolDemo: null,
    toolPlayBtn: null,
    activeEqt: null,
    activeTermLine: null,
    transcriptPanel: null,
    transcriptData: null,
    transcriptLoaded: false,
    validationDone: false,
    savedShown: false,
    savedEl: null,
    barSave: null,
    saveState: 'none',
    saveListenersAdded: false,
    chapterItems: null,
    currentChapterIdx: -1,
    swReg: null,
    firstPlayPending: false,
    /* Generation of the pending first play. A part switch bumps it,
       so a first-play callback started by the outgoing part never
       fires beginFirstPlay for the incoming part. */
    playGen: 0,
    persistRequested: false,
    offlineMsgShown: false,
  };

  /* Saved-position key. Single-part pages keep the legacy key
     wt:pos:<slug>. A two-part page stores one key per part,
     wt:pos:<slug>:part1 and :part2. The old single key is never
     read for a two-part page and is not migrated: a time in the old
     single audio has no meaningful mapping to a part, and the
     Multi-Agent RL single walkthrough was never placed, so no
     reader holds a position under it. */
  function slugKeyFor(part) {
    var base = 'wt:pos:' + (state.slug || '');
    if (part) return base + ':part' + part;
    return base;
  }

  function slugKey() { return slugKeyFor(state.part); }

  /* Every registry entry this page carries: the parts of a two-part
     page, or the single entry. The download and the cached checks
     span all parts, not just the active one. */
  function walkthroughEntries() {
    if (state.parts) return state.parts.map(function (p) { return p.entry; });
    if (state.entry) return [state.entry];
    return [];
  }

  function partByNum(n) {
    if (!state.parts) return null;
    for (var i = 0; i < state.parts.length; i++) if (state.parts[i].part === n) return state.parts[i];
    return null;
  }

  function activePartObj() {
    if (!state.parts || !state.part) return null;
    return partByNum(state.part);
  }

  /* The bar never shows a raw element id, whatever its shape or
     length. A figure reads as Figure N from the number in its
     caption, in either caption shape the site uses (figcaption or
     p.caption, both carrying a .fignum span). A fig-N id names it
     only when no caption does, because the id can be stale against
     a renumbered caption. Position among the page's figures never
     names it: uncaptioned tool figures inflate the count and the
     bar would invent a number the page never prints. With no
     trustworthy number the bar says Figure alone. */
  function figureNameFor(seg, unit) {
    /* The segment's own element names the figure first. The
       resolved unit can be a neighbouring figure when the segment
       element is a demo the enumeration counts as a tool, and its
       caption would name the wrong figure. The unit is the
       fallback for an empty, dangling or uncaptioned element. */
    function captionNumber(el) {
      var figEl = null;
      var node = el;
      while (node && !figEl) {
        if (node.nodeType === 1 && node.tagName === 'FIGURE') figEl = node;
        node = node.parentNode;
      }
      if (!figEl) figEl = el;
      if (!figEl || !figEl.querySelector) return null;
      var cap = figEl.querySelector('.fignum') || figEl.querySelector('figcaption, p.caption');
      var cm = cap && /Figure\s+(\d+)/.exec(cap.textContent || '');
      return cm ? cm[1] : null;
    }
    var n = seg.element && captionNumber(document.getElementById(seg.element));
    if (!n && unit && unit.el) n = captionNumber(unit.el);
    if (n) return 'Figure ' + n;
    var m = /^fig-(\d+)$/.exec(seg.element || '');
    if (m) return 'Figure ' + m[1];
    return 'Figure';
  }

  function elementNameFor(seg, unit) {
    if (!seg) return '';
    var kind = seg.kind || (unit && unit.kind) || '';
    if (kind === 'figure') return figureNameFor(seg, unit);
    if (kind === 'equation' || kind === 'eqwhy' || kind === 'intuition' || kind === 'example') {
      if (/^Equation/.test(seg.element || '')) return seg.element;
      var named = seg.element && document.getElementById(seg.element);
      if (named && named.tagName === 'FIGURE') return figureNameFor(seg, unit);
      return 'Equation';
    }
    if (kind === 'code') return 'Code';
    if (kind === 'table') {
      if (/^Table\s+\d+/.test(seg.element || '')) return seg.element;
      var tm = /(\d+)$/.exec(seg.element || '');
      return tm ? 'Table ' + tm[1] : 'Table';
    }
    if (kind === 'tool') return 'Demo';
    if (kind === 'step_list') return 'Steps';
    /* A section title is the chapter title, and the bar carries no
       chapter title text, so a title segment names nothing here. */
    if (kind === 'section_title' || kind === 'subhead') return '';
    return '';
  }

  /* ---------- service worker: offline playback ---------- */

  var OFFLINE_MSG = 'This walkthrough is not saved on this device yet. Play it once while online and it will be saved for offline listening.';

  /* The audio URL for one registry entry. audioUrl() is the active
     part's audio; the download and the cached checks use this one
     per part. */
  function audioUrlFor(entry) {
    if (!entry) return '';
    try { return new URL(entry.audio, BASE).href; } catch (e) { return ''; }
  }

  function audioUrl() {
    return audioUrlFor(state.entry);
  }

  /* Register wt-sw.js at the site root. Silent failure: a browser
     without service worker support, or a failed registration, plays
     from the network exactly as today. */
  function registerWorker() {
    try {
      if (!('serviceWorker' in navigator)) return;
      state.swReg = navigator.serviceWorker.register(new URL('wt-sw.js', BASE).href, { scope: '/', updateViaCache: 'none' });
      state.swReg.catch(function () { /* silent */ });
      navigator.serviceWorker.addEventListener('message', onWorkerMessage);
      navigator.serviceWorker.addEventListener('controllerchange', function () { askCachedOnInit(); });
    } catch (e) { /* silent */ }
  }

  /* Wait briefly for the worker to control this page before a first
     play, so the first play caches. At most 3 seconds; on timeout, or
     with no registration, play proceeds from the network exactly as
     today. Never blocks the button: the caller waits async. */
  function waitForWorkerReady() {
    if (!state.swReg) return Promise.resolve(false);
    var deadline = Date.now() + 3000;
    return new Promise(function (resolve) {
      var settled = false;
      function done(v) { if (!settled) { settled = true; resolve(v); } }
      function controllerPresent() {
        try { return !!(navigator.serviceWorker && navigator.serviceWorker.controller); } catch (e) { return false; }
      }
      (function poll() {
        if (controllerPresent()) { done(true); return; }
        if (Date.now() >= deadline) { done(false); return; }
        setTimeout(poll, 100);
      })();
      state.swReg.then(function (reg) {
        if (reg && reg.active) return;
        if (navigator.serviceWorker) {
          navigator.serviceWorker.ready.then(function () { /* poll keeps checking */ }, function () { done(false); });
        } else done(false);
      }, function () { done(false); });
    });
  }

  /* Ask the worker whether the current walkthrough is cached. Resolves
     true, false, or null (no worker, or no answer within the timeout).
     No ask ever blocks playback. */
  function askWorkerCached(url, timeoutMs) {
    return new Promise(function (resolve) {
      var done = false;
      function finish(v) { if (!done) { done = true; resolve(v); } }
      var timer = setTimeout(function () { finish(null); }, timeoutMs);
      try {
        if (!('serviceWorker' in navigator) || !navigator.serviceWorker) { clearTimeout(timer); finish(null); return; }
        var target = navigator.serviceWorker.controller;
        if (target) { sendAsk(target); return; }
        navigator.serviceWorker.ready.then(function (reg) {
          if (reg && reg.active) sendAsk(reg.active); else finish(null);
        }, function () { finish(null); });
        function sendAsk(t) {
          try {
            var ch = new MessageChannel();
            ch.port1.onmessage = function (e) {
              clearTimeout(timer);
              finish(e.data && e.data.cached === true);
            };
            t.postMessage({ type: 'wt-cached?', url: url }, [ch.port2]);
          } catch (e) { finish(null); }
        }
      } catch (e) { finish(null); }
    });
  }

  /* Tell the worker this walkthrough is playing, so eviction is
     least-recently-played. Fire and forget. */
  function tellWorkerPlaying() {
    try {
      var url = audioUrl();
      if (!url || !('serviceWorker' in navigator) || !navigator.serviceWorker) return;
      var t = navigator.serviceWorker.controller;
      if (t) t.postMessage({ type: 'wt-playing', url: url });
    } catch (e) { /* silent */ }
  }

  function requestPersistOnce() {
    if (state.persistRequested) return;
    state.persistRequested = true;
    try {
      if (navigator.storage && navigator.storage.persist) {
        var p = navigator.storage.persist();
        if (p && p.catch) p.catch(function () { /* ignored */ });
      }
    } catch (e) { /* ignored */ }
  }

  /* The save line, in the row and in the bar the listener watches
     while listening. 'Saving...' while the worker caches the audio
     on first play, 'Saved on this device' once it reports cached.
     Offline, the saved line also says so, since offline looks
     identical to online otherwise. */
  function saveLineText(base) {
    if (base === 'Saved on this device' && typeof navigator.onLine === 'boolean' && !navigator.onLine) {
      return 'Saved on this device · Offline';
    }
    return base;
  }

  function setSaveLine(text) {
    if (state.savedEl) state.savedEl.textContent = saveLineText(text);
    if (state.barSave) state.barSave.textContent = saveLineText(text);
  }

  function refreshSaveLine() {
    if (state.saveState === 'saved') setSaveLine('Saved on this device');
    else if (state.saveState === 'saving') setSaveLine('Saving...');
  }

  /* The span the save line belongs under: the active part's span
     on a two-part page, the walkthrough span on a single-part page. */
  function activeWtSpan() {
    if (state.parts && state.part) {
      var p = partByNum(state.part);
      if (p && p.span) return p.span;
    }
    return document.querySelector('[data-wt-span="walkthrough"]');
  }

  /* The save state lives on the part object for two-part pages and
     is mirrored into state while the part is active, so the bar
     save line and the row save line both read the active part. */
  function syncSaveStateToPart() {
    var p = activePartObj();
    if (!p) return;
    p.saveState = state.saveState;
    p.savedEl = state.savedEl;
    p.savedShown = state.savedShown;
  }

  function syncSaveStateFromPart() {
    var p = activePartObj();
    if (!p) return;
    state.saveState = p.saveState || 'none';
    state.savedEl = p.savedEl || null;
    state.savedShown = !!p.savedShown;
  }

  function showSavingIndicator() {
    if (!state.entry || state.saveState === 'saved') return;
    state.saveState = 'saving';
    /* F-1552: no save line in the top card (see showSavedIndicator).
       The state is still tracked and the bottom bar still shows it. */
    setSaveLine('Saving...');
    syncSaveStateToPart();
  }

  function showSavedIndicator() {
    if (!state.entry) return;
    state.savedShown = true;
    state.saveState = 'saved';
    /* F-1552: no "Saved on this device" line in the top card. The
       save state is still tracked and the bottom bar (state.barSave)
       still shows it; only the row line is gone. */
    setSaveLine('Saved on this device');
    requestPersistOnce();
    syncSaveStateToPart();
  }

  /* The saved line under one part's span, for a part confirmed
     cached independently of the active part (after a download that
     cached both parts, or the init cached check). The bar save line
     is left alone unless this is the active part: the bar shows the
     active part only. */
  function showSavedIndicatorFor(partObj) {
    if (!partObj) { showSavedIndicator(); return; }
    partObj.savedShown = true;
    partObj.saveState = 'saved';
    /* F-1552: no "Saved on this device" line in the top card (see
       showSavedIndicator). The state is still tracked and the
       bottom bar still shows it. */
    requestPersistOnce();
    if (activePartObj() === partObj) {
      state.savedShown = true;
      state.saveState = 'saved';
      refreshSaveLine();
    }
  }

  function onWorkerMessage(e) {
    var data = e.data || {};
    if (data.type !== 'wt-cached') return;
    if (state.parts) {
      var hit = false;
      state.parts.forEach(function (p) {
        if (data.url === audioUrlFor(p.entry)) { showSavedIndicatorFor(p); hit = true; }
      });
      if (hit) refreshDownloadState();
      return;
    }
    if (data.url === audioUrl()) {
      showSavedIndicator();
      refreshDownloadState();
    }
  }

  function askCachedOnInit() {
    if (state.parts) {
      state.parts.forEach(function (p) {
        askWorkerCached(audioUrlFor(p.entry), 3000).then(function (cached) {
          if (cached === true) showSavedIndicatorFor(p);
        });
      });
      return;
    }
    if (!state.entry) return;
    askWorkerCached(audioUrl(), 3000).then(function (cached) {
      if (cached === true) showSavedIndicator();
    });
  }

  function showOfflineNotSaved() {
    var span = activeWtSpan();
    if (!span) return;
    /* Nothing plays in this state, so the bar reads Play at 0:00,
       never Pause. */
    if (state.barPlay && !state.audio) state.barPlay.textContent = 'Play';
    if (state.offlineMsgShown) return;
    var m = document.createElement('div');
    m.className = 'pc-msg';
    m.textContent = OFFLINE_MSG;
    span.appendChild(m);
    state.offlineMsgShown = true;
  }

  /* ---------- row and spans (plan section 1) ---------- */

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
     already out of view, it fires at once. */
  function removeSpanDeferred(span) {
    if (!span || !span.parentNode) return;
    var row = span.parentNode;
    var r = row.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) { removeSpanNow(span); return; }
    var onScroll = function () {
      var r2 = row.getBoundingClientRect();
      if (r2.bottom < 0 || r2.top > window.innerHeight) {
        window.removeEventListener('scroll', onScroll);
        removeSpanNow(span);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* This player owns only the walkthrough span. It never creates the
     podcast or NotebookLM spans; the podcast player owns those and
     creates them when it runs. Creating the podcast span here left an
     empty 60px span on pages with no podcast episode. The span goes
     after the podcast span when one is there, else before the
     NotebookLM span, else on its own. */
  /* The row and the walkthrough span, or one span per part on a
     multi-part page. Part 1 keeps the walkthrough span, part 2
     keeps walkthrough-part2, parts 3 and up get walkthrough-partN;
     each span goes right after the previous part span, so the order
     stays podcast, walkthrough, walkthrough-part2,
     walkthrough-part3, ..., music, download, NotebookLM. On a
     multi-part page every span is sized from the part worst case:
     the part labels are longer than the single-part worst case, and
     the podcast player may already have sized the first span from
     the shorter one. */
  function ensureRow(entry) {
    var row = document.querySelector('.pc-row');
    if (!row) {
      var h1 = document.querySelector('h1');
      if (!h1) return null;
      row = document.createElement('div');
      row.className = 'pc-row';
      var a = anchorAfter(h1);
      a.parentNode.insertBefore(row, a.nextSibling);
    }
    var wtSpan = findSpan(row, 'walkthrough');
    var justCreated = false;
    if (!wtSpan) {
      wtSpan = makeSpan('walkthrough');
      var pcSpan = findSpan(row, 'podcast');
      var nbSpan = findSpan(row, 'notebooklm');
      if (pcSpan && pcSpan.nextSibling) row.insertBefore(wtSpan, pcSpan.nextSibling);
      else if (pcSpan) row.appendChild(wtSpan);
      else if (nbSpan) row.insertBefore(wtSpan, nbSpan);
      else row.appendChild(wtSpan);
      justCreated = true;
    }
    /* One span per part: part 1 is the walkthrough span above,
       part 2 keeps walkthrough-part2, parts 3 and up get
       walkthrough-partN. Each span goes right after the previous
       part span. A span already in the row is reused; a missing one
       is created. */
    var multiPart = !!(entry && entry.parts);
    var wtSpans = [wtSpan];
    if (multiPart) {
      for (var n = 2; n <= entry.parts.length; n++) {
        var kind = 'walkthrough-part' + n;
        var sp = findSpan(row, kind);
        if (!sp) {
          sp = makeSpan(kind);
          var prev = wtSpans[wtSpans.length - 1];
          if (prev.nextSibling) row.insertBefore(sp, prev.nextSibling);
          else row.appendChild(sp);
        }
        wtSpans.push(sp);
      }
    }
    /* Size only the spans this player owns, so a taken-over row is still
       sized from worst-case content. */
    var worst = multiPart ? WORST_WALKTHROUGH_PART : WORST_WALKTHROUGH;
    if (!wtSpan.style.minWidth || multiPart) sizeSpan(wtSpan, worst, row);
    for (var s = 1; s < wtSpans.length; s++) sizeSpan(wtSpans[s], worst, row);
    if (justCreated) {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          if (!state.validationDone) {
            sizeSpan(wtSpan, worst, row);
            for (var s2 = 1; s2 < wtSpans.length; s2++) sizeSpan(wtSpans[s2], worst, row);
          }
        });
      }
    }
    return { row: row, wtSpan: wtSpan, wtSpans: wtSpans };
  }

  /* ---------- validation (plan sections 1 and 5) ---------- */

  function fetchOnce(url, opts, timeoutMs) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, timeoutMs);
    var o = opts || {};
    o.signal = ctrl.signal;
    return fetch(url, o).then(function (res) {
      clearTimeout(timer);
      return res;
    }).catch(function (e) {
      clearTimeout(timer);
      throw e;
    });
  }

  /* One retry per gate, whether the retry follows a transient failure or
     a budget abort. A late response from the aborted attempt is ignored. */
  function fetchWithRetry(url, opts, budgetMs) {
    var attempt = 0;
    function tryOnce() {
      attempt++;
      return fetchOnce(url, opts, budgetMs).then(function (res) {
        if (!res.ok) {
          if (attempt < 2) return tryOnce();
          throw new Error('fetch failed with status ' + res.status);
        }
        return res;
      }).catch(function (e) {
        if (attempt < 2) return tryOnce();
        throw e;
      });
    }
    return tryOnce();
  }

  function validateSidecar(entry) {
    var url;
    try { url = new URL(entry.sidecar, BASE).href; } catch (e) { return Promise.reject(new Error('bad sidecar path')); }
    /* No-store: a service-worker cached sidecar must not mask a
       validation failure or hang the retry; the gate reads live. */
    return fetchWithRetry(url, { cache: 'no-store' }, SIDE_GATE_MS).then(function (res) { return res.json(); }).then(function (sc) {
      if (!sc || typeof sc !== 'object') throw new Error('invalid sidecar');
      if (sc.formatVersion !== FORMAT_VERSION || entry.formatVersion !== FORMAT_VERSION) throw new Error('format version mismatch');
      if (typeof sc.totalSeconds !== 'number' || sc.totalSeconds > MAX_TOTAL_SECS) throw new Error('walkthrough over the 72 minute bound');
      if (!Array.isArray(sc.segments) || !sc.segments.length) throw new Error('sidecar has no segments');
      if (!Array.isArray(sc.paragraphs) && !Array.isArray(sc.paragraphManifest)) throw new Error('sidecar has no paragraph manifest');
      if (typeof sc.audioFingerprint !== 'string' || !sc.audioFingerprint) throw new Error('sidecar has no audio fingerprint');
      /* Fingerprint mismatch never hides a walkthrough (Ramin, 2026-12-16).
         A moved page or a stale registry fingerprint is a maintenance
         signal, not a reason to take the audio away from the reader.
         Warn and play; markers resolve against the current page. */
      if (typeof sc.sourceFingerprint !== 'string' || sc.sourceFingerprint !== entry.fingerprint) {
        console.warn('Walkthrough sidecar fingerprint does not match the registry; playing anyway.');
      }
      return sc;
    });
  }

  function validationFailed(row, wtSpan, reason) {
    console.warn('Walkthrough hidden: ' + reason);
    if (row) row.setAttribute('data-wt-failed', reason);
    /* Fingerprint mismatch never reaches here: it warns and plays
       (Ramin, 2026-12-16). Remaining failures are structural (bad
       sidecar, fetch failure, timeout) and stay deferred, so a
       transient failure never causes a layout shift while the
       reader is looking at the row. */
    removeSpanDeferred(wtSpan);
  }

  /* ---------- fingerprint precompute (plan section 4) ---------- */

  function scanHasUnrenderedMath() {
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.kind === 'code') continue;
      var text = fingerprintInput(u.el, u.kind);
      if (text.indexOf('\\(') >= 0 || text.indexOf('\\[') >= 0) return true;
    }
    return false;
  }

  function precomputeHashes(verify) {
    var manifest = state.sidecar.paragraphs || state.sidecar.paragraphManifest || [];
    var byId = {};
    for (var i = 0; i < manifest.length; i++) byId[manifest[i].id] = manifest[i];
    var jobs = state.units.map(function (u) {
      return fingerprintHash(u.el, u.kind).then(function (h) { return { unit: u, hash: h }; });
    });
    return Promise.all(jobs).then(function (pairs) {
      /* Occurrence-aware hash keying: unlabeled eq-why divs on one
         card share a worked id, so a map keyed by id alone keeps
         only the last div's hash and the earlier divs can never
         hash-resolve. Each unit carries its own hash, and the map
         keeps every occurrence's hash in page order. */
      var map = {};
      for (var i = 0; i < pairs.length; i++) {
        pairs[i].unit.hash = pairs[i].hash;
        if (!map[pairs[i].unit.id]) map[pairs[i].unit.id] = [];
        map[pairs[i].unit.id].push(pairs[i].hash);
      }
      state.hashes = map;
      /* Fingerprint inputs cached pre-hash may predate KaTeX
         rendering; drop them so text matching re-reads rendered
         text. Then the loud check: every segment-referenced
         manifest hash must match an enumerated unit in its section,
         or the builder and player fingerprint definitions disagree
         and the marker would silently null. Name every such row. */
      for (var ci = 0; ci < state.units.length; ci++) {
        delete state.units[ci]._fpText;
        delete state.units[ci]._fpWords;
      }
      var referenced = {};
      var segs0 = state.sidecar.segments || [];
      for (var si = 0; si < segs0.length; si++) {
        if (segs0[si].paragraphId) referenced[segs0[si].paragraphId] = true;
        var anchors0 = segs0[si].sentenceAnchors || [];
        for (var ai0 = 0; ai0 < anchors0.length; ai0++) {
          if (anchors0[ai0].paragraphId) referenced[anchors0[ai0].paragraphId] = true;
        }
      }
      for (var mi = 0; mi < manifest.length; mi++) {
        var row = manifest[mi];
        if (!referenced[row.id] || !row.hash) continue;
        if (!searchByHash(typeof row.section === 'number' ? row.section : 0, row.hash, row.ordinal)) {
          warnFpOnce('hash:' + row.id, 'segment-referenced manifest hash for ' + row.id +
            ' matches no enumerated unit; builder and player fingerprint definitions disagree.');
        }
      }
      /* Resolution now prefers the hash, so a step list built before the
         hashes were ready (from id fallbacks) is stale; rebuild it on
         next use. */
      state.stepStops = null;
      state.liCache = null;
      if (!verify) return;
      state.hashVerified = true;
      var seg = state.currentSeg;
      if (seg) {
        /* The hash check names the paragraph's own unit, the list
           itself, not the one item the marker points at. */
        var unit = resolveSegmentBase(seg);
        if (unit) {
          /* The segment names its paragraph; the resolved unit's text
             must match that paragraph's manifest hash, not the hash of
             whatever id the unit happens to carry, or a correctly
             hash-resolved marker is cleared here. */
          var entry = seg.paragraphId ? byId[seg.paragraphId] : byId[unit.id];
          var expected = entry && entry.hash;
          if (expected && unit.hash !== expected) {
            var fixed = searchByHash(entry && typeof entry.section === 'number' ? entry.section : seg.sectionIndex, expected, unit.ordinal);
            if (fixed) placeMarker(fixed);
            /* Hash mismatch from builder/player fingerprint
               disagreement: the resolved unit still matches the
               manifest text, so keep the marker there instead of
               clearing it for a reader paused at hash-ready. */
            else if (entry && fpMatchesUnit(entry, unit, true)) placeMarker(unit);
            else clearMarker();
          }
        }
      }
    });
  }

  function startPrecompute() {
    var startedAt = Date.now();
    var forced = false;
    function run(verify) {
      precomputeHashes(verify).catch(function () { /* ordinal lookup continues */ });
    }
    function check() {
      if (!scanHasUnrenderedMath()) { run(true); return true; }
      return false;
    }
    if (check()) return;
    var obs = new MutationObserver(function () {
      if (check()) { obs.disconnect(); }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    setTimeout(function () {
      if (state.hashes) return;
      obs.disconnect();
      forced = true;
      console.warn('Walkthrough: unrendered math delimiters remain after 5 seconds, hashing text as it stands without verification.');
      run(false);
      var obs2 = new MutationObserver(function () {
        if (!scanHasUnrenderedMath()) {
          obs2.disconnect();
          run(true);
        }
      });
      obs2.observe(document.body, { childList: true, subtree: true, characterData: true });
    }, 5000);
  }

  function searchByHash(sectionIndex, hash, expectedOrdinal) {
    var best = null;
    var bestDist = Infinity;
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.section !== sectionIndex) continue;
      if (state.hashes && u.hash === hash) {
        var d = Math.abs(u.ordinal - expectedOrdinal);
        if (d < bestDist) { bestDist = d; best = u; }
      }
    }
    return best;
  }

  /* ---------- segment resolution and the marker (plan section 3) ---------- */

  /* Page section of an element: the number of h2 headings before it.
     Section 0 is the intro before the first h2. */
  function pageSectionOf(el) {
    var h2s = document.querySelectorAll('h2');
    var sec = 0;
    for (var i = 0; i < h2s.length; i++) {
      if (h2s[i].compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) sec = i + 1;
      else break;
    }
    return sec;
  }

  /* The scanned unit for an element, or a memoized reference unit when the
     element is not a scanned readable unit. Reference units are not added
     to state.units: they are identified by the sidecar, not by the page
     scan, so the hash check and the unit enumeration never see them. The
     marker, the scroll and the bar name all work from the unit's element. */
  function unitForElement(el, kind, section, ordinal) {
    if (!el) return null;
    for (var i = 0; i < state.units.length; i++) if (state.units[i].el === el) return state.units[i];
    if (!state.refUnitsByEl) state.refUnitsByEl = new WeakMap();
    var byEl = state.refUnitsByEl.get(el);
    if (byEl && byEl.kind === (kind || '')) return byEl;
    var key = (kind || '') + '|' + el.tagName + '|' + (el.className || '') + '|' + section + '|' + ordinal;
    var cached = state.refUnits[key];
    if (cached && cached.el === el) return cached;
    var unit = { id: 'ref-' + (kind || 'unit') + '-' + section + '-' + ordinal, kind: kind || '', section: section, ordinal: ordinal, el: el, domId: el.id || null };
    if (cached) unit.id += '-' + (state.refUnitSeq = (state.refUnitSeq || 0) + 1);
    else state.refUnits[key] = unit;
    state.refUnitsByEl.set(el, unit);
    return unit;
  }

  /* Resolve a segment's elementRef. The transcript carries elementRef on
     units the page gives no id to, with the field names the transcript
     updater writes: an equation unit carries {card, line}, a figure or
     other unit carries {class, section, ordinal}. This is the fallback
     for units that carry no domId; the domId lookup in resolveSegment
     still runs first. */

  /* The .eq-line elements of one logical equation line. A long line is
     split into visual fragments that share one data-eqline value, so
     line N is the Nth distinct data-eqline value in the card, never
     lines[N - 1] over the fragments: that lands line 2 on the second
     fragment of line 1 whenever line 1 wraps. A card whose lines carry
     no data-eqline keeps the plain index. */
  function eqLineFragments(cardEl, lineNo) {
    var lines = cardEl.querySelectorAll('.eq-line');
    var groups = [], seen = {};
    for (var i = 0; i < lines.length; i++) {
      var v = lines[i].getAttribute('data-eqline');
      if (v === null || v === '') continue;
      if (!seen[v]) { seen[v] = []; groups.push(seen[v]); }
      seen[v].push(lines[i]);
    }
    var group = groups[Number(lineNo) - 1];
    if (group && group.length) return group;
    var single = lines[Number(lineNo) - 1];
    return single ? [single] : [];
  }

  function resolveElementRef(seg) {
    var ref = seg.elementRef;
    if (!ref) return null;
    /* A term walk names one term occurrence in one equation: the
       [data-k] span inside the named card. The key is selector-safe,
       every part slugified, so the attribute selector needs no
       escaping. A term with no span in the named card resolves to
       null, never to the wrong element. The unit id is the stable
       ref-term id unitForElement builds from the key. */
    if (ref.card && ref.equation && typeof ref.term !== 'undefined') {
      var tcard = document.getElementById(ref.card);
      if (!tcard) return null;
      var span = null;
      /* The same term key can occur on several lines of one card
         (phi prime on line 1 and line 5): a reference that names its
         line resolves inside that line's fragments first, never to
         the first occurrence in the card. */
      if (typeof ref.line !== 'undefined') {
        var termFragments = eqLineFragments(tcard, ref.line);
        for (var tf = 0; tf < termFragments.length && !span; tf++) {
          span = termFragments[tf].querySelector('[data-k="' + ref.term + '"]');
        }
      }
      if (!span) span = tcard.querySelector('[data-k="' + ref.term + '"]');
      if (!span) return null;
      var tunit = unitForElement(span, 'term', seg.sectionIndex, ref.term);
      tunit.cardDomId = ref.card;
      tunit.equation = ref.equation;
      return tunit;
    }
    /* A diagram part names one element inside one figure. A part with
       no element in the named figure resolves to null, never to the
       whole figure. */
    if (ref.figure && ref.part) {
      var fig = document.getElementById(ref.figure);
      if (!fig) return null;
      var partEl = fig.querySelector('[id="' + ref.part + '"]');
      if (!partEl) return null;
      var punit = unitForElement(partEl, 'figure-part', seg.sectionIndex, ref.part);
      punit.figureDomId = ref.figure;
      punit.part = ref.part;
      return punit;
    }
    /* A drop-down named by card plus equation, with no line and no
       card ordinal on the segment. A fallback only: no specified
       segment shape reaches it, because claim segments resolve
       through resolveEqLine first and term segments through the term
       branch above. A claim whose eqLine matches no line unit never
       falls back here. */
    if (ref.card && ref.equation && typeof ref.term === 'undefined' && typeof seg.eqLine === 'undefined' && typeof seg.cardOrdinal === 'undefined') {
      var drop = document.getElementById(ref.card + '-' + ref.equation + '-drop');
      if (!drop) return null;
      var dunit = unitForElement(drop, 'eqdrop', seg.sectionIndex, ref.equation);
      dunit.cardDomId = ref.card;
      dunit.equation = ref.equation;
      return dunit;
    }
    if (ref.card && typeof ref.line !== 'undefined') {
      var card = document.getElementById(ref.card);
      if (!card) return null;
      var fragments = eqLineFragments(card, ref.line);
      if (!fragments.length) return null;
      return unitForElement(fragments[0], 'equation', seg.sectionIndex, ref.line);
    }
    if (ref.class && typeof ref.section !== 'undefined' && typeof ref.ordinal !== 'undefined') {
      var els = document.getElementsByClassName(ref.class);
      var inSection = [];
      for (var i = 0; i < els.length; i++) if (pageSectionOf(els[i]) === ref.section) inSection.push(els[i]);
      var pool = inSection.length ? inSection : els;
      var el = pool[Number(ref.ordinal) - 1];
      if (!el) return null;
      return unitForElement(el, seg.kind || '', ref.section, ref.ordinal);
    }
    return null;
  }

  /* Find the math line unit an equation segment names. The segment names
     the line by the card id plus the line number, by a synthesized
     card-l-N id, or, if the line itself ever carries an id, by that id.
     Returns null when the segment does not name a line, so the caller
     falls back to the card unit. */
  function resolveEqLine(seg) {
    var lines = state.units.filter(function (u) { return u.kind === 'equation' && typeof u.eqLine !== 'undefined'; });
    if (!lines.length) return null;
    var i, u;
    /* The domId matches below are skipped when domId_missing is set: a
       unit with the gate set must never resolve by domId even if a domId
       value is present. The section, cardOrdinal and eqLine match after
       this block uses no domId, so it still runs. */
    if (seg.domId && !seg.domId_missing) {
      for (i = 0; i < lines.length; i++) if (lines[i].domId === seg.domId) return lines[i];
      if (typeof seg.eqLine !== 'undefined') {
        for (i = 0; i < lines.length; i++) if (lines[i].cardDomId === seg.domId && String(lines[i].eqLine) === String(seg.eqLine)) return lines[i];
      }
      var m = /^(.+)-l(\d+)$/.exec(seg.domId);
      if (m) {
        for (i = 0; i < lines.length; i++) if (lines[i].cardDomId === m[1] && String(lines[i].eqLine) === m[2]) return lines[i];
      }
      /* The first-line-of-the-card fallback applies only when the
         segment names a line, that is when seg.eqLine is defined or
         the domId matches the -lN pattern. A segment naming only the
         card, the group talk, falls through to the domId lookup in
         resolveSegmentBase, which returns the card unit, so the
         marker sits on the whole card instead of its first line. */
      if (typeof seg.eqLine !== 'undefined' || /^(.+)-l(\d+)$/.test(seg.domId)) {
        for (i = 0; i < lines.length; i++) if (lines[i].cardDomId === seg.domId) return lines[i];
      }
    }
    if (typeof seg.eqLine !== 'undefined' && typeof seg.cardOrdinal === 'number') {
      for (i = 0; i < lines.length; i++) {
        u = lines[i];
        if (u.section === seg.sectionIndex && u.cardOrdinal === seg.cardOrdinal && String(u.eqLine) === String(seg.eqLine)) return u;
      }
    }
    return null;
  }

  /* A segment can name a prose paragraph by an id this player never built:
     the sidecar counts a paragraph this player skips (inside a figure, a
     tool or a table), so the ids after it are shifted and the named id
     matches no unit here. The paragraph's hash still names it, so resolve
     by hash. This keeps the marker and the step buttons on the right
     paragraph, including the last one. */
  /* The sidecar's paragraph manifest entry for an id, or null. */
  function manifestEntry(paragraphId) {
    if (!state.sidecar) return null;
    var manifest = state.sidecar.paragraphs || state.sidecar.paragraphManifest || [];
    for (var i = 0; i < manifest.length; i++) {
      if (manifest[i].id === paragraphId) return manifest[i];
    }
    return null;
  }

  function resolveByParagraphHash(seg) {
    if (!seg.paragraphId || !state.sidecar || !state.hashes) return null;
    var entry = manifestEntry(seg.paragraphId);
    if (!entry || !entry.hash) return null;
    /* The manifest row names the paragraph's own section. A recap
       segment can sit in a later section while naming an earlier
       paragraph, so searching the segment's section would miss the
       paragraph it names. */
    return searchByHash(typeof entry.section === 'number' ? entry.section : seg.sectionIndex, entry.hash, entry.ordinal);
  }

  /* Manifest text match, the shared fingerprint definition applied to
     text instead of hash. The manifest fp is the first 64 characters
     of the builder's fingerprint input for the paragraph. A builder
     that hashed entity-encoded HTML (&#8220; for a curly quote, &lt;
     for an angle bracket) produces a hash no decoded unit can match,
     so the hash guard returned null and the marker vanished once
     hashes were ready, and before hashes were ready the positional
     id named the wrong paragraph after any enumeration shift. The
     fp text, entity-decoded and normalized the same way, still
     names the paragraph: a unit whose fingerprint input starts with
     it is that paragraph, occurrence-aware by content. This is the
     pre-hash resolution and the hash-mismatch fallback, generic for
     every page. The builder must still hash decoded text with this
     same fingerprintInput; a mismatch is warned loudly below, never
     silently nulled. */
  var fpWarned = {};
  function warnFpOnce(key, msg) {
    if (fpWarned[key]) return;
    fpWarned[key] = true;
    console.warn('Walkthrough: ' + msg);
  }
  function decodeEntities(text) {
    var ta = document.createElement('textarea');
    ta.innerHTML = text || '';
    return ta.value;
  }
  function manifestFpText(entry) {
    if (!entry || !entry.fp) return '';
    /* Resolution runs every animation frame, so the decoded fp is
       memoized on the manifest row: decoding creates a textarea,
       and a section scan must not create one per unit per frame. */
    if (typeof entry._fpDecoded === 'string') return entry._fpDecoded;
    /* fp is truncated at 64 characters, possibly mid-entity: drop a
       trailing partial entity before decoding, then compare on a
       prefix short enough to survive the truncation. */
    var fp = String(entry.fp).replace(/&[#a-zA-Z0-9]*$/, '');
    entry._fpDecoded = normalizeText(decodeEntities(fp));
    return entry._fpDecoded;
  }
  function unitFpText(u) {
    if (typeof u._fpText === 'string') return u._fpText;
    u._fpText = fingerprintInput(u.el, u.kind);
    return u._fpText;
  }
  function fpMatchesUnit(entry, u, loose) {
    var fp = manifestFpText(entry);
    if (fp.length < 12) return false;
    var text = unitFpText(u);
    var n = Math.min(fp.length, 48);
    if (text.slice(0, n) === fp.slice(0, n)) return true;
    if (!loose) return false;
    /* Builder variants drop inline variables the player keeps
       ("a longer keeps" for "a longer K keeps", "An -step" for
       "An n-step"): the fp words still appear in order at the
       start of the unit text. Require every fp word, in order,
       inside the opening stretch, so a shifted neighbour with
       different words never matches. */
    /* fp is a truncated prefix, so its last word may be cut in
       half: drop it before matching. */
    if (!entry._fpWords) {
      entry._fpWords = fp.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
      entry._fpWords.pop();
    }
    var fpWords = entry._fpWords;
    if (fpWords.length < 6) return false;
    if (!u._fpWords) {
      u._fpWords = text.slice(0, 220).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    }
    var words = u._fpWords;
    var wi = 0;
    for (var i = 0; i < words.length && wi < fpWords.length; i++) {
      if (words[i] === fpWords[wi]) wi++;
    }
    return wi === fpWords.length;
  }
  function resolveByManifestText(seg) {
    if (!seg.paragraphId || !state.sidecar) return null;
    var entry = manifestEntry(seg.paragraphId);
    if (!entry || !entry.fp) return null;
    var section = typeof entry.section === 'number' ? entry.section : seg.sectionIndex;
    /* Exact prefix first; the loose word-order match only when no
       unit matches exactly, so a neighbour sharing the opening
       words never beats the paragraph itself. */
    for (var pass = 0; pass < 2; pass++) {
      var best = null;
      var bestDist = Infinity;
      for (var i = 0; i < state.units.length; i++) {
        var u = state.units[i];
        if (u.section !== section) continue;
        if (!fpMatchesUnit(entry, u, pass === 1)) continue;
        var d = Math.abs(u.ordinal - (entry.ordinal || 0));
        if (d < bestDist) { bestDist = d; best = u; }
      }
      if (best) return best;
    }
    return null;
  }

  /* A sentence anchor may carry an optional paragraphId naming a
     different block than the segment paragraphId: one timed segment
     can read a section title, a prose paragraph, a subhead, and the
     next paragraph in order, or walk from prose into a code block.
     The anchor paragraphId resolves by the same hash, manifest text,
     and guarded id order as a segment paragraphId, so a shifted
     positional id never names the wrong block. Anchors without a
     paragraphId keep the segment block, exactly as before. Returns
     null when the named block cannot resolve, and the caller keeps
     the previous marker target instead of guessing. */
  function resolveAnchorParagraph(seg, paragraphId) {
    if (!paragraphId) return null;
    var probe = { paragraphId: paragraphId, sectionIndex: seg.sectionIndex };
    var byHash = resolveByParagraphHash(probe);
    if (byHash) return byHash;
    if (!state.hashes) {
      var byText = resolveByManifestText(probe);
      if (byText) return byText;
    }
    var byId = state.unitsById[paragraphId];
    if (byId) {
      if (state.hashes) {
        var entry = manifestEntry(paragraphId);
        if (entry && entry.hash && byId.hash !== entry.hash) {
          return resolveByManifestText(probe);
        }
      }
      return byId;
    }
    return resolveByManifestText(probe);
  }

  /* F-1435 fallback for a term segment whose own reference does not
     name a rendered term span. Legacy sidecars carry three shapes:
     a proper {card, equation, term} reference, a {card, line}
     reference, and no reference at all. The first resolves to the
     term span and the second to its equation line in
     resolveElementRef. The third used to resolve to nothing, so
     placeMarker cleared the marker for the whole term talk even
     though the neighbouring segments name the equation being
     walked. The fallback never guesses which term is being talked
     about: it places the marker on the equation line the segment
     belongs to, derived from its own card reference when it has
     one, else from the nearest neighbouring non-term segment that
     resolves inside an equation card. A proper reference whose
     span has not rendered yet falls back the same way instead of
     vanishing. */
  function termFallbackUnit(seg) {
    function lineUnit(cardEl, lineEl) {
      if (!cardEl) return null;
      if (!lineEl) {
        var lines = cardEl.querySelectorAll('.eq-line');
        lineEl = lines.length ? lines[0] : null;
      }
      if (!lineEl) {
        var cardUnit = unitForElement(cardEl, 'card', seg.sectionIndex, cardEl.id || 'card');
        cardUnit.cardDomId = cardEl.id || null;
        cardUnit.linesRegion = true;
        return cardUnit;
      }
      var unit = unitForElement(lineEl, 'equation', seg.sectionIndex, lineEl.getAttribute('data-eqline') || 'line');
      unit.cardDomId = cardEl.id || null;
      if (seg.elementRef && seg.elementRef.equation) unit.equation = seg.elementRef.equation;
      return unit;
    }
    function unitFromCard(cardEl) {
      if (!cardEl) return null;
      var ref = seg.elementRef || {};
      var lines = cardEl.querySelectorAll('.eq-line');
      if (typeof ref.line !== 'undefined') {
        var fragments = eqLineFragments(cardEl, ref.line);
        if (fragments.length) return lineUnit(cardEl, fragments[0]);
      }
      if (ref.equation) {
        for (var i = 0; i < lines.length; i++) {
          if (lines[i].getAttribute('data-equation') === ref.equation) return lineUnit(cardEl, lines[i]);
        }
      }
      return lineUnit(cardEl, null);
    }
    var ref = seg.elementRef || {};
    if (ref.card) {
      var named = unitFromCard(document.getElementById(ref.card));
      if (named) return named;
    }
    if (!state.sidecar || !state.sidecar.segments) return null;
    var segs = state.sidecar.segments;
    var idx = segs.indexOf(seg);
    if (idx < 0) return null;
    for (var d = 1; d <= 8; d++) {
      var order = [idx + d, idx - d];
      for (var o = 0; o < order.length; o++) {
        var nseg = segs[order[o]];
        if (!nseg || nseg.kind === 'term') continue;
        var nunit = resolveSegmentBase(nseg);
        if (!nunit || !nunit.el) continue;
        var cardEl = null;
        var n = nunit.el;
        while (n) {
          if (n.classList && n.classList.contains('eq-card')) { cardEl = n; break; }
          n = n.parentNode;
        }
        if (!cardEl && nunit.cardDomId) cardEl = document.getElementById(nunit.cardDomId);
        if (!cardEl) continue;
        var lineEl = null;
        var m = nunit.el;
        while (m && m !== cardEl) {
          if (m.classList && m.classList.contains('eq-line')) { lineEl = m; break; }
          m = m.parentNode;
        }
        if (!lineEl && nunit.el.getAttribute) {
          var lineNo = nunit.el.getAttribute('data-eqline');
          if (lineNo !== null && lineNo !== '') {
            var cardLines = cardEl.querySelectorAll('.eq-line');
            for (var j = 0; j < cardLines.length; j++) {
              if (cardLines[j].getAttribute('data-eqline') === lineNo) { lineEl = cardLines[j]; break; }
            }
          }
        }
        return lineUnit(cardEl, lineEl);
      }
    }
    return null;
  }

  /* Resolution order, per the identification standard: a domId first,
     where the unit carries one and domId_missing is not set; then the
     elementRef fallback; then the ordinal fallback. A unit with
     domId_missing set must never resolve by domId even if a domId value
     is present; it goes straight to the elementRef fallback. The
     paragraph_id values on transcript units are transcript-side labels,
     not page ids, and the player never queries the DOM for them. */
  function resolveSegmentBase(seg) {
    if (!seg) return null;
    /* A term segment talks about a term in an equation, even when
       a legacy sidecar also carries the paragraphId of the prose
       around it: resolving the paragraph first parked the marker
       on a figure paragraph while the equation sat unmarked
       below. The term reference, or its equation-line fallback,
       wins; the paragraph remains the last resort when neither
       resolves. */
    if (seg.kind === 'term') {
      var termUnit = resolveElementRef(seg) || termFallbackUnit(seg);
      if (termUnit) return termUnit;
    }
    if (seg.paragraphId) {
      /* The hash names the paragraph text itself, so it is tried first
         when it is ready: the id is a positional label that shifts when
         the sidecar counts a paragraph this player never builds, and an
         id match after such a shift names the wrong paragraph. Before
         the hashes are ready the hash lookup returns null and the id
         lookup below is the best effort, as before. */
      var byHash = resolveByParagraphHash(seg);
      if (byHash) return byHash;
      if (!state.hashes) {
        /* Pre-hash window: the positional id shifts whenever the
           sidecar counts a paragraph this player enumerates
           differently, and unlabeled eq-why ids collapse to one
           shared worked id. The manifest fp text names the
           paragraph by content, so it resolves occurrence-aware
           before the hashes land, closing the window instead of
           marking the wrong paragraph until they do. */
        var byText = resolveByManifestText(seg);
        if (byText) return byText;
      }
      var byId = state.unitsById[seg.paragraphId];
      if (byId) {
        /* The hashes are ready, no unit's text matched, and the id
           match's text disagrees with the manifest entry for this
           paragraph: the ids are shifted and the id match is the wrong
           paragraph. A domId names one element on the page, so it is
           still safe: fall through to the domId lookup. With no domId,
           or when the domId names nothing, point at nothing rather
           than at the wrong paragraph. */
        if (state.hashes) {
          var entry = manifestEntry(seg.paragraphId);
          if (entry && entry.hash && byId.hash !== entry.hash) {
            /* Builder/player fingerprint disagreement, for example a
               manifest hash over entity-encoded HTML: the hash
               search found nothing, but the manifest fp text still
               names the paragraph. Resolve by text across the
               section, exact prefix before loose word order, so a
               loose match on the positional id unit never beats an
               exact match elsewhere. Warn loudly; the sidecar
               rebuild must hash decoded text with the shared
               fingerprintInput. */
            var byText2 = resolveByManifestText(seg);
            if (byText2) {
              warnFpOnce(seg.paragraphId, 'manifest hash for ' + seg.paragraphId +
                ' matches no unit; resolved by manifest text. Rebuild the sidecar with decoded-text fingerprint hashes.');
              return byText2;
            }
            warnFpOnce(seg.paragraphId, 'manifest hash and text for ' + seg.paragraphId +
              ' match no unit; marker cannot resolve this paragraph.');
            if (seg.domId && !seg.domId_missing) {
              for (var d = 0; d < state.units.length; d++) {
                if (state.units[d].domId === seg.domId) return state.units[d];
              }
            }
            return null;
          }
        }
        return byId;
      }
      /* No unit carries this positional id (the -l<line> eq-why form
         the player enumerates as the shared worked id): the manifest
         text still names the paragraph in both hash states. */
      var byText3 = resolveByManifestText(seg);
      if (byText3) return byText3;
    }
    /* Term-walk and diagram-part segments carry no paragraphId, so
       they reach here. A diagram part resolves through the
       elementRef branch, which returns null when the named part
       does not exist, rather than landing the marker on the wrong
       element. A term segment falls back to its equation line when
       its reference names no rendered term span (F-1435). */
    if (seg.kind === 'term') return resolveElementRef(seg) || termFallbackUnit(seg);
    if (seg.kind === 'figure-part') return resolveElementRef(seg);
    var kind = seg.kind;
    var cands = state.units.filter(function (u) { return u.section === seg.sectionIndex; });
    function byKind(k) { return cands.filter(function (u) { return u.kind === k; }); }
    if (kind === 'prose') {
      /* A prose closing that reads a worked-example div carries an
         elementRef to that div: its paragraphId is a worked id shared
         by every worked div in the card, so it cannot resolve by hash.
         Fall back to the elementRef so the marker lands on the div
         instead of disappearing. A prose segment without an elementRef
         still resolves to null, exactly as before. */
      return resolveElementRef(seg);
    }
    if (kind === 'section_title') {
      var titles = byKind('section_title');
      return titles[0] || null;
    }
    if (kind === 'subhead') {
      var subs = byKind('subhead');
      if (seg.domId && !seg.domId_missing) {
        /* A domId names one element on the page, so it is looked up across
           all sections first; the section filter only applies to the
           ordinal fallback below it. A segment that names a figure in one
           narrative section while the figure sits in another page section
           must still resolve. */
        var allSubs = state.units.filter(function (u) { return u.kind === 'subhead'; });
        for (var i0 = 0; i0 < allSubs.length; i0++) if (allSubs[i0].domId === seg.domId) return allSubs[i0];
      }
      if (typeof seg.ordinal === 'number') return subs[seg.ordinal - 1] || null;
      return subs[0] || null;
    }
    if (kind === 'figure' || kind === 'equation' || kind === 'tool') {
      var list = byKind(kind);
      if (kind === 'figure' && seg.element && seg.domId && seg.element !== seg.domId && !seg.domId_missing) {
        /* domId and element name different figures: the element field
           is the segment's named figure (the bar name already reads
           its caption), so the marker belongs there, not on the
           legacy domId figure. Tool segments keep domId priority:
           there domId is the demo inside the element figure. */
        var elFig = null;
        for (var jf = 0; jf < state.units.length; jf++) {
          var uf = state.units[jf];
          if (uf.domId !== seg.element) continue;
          if (uf.kind === 'figure') { elFig = uf; break; }
          /* The named element can be enumerated under another kind,
             a demo div as tool or a card as equation: it is still
             the named element, ahead of a stale domId. */
          if (!elFig && (uf.kind === 'tool' || uf.kind === 'equation' ||
              uf.kind === 'figure-part')) elFig = uf;
        }
        if (elFig) {
          warnFpOnce('fig:' + seg.domId + ':' + seg.element,
            'figure segment domId ' + seg.domId + ' and element ' + seg.element +
            ' disagree; marker follows element. Fix the sidecar data.');
          return elFig;
        }
      }
      if (kind === 'equation') {
        /* An equation segment names a math line, not the card as a whole.
           The line itself carries no id on the page, so the segment names
           it by the card id plus the line number (domId plus eqLine, the
           same pair the eq-why segments already use), or by a synthesized
           card-l-N id. Resolve to the line unit so the marker sits next
           to the math line itself. */
        var lineUnit = resolveEqLine(seg);
        if (lineUnit) return lineUnit;
        list = list.filter(function (u) { return typeof u.eqLine === 'undefined'; });
      }
      if (seg.domId && !seg.domId_missing) {
        /* A domId names one element on the page, so it is looked up across
           all sections first; the section filter only applies to the
           ordinal fallback below it. */
        var allList = state.units.filter(function (u) { return u.kind === kind; });
        for (var j0 = 0; j0 < allList.length; j0++) if (allList[j0].domId === seg.domId) return allList[j0];
        /* The named element can be enumerated under another kind: a
           figure segment naming a demo div (enumerated tool), a tool
           segment naming a figure.demo (enumerated figure), or a
           figure segment naming an equation card. The domId still
           names that one element, so it wins over the ordinal
           fallback below, which would land the marker on a
           neighbouring figure. Same-kind matches above keep priority,
           so an equation card id still resolves to its card unit. */
        for (var j1 = 0; j1 < state.units.length; j1++) {
          var u1 = state.units[j1];
          if (u1.domId === seg.domId &&
              (u1.kind === 'figure' || u1.kind === 'tool' ||
               u1.kind === 'equation' || u1.kind === 'figure-part')) return u1;
        }
      }
      if ((!seg.domId || seg.domId_missing) && seg.element) {
        /* The segment names its element and no domId: that element
           is the target, not the ordinal fallback, which lands on a
           neighbouring figure when the enumeration counts a demo
           figure the sidecar does not. */
        for (var je = 0; je < state.units.length; je++) {
          var ue = state.units[je];
          if (ue.domId !== seg.element) continue;
          /* Same kind first-class; a figure segment may name an
             element enumerated as tool, equation or figure-part,
             but a tool or equation segment never resolves
             cross-kind by element alone. */
          if (ue.kind === kind) return ue;
          if (kind === 'figure' && (ue.kind === 'tool' ||
              ue.kind === 'equation' || ue.kind === 'figure-part')) return ue;
        }
      }
      /* A segment that carries no usable domId may carry an elementRef
         instead: a card plus a line ordinal for an equation line, or a
         class plus a section plus an ordinal for an element the page gives
         no id to. The domId lookup above still runs first, unless
         domId_missing is set, in which case the segment goes straight
         here. */
      var refUnit = resolveElementRef(seg);
      if (refUnit) return refUnit;
      if (typeof seg.ordinal === 'number') return list[seg.ordinal - 1] || null;
      /* The first-card fallback applies only to segments naming no
         line. A claim whose eqLine matches no line unit resolves to
         null here, and the section 6 check fails it, instead of
         landing the marker on the card or the drop-down. */
      if (typeof seg.eqLine !== 'undefined') return null;
      if (seg.domId && /^(.+)-l(\d+)$/.test(seg.domId)) return null;
      if (seg.elementRef && typeof seg.elementRef.line !== 'undefined') return null;
      return list[0] || null;
    }
    if (kind === 'intuition' || kind === 'example') {
      var whys = byKind('eqwhy');
      if ((seg.domId && !seg.domId_missing) || typeof seg.eqLine !== 'undefined') {
        for (var k = 0; k < whys.length; k++) {
          var w = whys[k];
          if (seg.domId && !seg.domId_missing && w.domId !== seg.domId && !(w.cardOrdinal && seg.cardOrdinal === w.cardOrdinal)) continue;
          if (typeof seg.eqLine !== 'undefined' && String(seg.eqLine) !== String(w.eqLine)) continue;
          if (kind === 'intuition' && !w.labeled) continue;
          return w;
        }
      }
      /* An equation segment names its math line by elementRef (card plus
         line). The eq-why match above only runs when the segment carries
         a domId or eqLine, so a segment that names its line only by
         elementRef falls through to the first eq-why in the section, the
         wrong equation, and the marker lands on a hidden explanation
         instead of the line. Resolve it to the line itself, so the marker
         sits on the math and Previous steps from the right unit. */
      var refUnit = resolveElementRef(seg);
      if (refUnit) return refUnit;
      if (typeof seg.ordinal === 'number') return whys[seg.ordinal - 1] || null;
      /* A segment that names a line through elementRef, but the line
         does not exist on the page, resolves to null. Falling back to
         the first eq-why in the section would land the marker on
         another equation: the gradient row-5 units named line 5,
         which the joined gradient line does not have, and landed on
         the softmax Intuition. The equation branch above already
         returns null for the same case. */
      if (seg.elementRef && typeof seg.elementRef.line !== 'undefined') return null;
      /* An intuition or example segment that names a figure (seg.element
         is the figure's id) resolves to that figure, not to the first
         eq-why in the section. The narration asks about the demo, so
         the marker belongs on the demo. */
      if (seg.element) {
        var figs = state.units.filter(function (u) { return u.kind === 'figure' && u.domId === seg.element; });
        if (figs.length) return figs[0];
      }
      return whys[0] || null;
    }
    if (kind === 'code' || kind === 'table' || kind === 'step_list') {
      var l2 = byKind(kind);
      if (typeof seg.ordinal === 'number') return l2[seg.ordinal - 1] || null;
      return l2[0] || null;
    }
    return null;
  }

  /* The list items of a list element: its direct LI children, or any
     descendant LI when the list is wrapped. */
  function listItems(el) {
    if (!el) return [];
    var kids = el.children || [];
    var out = [];
    for (var i = 0; i < kids.length; i++) if (kids[i].tagName === 'LI') out.push(kids[i]);
    if (out.length) return out;
    return Array.prototype.slice.call(el.querySelectorAll('li'));
  }

  /* Which item of a list a segment reads: the segments that name the
     same list read its items in order, so the segment's position among
     them is the item index. The first segment reads the first item, the
     second the second, and so on. Clamped to the last item. Cached per
     segment index; the sidecar does not change while the page runs. */
  function listItemUnit(seg, unit) {
    var segs = state.sidecar.segments || [];
    var segIdx = segs.indexOf(seg);
    if (segIdx < 0) return unit;
    if (!state.liCache) state.liCache = {};
    if (state.liCache[segIdx]) return state.liCache[segIdx];
    var items = listItems(unit.el);
    if (!items.length) { state.liCache[segIdx] = unit; return unit; }
    var idx = 0;
    for (var i = 0; i < segIdx; i++) {
      var u = resolveSegmentBase(segs[i]);
      if (u && u.id === unit.id) idx++;
    }
    var li = items[Math.min(idx, items.length - 1)];
    var liUnit = unitForElement(li, 'step_list', unit.section, unit.ordinal * 1000 + idx);
    state.liCache[segIdx] = liUnit;
    return liUnit;
  }

  /* Resolution with the list fix: a segment that names a list points
     the marker at the list item it reads, not at the list as a whole,
     so the marker moves to the next bullet point as the narration
     advances. Every other segment resolves exactly as before. */
  function resolveSegment(seg) {
    var unit = resolveSegmentBase(seg);
    if (!unit || unit.kind !== 'step_list') return unit;
    return listItemUnit(seg, unit);
  }

  function segmentAt(t) {
    var segs = state.sidecar.segments;
    var found = null;
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (t >= s.startSeconds) found = s;
      else break;
    }
    return found;
  }

  /* Reading highlight (Ramin, 2026-12-14): keep the triangle and
     also wash the words being read, from the current marker to
     where the next marker will show. The span comes from the
     marker data already resolved for display: a sentence or word
     anchor's Range, a punctuation step's whole sentence, or a
     plain text unit's element. Figure, equation, term, tool, code
     and table units paint nothing: the term highlight and the
     marker already carry those. No transcript review, no new
     data: the same anchors that move the marker move the wash.
     window.CSS, never bare CSS: the player's stylesheet string
     is var CSS and shadows the global. */
  var READING_TEXT_KINDS = { prose: 1, intuition: 1, subhead: 1, section_title: 1,
    intro: 1, example: 1, step_list: 1, eqwhy: 1 };
  /* Visible length of a Range: hidden TeX annotation and MathML
     duplicate the rendered glyphs, so raw Range length refuses
     ordinary eq-why sentences. Count only text a reader sees. */
  function visibleRangeLength(range) {
    var root = range.commonAncestorContainer;
    if (root.nodeType === 3) root = root.parentNode;
    if (!root) return range.toString().length;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var total = 0, node;
    while ((node = walker.nextNode())) {
      if (!range.intersectsNode(node)) continue;
      var p = node.parentElement;
      if (p && p.closest && p.closest('script,style,annotation,.katex-mathml')) continue;
      var start = node === range.startContainer ? range.startOffset : 0;
      var end = node === range.endContainer ? range.endOffset : node.length;
      total += Math.max(0, end - start);
      if (total > 700) return total;
    }
    return total;
  }
  /* Bounded fallback for a derived sentence unit that merged several
     sentences (eq-why mathematics blocks): wash only its first
     sentence, ending at the first visible sentence terminator after
     a short run, never the whole merged block. Null when no such
     terminator exists inside the bound. */
  function boundedReadingRange(range) {
    if (visibleRangeLength(range) <= 220) return range;
    var root = range.commonAncestorContainer;
    if (root.nodeType === 3) root = root.parentNode;
    if (!root) return null;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var seen = 0, node;
    while ((node = walker.nextNode())) {
      if (!range.intersectsNode(node)) continue;
      var p = node.parentElement;
      if (p && p.closest && p.closest('script,style,annotation,.katex-mathml')) continue;
      var start = node === range.startContainer ? range.startOffset : 0;
      var end = node === range.endContainer ? range.endOffset : node.length;
      for (var i = start; i < end; i++) {
        seen++;
        var ch = node.data[i];
        if (seen >= 40 && (ch === '.' || ch === '!' || ch === '?')) {
          var out = range.cloneRange();
          try { out.setEnd(node, i + 1); } catch (e) { return null; }
          return out;
        }
        if (seen > 220) return range;
      }
    }
    return null;
  }
  function readingRangeForUnit(unit) {
    if (!unit || !unit.el) return null;
    /* A caption sentence clears like a plain figure segment instead
       of painting the caption label. An eq-card nested inside a
       figure tool wrapper is not a caption: its eq-what and eq-why
       sentences wash like any other text. */
    if (unit.el.closest && unit.el.closest('figcaption,.caption')) return null;
    var anchored = null;
    if (unit.kind === 'sentence' || unit.kind === 'word') anchored = unit.range || null;
    else if (unit.kind === 'punct') anchored = unit.sentenceRange || unit.range || null;
    else if (unit.kind === 'line' || unit.kind === 'term') {
      /* Fallback: a prose or intuition segment whose marker sits on
         one equation line or term washes that whole bounded unit.
         The term background stays; the wash names the same span. */
      anchored = document.createRange();
      try { anchored.selectNodeContents(unit.el); } catch (e) { return null; }
    }
    if (anchored) {
      /* A wash spanning many sentences points at the wrong text:
         a derived walk over a mixed block can restart at the block
         top. No wash beats a wrong wash. */
      if (visibleRangeLength(anchored) > 700) return null;
      return boundedReadingRange(anchored);
    }
    if (!READING_TEXT_KINDS[unit.kind]) return null;
    if (unit.range) return unit.range;
    var text = unit.el.textContent || '';
    if (!text.trim() || text.length > 1500) return null;
    var range = document.createRange();
    try { range.selectNodeContents(unit.el); } catch (e) { return null; }
    return range;
  }
  function clearReadingPaint() {
    try {
      if (window.CSS && window.CSS.highlights) window.CSS.highlights.delete('wt-reading');
    } catch (e) { /* no Highlight API */ }
    for (var i = 0; i < state.readingOverlays.length; i++) {
      var o = state.readingOverlays[i];
      if (o.parentNode) o.parentNode.removeChild(o);
    }
    state.readingOverlays = [];
    state.readingSig = '';
    state.readingApplied = false;
  }
  function positionReadingOverlays() {
    if (!state.readingApplied || !state.readingRange) return;
    if (window.CSS && window.CSS.highlights && typeof Highlight !== 'undefined') return;
    var rects = state.readingRange.getClientRects();
    var sig = '';
    for (var i = 0; i < rects.length; i++) {
      sig += Math.round(rects[i].left + window.scrollX) + ',' +
             Math.round(rects[i].top + window.scrollY) + ',' +
             Math.round(rects[i].width) + ',' + Math.round(rects[i].height) + ';';
    }
    if (sig === state.readingSig) return;
    state.readingSig = sig;
    for (var j = 0; j < state.readingOverlays.length; j++) {
      var old = state.readingOverlays[j];
      if (old.parentNode) old.parentNode.removeChild(old);
    }
    state.readingOverlays = [];
    for (var k = 0; k < rects.length; k++) {
      if (!rects[k].width || !rects[k].height) continue;
      var d = document.createElement('div');
      d.className = 'wt-reading-overlay wt-ui';
      d.setAttribute('aria-hidden', 'true');
      d.style.left = (rects[k].left + window.scrollX) + 'px';
      d.style.top = (rects[k].top + window.scrollY) + 'px';
      d.style.width = rects[k].width + 'px';
      d.style.height = rects[k].height + 'px';
      document.body.appendChild(d);
      state.readingOverlays.push(d);
    }
  }
  function applyReadingHighlight() {
    if (!state.readingRange) { clearReadingPaint(); return; }
    /* The wash is for words being read: paused, ended or not yet
       started narration paints nothing. The play handler repaints
       the stored Range on resume. */
    if (!state.audio || state.audio.paused || state.audio.ended) {
      clearReadingPaint();
      return;
    }
    if (state.readingApplied) { positionReadingOverlays(); return; }
    if (window.CSS && window.CSS.highlights && typeof Highlight !== 'undefined') {
      try {
        window.CSS.highlights.set('wt-reading', new Highlight(state.readingRange));
        state.readingApplied = true;
        return;
      } catch (e) { /* fall through to overlays */ }
    }
    state.readingApplied = true;
    positionReadingOverlays();
  }
  function setReadingRange(range) {
    var prev = state.readingRange;
    var same = !!prev && !!range &&
      prev.startContainer === range.startContainer &&
      prev.startOffset === range.startOffset &&
      prev.endContainer === range.endContainer &&
      prev.endOffset === range.endOffset;
    if (same) { applyReadingHighlight(); return; }
    clearReadingPaint();
    state.readingRange = range ? range.cloneRange() : null;
    applyReadingHighlight();
  }

  function clearMarker(preserveConv) {
    if (state.markerEl && state.markerEl.parentNode) state.markerEl.parentNode.removeChild(state.markerEl);
    state.markerEl = null;
    state.markerSig = null;
    state.markedRange = null;
    state.markedSentenceRange = null;
    state.markedKind = null;
    if (state.markedEl) {
      state.markedEl.removeAttribute('aria-current');
      state.markedEl = null;
    }
    if (state.resizeObs) { state.resizeObs.disconnect(); state.resizeObs = null; }
    state.markedLinesRegion = false;
    state.readingRange = null;
    clearReadingPaint();
    clearSvgPartHighlight('active');
    /* The second marker clears on full teardown/audio end/part switch,
       while preserving active conversation state across placeMarker()
       hops so updateTopicMarker() can keep or clear it cleanly. */
    if (!preserveConv) hideTopicMarker();
  }

  /* The next element in document order after el: its first child,
     else its next sibling, else the next sibling of the nearest
     ancestor that has one. Used by belowClearance so the walk starts
     at the target instead of scanning the whole document. */
  function nextInDocOrder(el) {
    if (!el) return null;
    if (el.firstElementChild) return el.firstElementChild;
    var n = el;
    while (n) {
      if (n.nextElementSibling) return n.nextElementSibling;
      n = n.parentElement;
    }
    return null;
  }

  /* How much room sits below a target rect before the next line or
     the next element. (a) A multi-line Range: the gap to the
     Range's own next line. (b) A single-line Range: the block's
     computed line-height puts the next line at line top +
     line-height; the guard is that the computed next-line top
     falls inside the block, otherwise the block ends here and
     there is no next line in it. Only when the rect is a line
     inside the block, not the block's own full rect or its last
     line, does (b) apply. (c) Otherwise the first visible element
     in document order after the target with non-empty text and a
     top below the target's bottom (SVG siblings count). Text is
     read with textContent, never innerText; visibility is rects
     plus computed display and visibility, never offsetParent.
     Infinity when nothing sits below. */
  function belowClearance(r, rects, el) {
    if (rects && rects.length > 1) return rects[1].top - rects[0].bottom;
    if (rects && rects.length === 1 && el) {
      var cs = null;
      try { cs = window.getComputedStyle(el); } catch (e) { cs = null; }
      if (cs) {
        var lh = parseFloat(cs.lineHeight);
        if (isFinite(lh) && lh > 0) {
          var br = el.getBoundingClientRect();
          if (r.bottom < br.bottom - 1) {
            var nextTop = r.top + lh;
            if (nextTop <= br.bottom) return nextTop - r.bottom;
          }
        }
      }
    }
    if (el) {
      var n = nextInDocOrder(el);
      while (n) {
        if (n.textContent && n.textContent.trim()) {
          var nr = n.getBoundingClientRect();
          if (nr && (nr.width || nr.height) && nr.top > r.bottom) {
            var ncs = null;
            try { ncs = window.getComputedStyle(n); } catch (e) { ncs = null; }
            if (!ncs || (ncs.display !== 'none' && ncs.visibility !== 'hidden')) {
              return nr.top - r.bottom;
            }
          }
        }
        n = nextInDocOrder(n);
      }
    }
    return Infinity;
  }

  /* The marker box for a target rect: 8px, centered below the rect,
     tip up, 2px below the rect's bottom edge. Only where the room
     below is under 12px (8px marker + 2px gap + 2px margin) does it
     sit above the rect instead, tip down, 2px above the rect's top
     edge. The room below is measured per belowClearance: the
     Range's own next line, the block's computed line-height, or
     the next visible element. Returns {left, top, orientation} in
     document coords; orientation is 'up' (below the target) or
     'down' (above it), and positionMarker sets the triangle path
     from it on every call, including ResizeObserver re-runs. The
     second marker (plan 4) uses the same math and centers its ring
     on this box. */
  function markerPosForRect(r, rects, el) {
    /* Trim .eq-line bounding box to its .katex content so short left-aligned
       equations don't place the triangle in empty card whitespace. */
    if (el && el.classList && el.classList.contains('eq-line') && el.querySelectorAll) {
      var ks = el.querySelectorAll('.katex');
      if (ks && ks.length) {
        var kl = Infinity, kt = Infinity, kr = -Infinity, kb = -Infinity;
        for (var ki = 0; ki < ks.length; ki++) {
          var krct = ks[ki].getBoundingClientRect();
          if (krct.width > 0 && krct.height > 0) {
            if (krct.left < kl) kl = krct.left;
            if (krct.top < kt) kt = krct.top;
            if (krct.right > kr) kr = krct.right;
            if (krct.bottom > kb) kb = krct.bottom;
          }
        }
        if (kl < kr && kt < kb) {
          r = { left: kl, top: kt, right: kr, bottom: kb, width: kr - kl, height: kb - kt };
        }
      }
    }
    var cx = r.left + r.width / 2;
    var left = cx + window.scrollX - 4;
    var vw = window.innerWidth || document.documentElement.clientWidth;
    if (left < window.scrollX) left = window.scrollX;
    if (left + 8 > window.scrollX + vw) left = window.scrollX + vw - 8;
    var clearance = belowClearance(r, rects, el);
    var top, orientation;
    /* A tool (a .demo block) keeps its marker on its left edge,
       pointing right at the tool, near its top: centered above or
       below the block it read as a stray triangle, half-clipped
       behind the nav at phone width and ambiguous in the gap
       below the card at desktop width, flipping side by width.
       The left edge is the same side at every width, and the
       vertical clamp keeps it below the nav and above the tool's
       bottom while the tool top is scrolled off. */
    if (el && el.classList && (el.classList.contains('demo') || el.classList.contains('wt-code-band'))) {
      var dleft = r.left + window.scrollX - 4;
      if (dleft < window.scrollX) dleft = window.scrollX;
      if (dleft + 8 > window.scrollX + vw) dleft = window.scrollX + vw - 8;
      var dtop = el.classList.contains('wt-code-band')
        ? (r.top + Math.min(14, Math.max(4, r.height / 2 - 4)))
        : (Math.max(r.top, navTop()) + 8);
      dtop = Math.min(dtop, Math.max(r.top + 4, r.bottom - 12));
      return { left: dleft, top: dtop + window.scrollY, orientation: 'right' };
    }
    /* P10: a tall target (figure, tool, card) taller than most of
       the viewport keeps its marker at its top edge, in view with
       the part being discussed, never below its bottom edge where
       the bar hides it. */
    if (r.height > (window.innerHeight || 900) * 0.6) {
      top = r.top + window.scrollY - 8;
      orientation = 'down';
      if (r.top >= 0) top = Math.max(window.scrollY + navTop(), top);
      if (top > r.top + window.scrollY - 8) top = r.top + window.scrollY;
    } else if (clearance >= 12 || (el && el.getAttribute && el.getAttribute('data-k') !== null)) {
      /* F-1535: no gap below the target (was 2px). A term span
         always keeps its marker below the term: the clearance
         branch flipped it above the term depending on the drop
         state below the line, so the same term read differently
         by approach path. Clamp above bottom play bar when visible. */
      top = r.bottom + window.scrollY;
      orientation = 'up';
      if (el && el.getAttribute && el.getAttribute('data-k') !== null && state.bar) {
        var br = state.bar.getBoundingClientRect();
        if (br.height > 0 && r.bottom >= 0 && r.bottom <= (window.innerHeight || 900) && top + 8 > window.scrollY + br.top) {
          top = Math.max(window.scrollY + navTop(), r.top + window.scrollY - 8);
          orientation = 'down';
        }
      }
    } else {
      /* F-1535: no gap above the target (was 2px). */
      top = r.top + window.scrollY - 8;
      orientation = 'down';
      /* Keep the marker out from under the fixed nav: an element at
         the top of the readable area keeps its marker below the
         nav. The clamp only applies while the element itself is on
         screen: an element scrolled far off screen keeps its marker
         at its own position, and the scroll brings both into view. */
      if (r.top >= 0) top = Math.max(window.scrollY + navTop(), top);
      /* L5 floor: the nav clamp must not push the triangle down
         over the target glyphs. When the clamped box would overlap
         the target rect, sit below the target instead. */
      if (top > r.top + window.scrollY - 8) {
        top = r.bottom + window.scrollY;
        orientation = 'up';
      }
    }
    return { left: left, top: top, orientation: orientation };
  }

  /* F-1427: a marker target is text when it is a sentence/word
     Range (range set), or when its element is a text block: not an
     eq-line, not a [data-k] term span, not inside a figure or an
     svg, not a demo/tool, and not a card lines region. Equations
     (term walks, line walks, card topics) and figures are not text
     and keep the centred up/down placement. */
  function isTextTarget(el, range, linesRegion) {
    if (range) return true;
    if (linesRegion) return false;
    if (!el) return false;
    try {
      if (el.classList && el.classList.contains('eq-line')) return false;
      if (el.getAttribute && el.getAttribute('data-k') !== null) return false;
      if (el.classList && (el.classList.contains('eq-card') || el.classList.contains('demo') || el.classList.contains('wt-code-band'))) return false;
      if (el.tagName && el.tagName.toLowerCase() === 'pre') return false;
      var n = el;
      while (n) {
        if (n.tagName && (n.tagName.toLowerCase() === 'figure' || n.tagName.toLowerCase() === 'svg')) return false;
        if (n.classList && n.classList.contains('demo')) return false;
        n = n.parentNode;
      }
    } catch (e) { return false; }
    return true;
  }

  /* F-1427: for text, the triangle sits at the LEFT of the line
     being read, pointing right at it, vertically centred on the
     line: 2px left of the line's left edge. A Range already gives
     the line's own rect; an element anchor gives the whole block,
     so the first line's centre comes from its computed line-height.
     Clamped to the viewport's left edge. Returns {left, top,
     orientation} in document coords; orientation is 'right', and
     positionMarker sets the triangle path from it. */
  function markerPosForText(r, rects, el) {
    /* F-1535: the triangle sits closer to its target: no gap,
       the tip touches the line's left edge (was 2px back). */
    /* F-1550: further right still: the tip sits 4px into the text
       (was at the left edge). Ramin: still too far on the left. */
    var left = r.left + window.scrollX - 4;
    var vw = window.innerWidth || document.documentElement.clientWidth;
    if (left < window.scrollX) left = window.scrollX;
    if (left + 8 > window.scrollX + vw) left = window.scrollX + vw - 8;
    var lineH = r.height;
    if ((!rects || !rects.length) && el) {
      var cs = null;
      try { cs = window.getComputedStyle(el); } catch (e) { cs = null; }
      if (cs) {
        var lh = parseFloat(cs.lineHeight);
        if (isFinite(lh) && lh > 0) lineH = lh;
      }
    }
    /* F-1432: the triangle sits ON the line being read, not a
       little too low next to it: 4px higher than the line-centred
       position, so its middle lines up with the text glyphs rather
       than with the line box. Text only; equations and figures use
       markerPosForRect and are untouched. */
    /* F-1535: a little higher still: 6px above the line-centred
       position (F-1432 raised 4px). */
    /* F-1550: a little higher still: 8px above the line-centred
       position. Ramin: just a little bit higher. */
    var top = r.top + window.scrollY + Math.max(0, (lineH - 8) / 2) - 8;
    /* Geometry fix 2026-12-13: a text marker at the top of the
       readable area sat half-clipped under the fixed nav, and a
       code block marker overlapped the block corner. Clamp below
       the nav while the target is on screen, and sit a code
       marker fully left of the block, tip at its edge. */
    if (r.top >= 0) top = Math.max(window.scrollY + navTop() + 2, top);
    try {
      var pre = el && el.closest ? el.closest('pre') : null;
      if (pre) {
        var pr = pre.getBoundingClientRect();
        left = pr.left + window.scrollX - 10;
        if (left < window.scrollX + 2) left = window.scrollX + 2;
      }
    } catch (e) { /* keep text placement */ }
    return { left: left, top: top, orientation: 'right' };
  }

  /* Wave D (lineRectFor, from Wave C v3): the line rect for a
     Range step. Extend the Range back to the start of the enclosing
     element, ending one character into the Range so a line-start
     target stays on its own line, then take the leftmost rect on the
     first character's line. The leftmost rect, not the last:
     getClientRects returns one rect per inline box, so in a block
     rich in inline markup (var, strong, KaTeX) the last rect is the
     last inline box before the target, not the line. Null when the
     extension fails, and the caller keeps the Range's own first
     rect. */
  function lineRectFor(range, el) {
    if (!range || !el) return null;
    try {
      var ext = range.cloneRange();
      ext.setStart(el, 0);
      var sc = range.startContainer, so = range.startOffset;
      if (sc && sc.nodeType === 3) {
        var endOff = Math.min(so + 1, (sc.nodeValue || '').length);
        ext.setEnd(sc, endOff);
      }
      var rs = ext.getClientRects();
      if (!rs || !rs.length) return null;
      var first = range.getClientRects();
      /* F-1536: the line is the Range's own first line. At a line
         break the Range's first rect can be the next line's
         zero-width caret, which put the marker on the next line.
         Take the minimum top among the Range's non-zero-width
         rects (for a sentence range the first line is the minimum
         top, so this is unchanged there). */
      var top = null;
      if (first && first.length) {
        for (var fi = 0; fi < first.length; fi++) {
          if (first[fi].width > 0 && (top === null || first[fi].top < top)) top = first[fi].top;
        }
        if (top === null) top = first[0].top;
      } else {
        top = rs[rs.length - 1].top;
      }
      /* F-1551 (horizontal): the marker goes to the anchor's own start
         position, not the line's left edge. The extended range runs
         from the paragraph start, so its leftmost rect on the line is
         the line's left edge: for a sentence that starts mid-line
         (after a sentence that ended mid-line) the marker went back
         to the beginning of the line instead of to the sentence.
         Take the leftmost non-zero-width rect of the Range itself on
         its first line: the anchor's actual start. Fall back to the
         extended range only when the Range itself has no rect on
         that line. */
      var left = Infinity, height = 0;
      for (var i = 0; i < first.length; i++) {
        if (first[i].width > 0 && Math.abs(first[i].top - top) < 1) {
          if (first[i].left < left) left = first[i].left;
          if (first[i].height > height) height = first[i].height;
        }
      }
      if (!isFinite(left)) {
        for (var j = 0; j < rs.length; j++) {
          if (Math.abs(rs[j].top - top) < 1) {
            if (rs[j].left < left) left = rs[j].left;
            if (rs[j].height > height) height = rs[j].height;
          }
        }
      }
      if (!isFinite(left)) return rs[rs.length - 1];
      return { left: left, top: top, width: 0, height: height, right: left, bottom: top + height };
    } catch (e) { /* fall through to the Range's own first rect */ }
    return null;
  }

  /* F-1431: the punctuation character's own rect. A punct anchor's
     Range covers exactly the one punctuation character, but its
     rect list can carry a trailing zero-width rect where the line
     breaks, so group the rects by the first rect's top and take the
     leftmost non-zero-width rect on that line: the comma's actual
     position, never the line's left edge and never the next line. */
  /* F-1536: the punctuation character's own rect. A punct anchor's
     Range covers exactly the one punctuation character, but its rect
     list can carry a trailing zero-width rect where the line breaks.
     The old code anchored on rs[0].top, but at a line break rs[0]
     can be the next line's zero-width caret, so the marker went to
     the next line and stuck there instead of advancing to the mark.
     A punctuation glyph always has a non-zero-width rect on its own
     line, so take the leftmost non-zero-width rect across all rects:
     the mark itself, never the line's left edge and never the next
     line. */
  function punctCharRect(range) {
    if (!range) return null;
    var rs = range.getClientRects();
    if (!rs || !rs.length) return null;
    var best = null;
    for (var i = 0; i < rs.length; i++) {
      if (rs[i].width > 0) {
        if (!best || rs[i].left < best.left) best = rs[i];
      }
    }
    return best || rs[0];
  }

  /* F-1431: the rect a punct step sits on: the punctuation
     character's own horizontal position, on its line's vertical
     span. The left comes from the character itself (punctCharRect);
     the top and height come from the line (lineRectFor), so the
     triangle sits on the comma's line, at the comma, not at the
     line's left edge and not below the line on the comma glyph.
     F-1578: the marker must follow the narration down to the
     comma's own line, the way it already does at periods. The
     F-1551 vertical fix pinned the top to the sentence's first
     line, so a comma on a later line left the marker on the line
     above while the narration was on the comma's line. The top and
     height now come from the comma's own Range (lineRectFor on
     the punct Range), which is the comma's line, not the
     sentence's first line. The sentenceRange parameter is kept
     for the call site but no longer pins the line. */
  function punctRectFor(range, el, sentenceRange) {
    if (!range || !el) return null;
    var ch = punctCharRect(range);
    if (!ch) return null;
    var lr = lineRectFor(range, el);
    if (!lr) return ch;
    return { left: ch.left, top: lr.top, width: 0, height: lr.height, right: ch.left, bottom: lr.top + lr.height };
  }

  function positionMarker() {
    if (!state.markerEl || !state.markedEl) return;
    /* A sentence or word anchor marks a Range, not an element: the
       marker sits on the Range's first line rect. When the Range
       has no rect (a hidden ancestor), fall back to the enclosing
       element's rect, the segment's own target. A card topic marks
       the card's lines region, computed live here so a drop opening
       or closing moves the marker with the lines. */
    var r = null, rects = null;
    if (state.markedLinesRegion && state.markedEl) r = cardLinesRect(state.markedEl);
    if (!r && state.markedRange) {
      rects = state.markedRange.getClientRects();
      if (rects && rects.length) r = rects[0];
    }
    if (!r) r = state.markedEl.getBoundingClientRect();
    var pos;
    if (isTextTarget(state.markedEl, state.markedRange, state.markedLinesRegion)) {
      /* F-1431: a punctuation step sits AT the punctuation
         character, on its line (punctRectFor: the character's own
         left, the line's top and height), never at the line's left
         edge. A sentence or word step sits at the left of its line
         (lineRectFor). */
      if (state.markedKind === 'punct' && state.markedRange && state.markedEl) {
        var pr = punctRectFor(state.markedRange, state.markedEl, state.markedSentenceRange);
        if (pr) r = pr;
      } else if (state.markedRange && state.markedEl) {
        var lr = lineRectFor(state.markedRange, state.markedEl);
        if (lr) r = lr;
      }
      pos = markerPosForText(r, rects, state.markedEl);
    } else {
      pos = markerPosForRect(r, rects, state.markedEl);
    }
    var markerSig = Math.round(pos.left * 2) / 2 + ',' + Math.round(pos.top * 2) / 2;
    if (state.markerSig !== markerSig) {
      state.markerSig = markerSig;
      state.markerEl.style.left = pos.left + 'px';
      state.markerEl.style.top = pos.top + 'px';
    }
    var want = pos.orientation === 'down' ? TRIANGLE_PATHS.down : pos.orientation === 'right' ? TRIANGLE_PATHS.right : TRIANGLE_PATHS.up;
    var p = state.markerEl.querySelector('path');
    if (p && p.getAttribute('d') !== want) p.setAttribute('d', want);
    positionReadingOverlays();
  }


  /* ---------- sentence anchors (plan 3.1) and second marker (plan 4) ---------- */

  /* Spinning buffering-circle marker for second narrator & conversation
     exchanges: a faint full track ring plus a 270-deg arc that rotates
     smoothly via @keyframes wt-spin, clearly distinct from the amber
     main sentence triangle. */
  function svgRing() {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 20 20');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    var track = document.createElementNS(ns, 'circle');
    track.setAttribute('cx', '10');
    track.setAttribute('cy', '10');
    track.setAttribute('r', '7.5');
    track.setAttribute('style', 'fill:none;stroke:currentColor;stroke-opacity:0.25;stroke-width:2.2');
    var arc = document.createElementNS(ns, 'circle');
    arc.setAttribute('cx', '10');
    arc.setAttribute('cy', '10');
    arc.setAttribute('r', '7.5');
    arc.setAttribute('stroke-dasharray', '33 15');
    arc.setAttribute('stroke-linecap', 'round');
    arc.setAttribute('style', 'fill:none;stroke:currentColor;stroke-width:2.4');
    s.appendChild(track);
    s.appendChild(arc);
    return s;
  }

  function isSecondNarrator(seg) {
    if (!seg || !seg.speaker) return false;
    var sp = String(seg.speaker).toLowerCase();
    return sp !== 'narrator' && sp !== 'helio';
  }

  function openEnclosingDropdown(el) {
    if (!el || !el.closest) return;
    var drops = [
      ['.eq-drop', 'eq-open', '.eq-drop-head'],
      ['.fig-drop', 'fig-open', '.fig-drop-head'],
      ['.code-drop', 'code-open', '.code-drop-head'],
      ['.ref-drop', 'ref-open', '.ref-drop-head'],
      ['.tbl-drop', 'tbl-open', '.tbl-drop-head']
    ];
    for (var i = 0; i < drops.length; i++) {
      var d = el.closest(drops[i][0]);
      if (d && !d.classList.contains(drops[i][1])) {
        d.classList.add(drops[i][1]);
        var h = d.querySelector(drops[i][2]);
        if (h) h.setAttribute('aria-expanded', 'true');
      }
    }
    /* When the topic itself is a figure (or a part inside one), open its
       figure dropdown so the reader sees the focused explanation during the
       conversation exchange (e.g. SARSA Figure 4 #sarsa-two-drop). */
    var fig = (el.tagName && el.tagName.toLowerCase() === 'figure') ? el : el.closest('figure, .figure');
    if (fig && fig.querySelector) {
      var fd = fig.querySelector('.fig-drop');
      if (fd && !fd.classList.contains('fig-open')) {
        fd.classList.add('fig-open');
        var fh = fd.querySelector('.fig-drop-head');
        if (fh) fh.setAttribute('aria-expanded', 'true');
      }
    }
  }

  /* Sentence splitter (plan 3.1, pinned rule from RECONCILIATION.md
     section 1, ported line for line from splitter-verify.py's
     podcast rule): split after a terminal [.!?] when followed by
     whitespace and an uppercase letter or the end of the text. No
     split on a decimal point, on a listed abbreviation as a whole
     word (the check takes the word just before the terminal, so a
     two-dot abbreviation like e.g. is not itself exempted, exactly
     as the reference implementation), or on a person's initial in
     sequence (a single capital followed by a period and another
     single capital followed by a period at once, with no space
     between them in the reference implementation). A single capital
     letter that is a symbol name (G J Q V A K M W) at the end of a
     sentence DOES split: the rule never exempts a lone initial,
     only an initial followed at once by another initial. Returns
     sentence bounds as {start, end} offsets into the text, trimmed
     of surrounding whitespace. */
  var SENTENCE_ABBREV = { 'e.g.': 1, 'i.e.': 1, 'dr.': 1, 'mr.': 1, 'mrs.': 1, 'ms.': 1, 'st.': 1, 'vs.': 1, 'etc.': 1, 'fig.': 1, 'eq.': 1 };
  function isUpperLetter(ch) {
    return !!ch && ch !== ch.toLowerCase() && ch === ch.toUpperCase();
  }
  function splitSentenceBounds(text) {
    var bounds = [];
    var start = 0;
    var i = 0, n = text.length;
    while (i < n) {
      var c = text[i];
      if (c === '.' || c === '!' || c === '?') {
        var j = i + 1;
        var k = j;
        while (k < n && (text[k] === ' ' || text[k] === '\t' || text[k] === '\n')) k++;
        var atEnd = (k >= n);
        var nextUpper = (k < n && isUpperLetter(text[k]));
        if (atEnd || nextUpper) {
          var isDecimal = (c === '.' && i > 0 && j < n && text[i - 1] >= '0' && text[i - 1] <= '9' && text[j] >= '0' && text[j] <= '9');
          var wm = /([A-Za-z]+)\.$/.exec(text.slice(0, i + 1));
          var word = wm ? wm[1] : '';
          var isAbbrev = !!word && !!SENTENCE_ABBREV[(word + '.').toLowerCase()];
          var singleCap = null;
          if (c === '.' && i > 0 && text[i - 1] >= 'A' && text[i - 1] <= 'Z' && (i - 2 < 0 || !/[A-Za-z]/.test(text[i - 2]))) singleCap = text[i - 1];
          var personInitial = false;
          if (singleCap) {
            var rest = text.slice(j);
            if (/^[A-Z]\./.test(rest)) personInitial = true;
          }
          if (!(isDecimal || isAbbrev || personInitial)) {
            bounds.push({ start: start, end: i + 1 });
            start = k;
            i = k;
            continue;
          }
        }
      }
      i++;
    }
    if (start < n) bounds.push({ start: start, end: n });
    var out = [];
    for (var b = 0; b < bounds.length; b++) {
      var s = bounds[b].start, e = bounds[b].end;
      while (s < e && /\s/.test(text[s])) s++;
      while (e > s && /\s/.test(text[e - 1])) e--;
      if (s < e) out.push({ start: s, end: e });
    }
    return out;
  }

  /* The rendered paragraph text with a map back to its text nodes
     (plan 3.1): the same text the paragraph hash uses, so the two
     sides agree by construction. The fingerprint text clones the
     element, drops IGNORED_SEL subtrees (including .katex math),
     strips \(...\) TeX and normalizes whitespace; the live DOM after
     KaTeX has no \(...\) text left outside ignored subtrees, so
     walking the live text nodes and skipping IGNORED_SEL subtrees
     while collapsing whitespace gives the same text, with every kept
     character mapped to its (node, offset) for Range building.
     Cached on the element: the text does not change while the
     walkthrough runs. */
  function katexSpokenWeight(katexEl) {
    if (!katexEl) return 14;
    var ann = katexEl.querySelector && katexEl.querySelector('annotation[encoding="application/x-tex"]');
    var raw = ann ? (ann.textContent || '') : (katexEl.textContent || '');
    var cleaned = raw.replace(/\\(htmlClass|htmlData|htmlStyle|displaystyle|mathbf|mathrm|mathcal|text|left|right)\b(\{[^}]*\})?/g, ' ');
    var toks = cleaned.match(/[a-zA-Z]+|[0-9]+|[=+\-*/<>^_(),]/g) || [];
    return Math.max(12, Math.min(70, toks.length * 6));
  }

  function sentenceTextMap(el) {
    if (el.__wtSentenceMap) return el.__wtSentenceMap;
    var chars = [];
    var weights = [];
    var cumW = 0;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 1) {
        if (node.classList && node.classList.contains('katex')) {
          /* Inline KaTeX is skipped from DOM Range chars, but its spoken
             duration is real: add spoken-char weight so sentence and comma
             interpolation never races past math-heavy lines. */
          var insideKatex = false;
          var kp = node.parentNode;
          while (kp && kp !== el) {
            if (kp.classList && kp.classList.contains('katex')) { insideKatex = true; break; }
            kp = kp.parentNode;
          }
          if (!insideKatex) cumW += katexSpokenWeight(node);
        }
        continue;
      }
      var skip = false;
      var anc = node.parentNode;
      while (anc && anc !== el) {
        if (anc.matches && anc.matches(IGNORED_SEL)) { skip = true; break; }
        anc = anc.parentNode;
      }
      if (!skip && el.matches && el.matches(IGNORED_SEL)) skip = true;
      if (skip) continue;
      var t = node.nodeValue || '';
      for (var ci = 0; ci < t.length; ci++) {
        var ch = t[ci];
        if (/\s/.test(ch)) {
          if (!chars.length || chars[chars.length - 1].c === ' ') continue;
          chars.push({ n: node, o: ci, c: ' ' });
          cumW += 1;
          weights.push(cumW);
        } else {
          chars.push({ n: node, o: ci, c: ch });
          cumW += 1;
          weights.push(cumW);
        }
      }
    }
    while (chars.length && chars[chars.length - 1].c === ' ') { chars.pop(); weights.pop(); }
    var text = '';
    for (var k = 0; k < chars.length; k++) text += chars[k].c;
    var map = { chars: chars, weights: weights, totalWeight: Math.max(cumW, text.length), text: text, bounds: splitSentenceBounds(text) };
    try { el.__wtSentenceMap = map; } catch (e) { /* a frozen element keeps no cache */ }
    return map;
  }

  /* Resolve sentence N (1-based, paragraph-relative) in element el
     to a DOM Range, or word M (1-based within that sentence) when
     given. Null when the index names no sentence or no word: the
     caller keeps the previous anchor's target, never lands on the
     wrong sentence. */
  function sentenceRangeFor(el, sentence, word) {
    if (!el || typeof sentence !== 'number' || sentence < 1) return null;
    var map = sentenceTextMap(el);
    if (!map.bounds || !map.bounds.length) return null;
    /* Clamp out-of-range sentence index to the element's last sentence so
       minor KaTeX/transcript sentence-count differences never freeze the
       marker on a previous paragraph. */
    var sIdx = Math.min(sentence, map.bounds.length) - 1;
    var b = map.bounds[sIdx];
    if (!b) return null;
    var sStart = b.start, sEnd = b.end;
    if (typeof word === 'number') {
      if (word < 1) return null;
      var sText = map.text.slice(sStart, sEnd);
      var wi = 0, pos = 0, wStart = -1, wEnd = -1, lastStart = -1, lastEnd = -1;
      while (pos < sText.length) {
        while (pos < sText.length && sText[pos] === ' ') pos++;
        if (pos >= sText.length) break;
        wStart = pos;
        while (pos < sText.length && sText[pos] !== ' ') pos++;
        wEnd = pos;
        lastStart = wStart;
        lastEnd = wEnd;
        wi++;
        if (wi === word) break;
      }
      if (wi !== word) {
        if (lastStart < 0) return null;
        wStart = lastStart;
        wEnd = lastEnd;
      }
      sStart = b.start + wStart;
      sEnd = b.start + wEnd;
    }
    if (sStart >= sEnd) return null;
    var first = map.chars[sStart], last = map.chars[sEnd - 1];
    if (!first || !last) return null;
    var range = document.createRange();
    try {
      range.setStart(first.n, first.o);
      range.setEnd(last.n, last.o + 1);
    } catch (e) { return null; }
    return range;
  }

  /* Resolve a topicAnchor {kind, ...} (plan 4.2) to its target:
     sentence/word to a Range in the segment's resolved element,
     term to the [data-k] span in its card, part to the id inside
     its figure, card to the eq-card element, line to the card's
     .eq-line. Null when the target does not exist on the page: the
     player shows no second marker for that discussion, never
     crashes, and the main marker is unaffected. */
  function topicUnitFor(seg, unit) {
    var topic = seg.topicAnchor;
    if (!topic || !topic.kind) return null;
    if (topic.kind === 'sentence' || topic.kind === 'word') {
      if (!unit || !unit.el) return null;
      var range = sentenceRangeFor(unit.el, topic.sentence, topic.word);
      if (!range) return null;
      return { kind: topic.kind, range: range, container: unit.el };
    }
    if (topic.kind === 'term') {
      var cardEl = null;
      if (seg.elementRef && seg.elementRef.card) cardEl = document.getElementById(seg.elementRef.card);
      if (!cardEl && unit && unit.cardDomId) cardEl = document.getElementById(unit.cardDomId);
      if (!cardEl && unit && unit.el) {
        var n = unit.el;
        while (n && !(n.classList && n.classList.contains('eq-card'))) n = n.parentNode;
        cardEl = n;
      }
      var span = null;
      if (cardEl) span = cardEl.querySelector('[data-k="' + topic.term + '"]');
      if (!span) span = document.querySelector('[data-k="' + topic.term + '"]');
      if (!span) return null;
      var cardId = null;
      var c = span;
      while (c && !(c.classList && c.classList.contains('eq-card'))) c = c.parentNode;
      if (c && c.id) cardId = c.id;
      return { kind: 'term', el: span, cardId: cardId };
    }
    if (topic.kind === 'part') {
      var figEl = null;
      if (unit && unit.kind === 'figure' && unit.el) figEl = unit.el;
      if (!figEl && seg.domId) figEl = document.getElementById(seg.domId);
      if (!figEl && seg.element) figEl = document.getElementById(seg.element);
      var partEl = null;
      if (figEl) partEl = figEl.querySelector('[id="' + topic.part + '"]');
      if (!partEl) partEl = document.getElementById(topic.part);
      if (!partEl) return null;
      return { kind: 'part', el: partEl, partId: topic.part };
    }
    if (topic.kind === 'card' || topic.kind === 'line') {
      var cardEl2 = null;
      if (topic.card) cardEl2 = document.getElementById(topic.card);
      if (!cardEl2 && unit && unit.el) {
        var n2 = unit.el;
        while (n2 && !(n2.classList && n2.classList.contains('eq-card'))) n2 = n2.parentNode;
        cardEl2 = n2;
      }
      if (!cardEl2) return null;
      if (topic.kind === 'card') return { kind: 'card', el: cardEl2, cardId: topic.card || cardEl2.id };
      var lines = cardEl2.querySelectorAll('.eq-line');
      var lineEl = lines[Number(topic.line) - 1];
      if (!lineEl) return null;
      return { kind: 'line', el: lineEl, cardId: topic.card || cardEl2.id };
    }
    if (topic.kind === 'band' || topic.kind === 'code') {
      var preEl = null;
      if (topic.code) preEl = document.getElementById(topic.code);
      if (!preEl && unit && unit.el) {
        preEl = (unit.el.tagName && unit.el.tagName.toLowerCase() === 'pre') ? unit.el
          : (unit.el.closest ? (unit.el.closest('pre') || preForCodeNotes(unit.el)) : null);
      }
      if (!preEl) return null;
      var bNo = Number(topic.band || topic.line || 1);
      var bandEl = ensureCodeBandOverlay(preEl, isNaN(bNo) ? 1 : bNo, 1);
      if (!bandEl) return null;
      return { kind: 'code', el: bandEl, band: bNo };
    }
    return null;
  }

  /* The main marker's display unit for a resolved topicAnchor: the
     topic target itself, so the triangle moves to the topic too.
     term: the [data-k] span (updateActiveTerm highlights it). part:
     the figure-part element. card: the card, with linesRegion so
     positionMarker sits on the lines region, live. line: the card's
     line element. sentence/word: the Range in its container. */
  function topicDisplayUnit(topic, seg) {
    if (!topic) return null;
    if (topic.kind === 'term') return { kind: 'term', el: topic.el, section: seg.sectionIndex };
    if (topic.kind === 'part') return { kind: 'figure-part', el: topic.el, section: seg.sectionIndex };
    if (topic.kind === 'card') return { kind: 'card', el: topic.el, cardId: topic.cardId, section: seg.sectionIndex, linesRegion: true };
    if (topic.kind === 'line') return { kind: 'line', el: topic.el, cardId: topic.cardId, section: seg.sectionIndex };
    if (topic.range) return { kind: topic.kind, el: topic.container, range: topic.range, section: seg.sectionIndex };
    return null;
  }

  /* The first visible display line of a card, live at each call:
     the card marker (main and ring) sits on that line for a card
     topic. The union of all lines put the marker below the whole
     card, off screen during a student question while the ring sat
     below it too. The rect is trimmed to the line's rendered
     equation content (the KaTeX boxes), never the full-width line
     block: centering on the block put the ring in empty space
     beside a left-aligned equation, pointing at nothing. A line
     with no rendered math keeps its block rect. Null when the
     card has no visible line. */
  function cardLinesRect(cardEl) {
    if (!cardEl || !cardEl.querySelectorAll) return null;
    var lines = cardEl.querySelectorAll('.eq-line');
    for (var i = 0; i < lines.length; i++) {
      var r = lines[i].getBoundingClientRect();
      if (!(r.width || r.height)) continue;
      var maths = lines[i].querySelectorAll('.katex');
      var box = null;
      for (var j = 0; j < maths.length; j++) {
        var mr = maths[j].getBoundingClientRect();
        if (!(mr.width || mr.height)) continue;
        if (!box) box = { left: mr.left, top: mr.top, right: mr.right, bottom: mr.bottom };
        else {
          if (mr.left < box.left) box.left = mr.left;
          if (mr.top < box.top) box.top = mr.top;
          if (mr.right > box.right) box.right = mr.right;
          if (mr.bottom > box.bottom) box.bottom = mr.bottom;
        }
      }
      if (!box) return r;
      box.width = box.right - box.left;
      box.height = box.bottom - box.top;
      return box;
    }
    return null;
  }

  function topicRectFor(topic) {
    if (!topic) return null;
    if (topic.kind === 'card') {
      var lr = cardLinesRect(topic.el);
      if (lr) return lr;
    }
    if (topic.range) {
      var rs = topic.range.getClientRects();
      if (rs && rs.length) return rs[0];
      return null;
    }
    if (topic.el) return topic.el.getBoundingClientRect();
    return null;
  }

  function topicBoxRectFor(topic) {
    if (!topic) return null;
    if (topic.kind === 'card') {
      var lr = cardLinesRect(topic.el);
      if (lr) return lr;
    }
    if (topic.range && topic.range.getBoundingClientRect) {
      var rr = topic.range.getBoundingClientRect();
      if (rr && (rr.width > 0 || rr.height > 0)) return rr;
    }
    if (topic.el && topic.el.getBoundingClientRect) {
      var er = topic.el.getBoundingClientRect();
      if (er && (er.width > 0 || er.height > 0)) return er;
    }
    if (topic.container && topic.container.getBoundingClientRect) {
      var cr = topic.container.getBoundingClientRect();
      if (cr && (cr.width > 0 || cr.height > 0)) return cr;
    }
    if (state.markedEl && state.markedEl.getBoundingClientRect) {
      var mr = state.markedEl.getBoundingClientRect();
      if (mr && (mr.width > 0 || mr.height > 0)) return mr;
    }
    return null;
  }

  /* Position the big topic highlight box (.wt-topic-box) around the
     discussed topic and anchor the spinning/buffering circle
     (.wt-topic-marker) cleanly at its top-right corner, clamped inside
     the viewport so it never overflows at 390px or covers text. */
  function positionTopicMarker() {
    if (!state.topicEl || !state.topicTarget) return;
    var topic = state.topicTarget;
    var boxR = topicBoxRectFor(topic);
    if (!boxR) return;
    var vw = window.innerWidth || document.documentElement.clientWidth || 390;
    var pad = 6;
    var bLeft = Math.max(window.scrollX + 4, boxR.left + window.scrollX - pad);
    var bRight = Math.min(window.scrollX + vw - 4, boxR.right + window.scrollX + pad);
    var bWidth = Math.max(24, bRight - bLeft);
    var bTop = Math.max(window.scrollY + navTop() - 2, boxR.top + window.scrollY - pad);
    var bBottom = boxR.bottom + window.scrollY + pad;
    var bHeight = Math.max(24, bBottom - bTop);
    if (state.topicBoxEl) {
      var boxSig = [bLeft, bTop, bWidth, bHeight].map(function (v) { return Math.round(v * 2) / 2; }).join(',');
      if (state.topicBoxSig !== boxSig) {
        state.topicBoxSig = boxSig;
        state.topicBoxEl.style.left = bLeft + 'px';
        state.topicBoxEl.style.top = bTop + 'px';
        state.topicBoxEl.style.width = bWidth + 'px';
        state.topicBoxEl.style.height = bHeight + 'px';
      }
    }
    var rleft = Math.min(window.scrollX + vw - 24, bLeft + bWidth - 10);
    if (rleft < window.scrollX + 4) rleft = window.scrollX + 4;
    var rtop = Math.max(window.scrollY + navTop(), bTop - 10);
    var ringSig = Math.round(rleft * 2) / 2 + ',' + Math.round(rtop * 2) / 2;
    if (state.topicRingSig !== ringSig) {
      state.topicRingSig = ringSig;
      state.topicEl.style.left = rleft + 'px';
      state.topicEl.style.top = rtop + 'px';
    }
  }

  function showTopicMarker(topic, mode) {
    var targetNode = topic ? (topic.range ? topic.container : topic.el) : null;
    /* updateForTime calls this every animation frame. Rebuilding the
       ResizeObserver and re-applying the SVG highlight every frame
       churns layout and paint, and the steady purple box blinks a
       few seconds after it appears when a resize or scroll re-render
       lands. Same target and mode: keep the existing box, ring,
       observer, and highlight, and only reposition. */
    if (state.topicBoxEl && state.topicEl && state.topicTarget && topic &&
        state.topicMode === mode &&
        (state.topicTarget.el || state.topicTarget.container) === (topic.el || topic.container) &&
        state.topicTarget.range === topic.range) {
      positionTopicMarker();
      return;
    }
    state.topicMode = mode;
    state.topicBoxSig = null;
    state.topicRingSig = null;
    if (targetNode) openEnclosingDropdown(targetNode);
    if (!state.topicBoxEl) {
      var box = document.createElement('div');
      box.className = 'wt-topic-box wt-ui';
      box.setAttribute('aria-hidden', 'true');
      document.body.appendChild(box);
      state.topicBoxEl = box;
    }
    if (!state.topicEl) {
      var m = document.createElement('div');
      m.className = 'wt-topic-marker wt-ui';
      m.setAttribute('aria-hidden', 'true');
      m.appendChild(svgRing());
      document.body.appendChild(m);
      state.topicEl = m;
    }
    var isSecond = mode === 'second';
    state.topicBoxEl.classList.toggle('wt-speaker-second', isSecond);
    state.topicBoxEl.classList.toggle('wt-speaker-exchange', !isSecond);
    state.topicEl.classList.toggle('wt-speaker-second', isSecond);
    state.topicEl.classList.toggle('wt-speaker-exchange', !isSecond);
    state.topicTarget = topic;
    setSvgPartHighlight(topic && topic.el ? topic.el : null, 'topic');
    positionTopicMarker();
    if ('ResizeObserver' in window) {
      if (state.topicObs) { state.topicObs.disconnect(); state.topicObs = null; }
      if (targetNode) {
        state.topicObs = new ResizeObserver(function () { positionTopicMarker(); });
        state.topicObs.observe(targetNode);
      }
    }
  }

  function hideTopicMarker() {
    if (state.topicBoxEl && state.topicBoxEl.parentNode) state.topicBoxEl.parentNode.removeChild(state.topicBoxEl);
    state.topicBoxEl = null;
    if (state.topicEl && state.topicEl.parentNode) state.topicEl.parentNode.removeChild(state.topicEl);
    state.topicEl = null;
    state.topicTarget = null;
    state.topicMode = null;
    state.topicBoxSig = null;
    state.topicRingSig = null;
    state.topicSeg = null;
    state.convActive = false;
    state.convFromSecond = false;
    state.convTopic = null;
    state.convParaId = null;
    state.convDomId = null;
    state.convSegIdx = -1;
    clearSvgPartHighlight('topic');
    if (state.topicObs) { state.topicObs.disconnect(); state.topicObs = null; }
  }

  function fallbackTopicFromUnit(unit) {
    if (unit && unit.range && unit.el) return { kind: unit.kind || 'sentence', range: unit.range, container: unit.el };
    if (unit && unit.el) return { kind: unit.kind || 'element', el: unit.el };
    if (state.markedRange && state.markedEl) return { kind: 'sentence', range: state.markedRange, container: state.markedEl };
    if (state.markedEl) return { kind: 'element', el: state.markedEl };
    if (state.outlinedEl) return { kind: 'element', el: state.outlinedEl };
    return null;
  }

  /* Generic conversation & second-narrator marker state machine:
     1. When the second narrator speaks (seg.speaker === 'student'/etc.),
        ALWAYS show the big topic highlight box (.wt-topic-box) around the
        discussed topic plus the spinning circle (.wt-topic-marker), falling
        back to the active unit/element if topicAnchor is absent or null.
     2. During the narrator's answer turns on the same topic/paragraph
        (including the immediate answer turn right after a question even if
        it moves to an adjacent explanation paragraph, and direct seeks onto
        an answer turn), KEEP the big topic highlight + spinning buffering
        circle visible.
     3. Clear both as soon as narration moves on to a new topic/paragraph. */
  function updateTopicMarker(seg, unit) {
    if (!seg) { hideTopicMarker(); return; }
    var segs = (state.sidecar && state.sidecar.segments) || [];
    var segIdx = segs.indexOf(seg);
    var second = isSecondNarrator(seg);
    var resolvedTopic = seg.topicAnchor ? topicUnitFor(seg, unit) : null;

    if (second) {
      var topic = resolvedTopic || fallbackTopicFromUnit(unit);
      if (!topic) { hideTopicMarker(); return; }
      state.topicSeg = seg;
      state.convActive = true;
      state.convFromSecond = true;
      state.convTopic = topic;
      state.convParaId = seg.paragraphId || null;
      state.convDomId = seg.domId || null;
      state.convSegIdx = segIdx;
      showTopicMarker(topic, 'second');
      return;
    }

    if (resolvedTopic) {
      state.topicSeg = seg;
      state.convActive = true;
      state.convFromSecond = false;
      state.convTopic = resolvedTopic;
      state.convParaId = seg.paragraphId || state.convParaId || null;
      state.convDomId = seg.domId || state.convDomId || null;
      state.convSegIdx = segIdx;
      showTopicMarker(resolvedTopic, 'exchange');
      return;
    }

    /* Direct seek into an answer turn right after a second-narrator turn:
       reconstruct conversation state from the immediately preceding segment. */
    if (!state.convActive && segIdx > 0 && seg.kind !== 'section_title') {
      var prevSeg = segs[segIdx - 1];
      if (prevSeg && isSecondNarrator(prevSeg)) {
        var prevTopic = (prevSeg.topicAnchor ? topicUnitFor(prevSeg, unit) : null) || fallbackTopicFromUnit(unit);
        if (prevTopic) {
          state.convActive = true;
          state.convFromSecond = true;
          state.convTopic = prevTopic;
          state.convParaId = prevSeg.paragraphId || null;
          state.convDomId = prevSeg.domId || null;
          state.convSegIdx = segIdx - 1;
        }
      }
    }

    if (state.convActive && state.convTopic && seg.kind !== 'section_title') {
      var immediateAnswer = !!(state.convFromSecond && segIdx === state.convSegIdx + 1);
      /* The answer segment itself keeps the box for its whole
         duration. Without this, the first frame shows it, the next
         frame hides it because convFromSecond was consumed, and
         the direct-seek reconstruction below rebuilds it on the
         frame after, so the highlight box blinks every frame a
         few seconds after it appears, through the whole answer. */
      var sameAnswerSeg = segIdx === state.convSegIdx && !state.convFromSecond;
      var samePara = !!(seg.paragraphId && state.convParaId && seg.paragraphId === state.convParaId);
      var isAnswerKind = seg.kind === 'answer' || seg.kind === 'reply';
      if (immediateAnswer || sameAnswerSeg || samePara || isAnswerKind) {
        state.topicSeg = seg;
        state.convFromSecond = false;
        state.convSegIdx = segIdx;
        showTopicMarker(state.convTopic, 'exchange');
        return;
      }
    }

    hideTopicMarker();
  }

  /* The bar's element label while the second marker is up (plan
     4.1): it names the topic, as the same elementNameFor output for
     the topic unit. elementNameFor reads the kind from the segment,
     so this names the equation or figure the topic is in, in the
     same readable form the bar always uses. A raw card or part id
     must never be shown here: it reads as jargon in the bar, and a
     short id breaks the 8-char bar the live checks enforce (P11:
     the card-id label failed RL Basics part 2, rlEpsEq at 7 chars,
     while the live player passed it with 'Equation'). */
  function topicLabelFor(seg, topic) {
    return elementNameFor(seg, topic);
  }

  /* Scroll a rect (a sentence or word Range) so its top lands at
     navTop. Same programmatic-scroll mechanics as scrollToElement,
     but a Range has no element to pass it: the rect is the target.
     No recheck: the marker re-measures the Range every frame, and
     the next anchor change scrolls again if a layout shift moved it. */
  function scrollRectIntoView(rect) {
    var top = navTop(), bottom = visibleBottom();
    var delta;
    if (rect.top < top) delta = rect.top - top;
    else if (rect.top > bottom) delta = rect.top - top;
    else return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    state.progScroll = true;
    state.scrollGen = (state.scrollGen || 0) + 1;
    var gen = state.scrollGen;
    window.scrollBy({ top: delta, behavior: (reduced || state.seekInstant) ? 'auto' : 'smooth' });
    scheduleProgScrollClear(gen);
  }

  function visibleAncestorOrSelf(el) {
    if (!el) return null;
    if (isVisibleBox(el)) return el;
    var n = el.parentNode;
    while (n && n !== document.body && n !== document.documentElement) {
      if (isVisibleBox(n)) return n;
      n = n.parentNode;
    }
    return el;
  }

  function placeMarker(unit) {
    if (!unit || !unit.el) { clearMarker(); return; }
    var useRange = unit.range || null;
    if (useRange) {
      var rr = useRange.getBoundingClientRect ? useRange.getBoundingClientRect() : null;
      if (!rr || (rr.width === 0 && rr.height === 0)) useRange = null;
    }
    var targetEl = useRange ? unit.el : visibleAncestorOrSelf(unit.el);
    /* A sentence or word anchor marks a Range inside the same
       enclosing element: the marked element does not change, but
       the Range does, so update it before re-positioning. An
       element anchor clears any Range from a previous sentence. */
    if (state.markedEl === targetEl && state.markerEl) {
      setReadingRange(useRange ? readingRangeForUnit(unit) : null);
      state.markedRange = useRange;
      state.markedSentenceRange = useRange ? (unit.sentenceRange || null) : null;
      state.markedKind = unit.kind || null;
      state.markedLinesRegion = !!unit.linesRegion;
      positionMarker();
      return;
    }
    clearMarker(true);
    var m = document.createElement('div');
    m.className = 'wt-marker wt-ui';
    m.setAttribute('aria-hidden', 'true');
    m.appendChild(svgTriangle());
    document.body.appendChild(m);
    state.markerEl = m;
    state.markedEl = targetEl;
    state.markedRange = useRange;
    state.markedSentenceRange = useRange ? (unit.sentenceRange || null) : null;
    state.markedKind = unit.kind || null;
    state.markedLinesRegion = !!unit.linesRegion;
    targetEl.setAttribute('aria-current', 'true');
    setSvgPartHighlight(targetEl, 'active');
    setReadingRange(useRange ? readingRangeForUnit(unit) : null);
    positionMarker();
    if ('ResizeObserver' in window) {
      state.resizeObs = new ResizeObserver(function () { positionMarker(); });
      state.resizeObs.observe(targetEl);
    }
  }

  function setSectionOutline(sectionIndex) {
    if (state.currentSection === sectionIndex) return;
    if (state.outlinedEl) state.outlinedEl.classList.remove('wt-section-current');
    state.outlinedEl = null;
    state.currentSection = sectionIndex;
    var target = null;
    if (sectionIndex === 0) target = document.querySelector('h1');
    else {
      var h2s = document.querySelectorAll('h2');
      target = h2s[sectionIndex - 1] || null;
    }
    if (target) {
      target.classList.add('wt-section-current');
      state.outlinedEl = target;
    }
  }

  function barHeight() { return state.bar ? state.bar.offsetHeight : 0; }

  /* The top of the readable area: below the fixed site nav, with a
     small gap. Measured from the nav itself, so it holds on every
     page at every width; 73 is the fallback when no nav is found
     (65 px nav plus 8 px gap). Every scroll in the player lands the
     marked element here, never at viewport top 0, where the nav
     would cover it. */
  function navTop() {
    if (document.documentElement.classList.contains('wt-nav-min')) return 10;
    var nav = document.querySelector('.topnav');
    if (nav) {
      var h = nav.offsetHeight;
      if (h > 0) return h + 8;
    }
    return 73;
  }

  /* Scroll an element so its top sits at navTop, used when the
     element must be the thing on screen, for example an equation
     line whose explanation block sits below it. */
  function scrollToNavTop(el) {
    var r = el.getBoundingClientRect();
    var delta = r.top - navTop();
    if (Math.abs(delta) < 2) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    state.progScroll = true;
    state.scrollGen = (state.scrollGen || 0) + 1;
    var gen = state.scrollGen;
    window.scrollBy({ top: delta, behavior: (reduced || state.seekInstant) ? 'auto' : 'smooth' });
    scheduleProgScrollClear(gen);
  }

  /* The eq-why div that explains one equation line: same card, same
     data-eqline. Null when the line has no explanation block. */
  function eqWhyForLine(unit) {
    if (!unit || !unit.el || !unit.el.getAttribute) return null;
    var lineNo = unit.el.getAttribute('data-eqline');
    if (lineNo === null || lineNo === '') return null;
    var card = unit.el;
    while (card && !(card.classList && card.classList.contains('eq-card'))) card = card.parentNode;
    if (!card) return null;
    var whys = card.querySelectorAll('.eq-why[data-eqline], .eq-why-part[data-eqline]');
    for (var i = 0; i < whys.length; i++) {
      if (whys[i].getAttribute('data-eqline') === lineNo) return whys[i];
    }
    return null;
  }

  function sheetHeight() {
    if (state.chaptersSheet && state.chaptersSheet.parentNode) return state.chaptersSheet.offsetHeight;
    if (state.musicSheet && state.musicSheet.parentNode) return state.musicSheet.offsetHeight;
    if (state.transcriptPanel && state.transcriptPanel.parentNode && window.innerWidth <= 640) return state.transcriptPanel.offsetHeight;
    return 0;
  }

  function visibleBottom() {
    return window.innerHeight - barHeight() - sheetHeight();
  }

  /* Scroll an element into view, keeping its top, where the marker
     sits, on screen. An element taller than the visible area never
     scrolls to its bottom, or the top and the marker go off screen
     above it; it stays where its top is visible. A short element
     scrolls just enough to show its bottom too. */
  /* A figure, a part of one, or a tool inside one scrolls the whole
     enclosing figure, caption included, never the part or the demo
     alone: scrolling the part leaves the caption under the player
     bar, and scrolling the demo leaves the caption below it out of
     view. Anything outside a figure scrolls itself, as before. */
  function enclosingFigure(el) {
    var n = el;
    while (n) {
      if (n.tagName && n.tagName.toLowerCase() === 'figure') return n;
      n = n.parentNode;
    }
    return null;
  }
  function scrollToElement(el, noRecheck, instant) {
    el = enclosingFigure(el) || el;
    var r = el.getBoundingClientRect();
    var bottom = visibleBottom();
    var top = navTop();
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var delta;
    if (r.top < top) delta = r.top - top;
    else if (r.top > bottom) delta = r.top - top;
    else if (r.height <= bottom && r.bottom > bottom) {
      delta = r.bottom - bottom + 8;
      /* Never scroll the element's own top above the nav: an
         element taller than the visible area keeps its top below
         the nav and its bottom below the fold, rather than hiding
         its top under the nav to show its bottom. */
      if (r.top - delta < top) delta = r.top - top;
      if (delta <= 0) return;
    }
    else return;
    state.progScroll = true;
    state.scrollGen = (state.scrollGen || 0) + 1;
    var gen = state.scrollGen;
    window.scrollBy({ top: delta, behavior: (reduced || instant || state.seekInstant) ? 'auto' : 'smooth' });
    scheduleProgScrollClear(gen);
    /* A layout shift above the page (the top audio row changing
       height while the walkthrough plays) moves the figure between
       the scroll being measured and it settling, so the figure can
       land under the nav or the bar. When the scroll settles,
       measure again and scroll once more if the figure is still
       covered. The generation guard keeps a newer scroll from
       being re-checked by an older one. */
    if (!noRecheck) {
      /* A smooth scroll can be cancelled mid-flight by a layout shift
         above the page (an eq drop closing collapses the card, and
         scroll anchoring moves the page under the animation). The
         recheck below used to retry once, smoothly, and never again:
         if that retry was cancelled too, the page sat wherever the
         collapse left it until the next segment scrolled. The recheck
         now retries instantly (an instant jump cannot be cancelled
         mid-flight) and re-arms itself up to 3 attempts, so the target
         lands once the shift settles. The generation guard still keeps
         a stale recheck from firing after a newer scroll, and the
         following check still never drags the page back under a reader
         who scrolled away. */
      var armRecheck = function (attemptsLeft) {
        var recheckGen = state.scrollGen;
        var recheck = function () {
          window.removeEventListener('scrollend', recheck);
          clearTimeout(state.scrollRecheckTimer);
          if (state.scrollGen !== recheckGen) return;
          /* The reader may have scrolled away in the meantime; the
             recheck never drags the page back under them. */
          if (!state.following) return;
          var rr = el.getBoundingClientRect();
          var bb = visibleBottom();
          var tt = navTop();
          var covered = (rr.top < tt - 2) || (rr.height <= bb - tt && rr.bottom > bb + 2);
          if (covered) scrollToElement(el, true, true);
          /* Re-arm even when the target reads fine: a layout shift
             above the page (an eq drop still closing) can move it
             after this check, and the previous shape stopped watching
             the moment one check read fine, so a late shift left the
             target above the viewport until the next segment scrolled.
             The attempt budget still bounds the watch to three checks. */
          if (attemptsLeft > 1) armRecheck(attemptsLeft - 1);
        };
        if ('onscrollend' in window) window.addEventListener('scrollend', recheck);
        /* 600 ms, not 1200: the check that reads the walkthrough waits
           2000 ms after a seek, and a late eq-drop collapse can move the
           target after the first recheck reads it fine. A 600 ms cadence
           gets the re-armed check (and its instant retry) in before that
           read; scrollend still fires the recheck sooner when the smooth
           scroll settles first. */
        state.scrollRecheckTimer = setTimeout(recheck, 600);
      };
      armRecheck(3);
    }
  }

  /* Clear the programmatic-scroll flag when the scroll ends. The
     generation keeps an old scroll's end from clearing the flag during
     a newer scroll: a new scroll cancels the old one, the old one's
     scrollend fires at once, and without the guard it would clear the
     flag while the new scroll is still running, so the scroll listener
     would read the new scroll as the reader scrolling away and stop
     following. A safety timer covers a scrollend that never fires. */
  function scheduleProgScrollClear(gen) {
    clearTimeout(state.scrollTimer);
    function clearIfCurrent() {
      if (state.scrollGen === gen) state.progScroll = false;
    }
    if ('onscrollend' in window) {
      var onEnd = function () {
        window.removeEventListener('scrollend', onEnd);
        /* A smooth scroll can still fire a scroll event or two after
           scrollend (the compositor settling), and the scroll listener
           would read those as the reader scrolling away and stop
           following. Keep the flag up a short beat past the end so
           those trailing events still read as the program's own
           scroll. A wheel or touch always clears it at once, so a
           real grab still stops following immediately. */
        clearTimeout(state.scrollTimer);
        state.scrollTimer = setTimeout(clearIfCurrent, 300);
      };
      window.addEventListener('scrollend', onEnd);
    }
    state.scrollTimer = setTimeout(clearIfCurrent, 2000);
  }

  /* A stepped equation card hides every line except the active one
     (the page CSS hides a line without eq-active, and the tool steps
     the card by moving eq-active between lines). When the narration
     names a line of such a card, activate that line first, setting
     eq-active on it and clearing it from the others, so the audio,
     the marker and the visible line always agree and the player never
     narrates a hidden line. A plain card shows all its lines, so the
     player leaves it alone: the card is only stepped when a line
     without eq-active is display none, read from the page's own CSS.
     The named line's eq-why div carries the same data-eqline, so it
     is activated with the line. */
  /* ---------- drop-downs, term highlight, and tools (plan 4.3, 37.2, 40) ---------- */

  /* Open the drop-down for the equation the narration has reached,
     and close every other one. Runs in updateForTime after
     resolveSegment and before activateEqLine and placeMarker, so the
     marker never points at a part inside a closed drop-down. The
     equation comes from either the segment or the unit: the
     segment's elementRef.equation when the segment carries it
     (claim segments name the drop-down they open), else
     unit.equation on term, part and drop-down units, else the
     unit element's data-equation on line units. Dispatch order: a
     plot unit (kind 'figure', or a part of one, kind
     'figure-part') leaves the open state unchanged, so the
     drop-down stays open from the claim through the Example; every
     other unit closes every open drop-down in every card first,
     then opens the derived equation's drop-down in its card, or
     opens nothing when the unit names no equation, which is how the
     last drop-down of a card closes when the narration moves to the
     next card's group talk. Only the eq-open class is toggled here;
     the page CSS hides a closed drop-down and shows an open one.
     The player never hides a line: the drop-down open and close is
     the only visibility change this drives. */
  /* Close every open equation drop-down, in every card. The group-talk
     behavior closes them all and opens none, so all the lines of the
     card show together; openEqDrop below closes them all first too. */
  function setEqDropOpen(drop, open) {
    if (!drop) return;
    if (open) drop.classList.add('eq-open');
    else drop.classList.remove('eq-open');
    var head = drop.querySelector && drop.querySelector('.eq-drop-head');
    if (head) head.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function bindEqDropReaderState() {
    if (window.__wtUniversalDropsBound || state.eqDropBound) return;
    state.eqDropBound = true;
    document.addEventListener('click', function (ev) {
      var head = ev.target && ev.target.closest ? ev.target.closest('.eq-drop-head') : null;
      if (!head) return;
      var drop = head.closest ? head.closest('.eq-drop') : null;
      if (!drop) return;
      /* Mark reader-controlled until narration leaves this dropdown. */
      setTimeout(function () {
        drop.setAttribute('data-wt-reader', drop.classList.contains('eq-open') ? 'open' : 'closed');
      }, 0);
    }, true);
  }

  function closeAllEqDrops(force) {
    var open = document.querySelectorAll('.eq-drop.eq-open');
    for (var i = 0; i < open.length; i++) {
      if (!force && open[i].getAttribute('data-wt-reader') === 'open') continue;
      setEqDropOpen(open[i], false);
      if (force) open[i].removeAttribute('data-wt-reader');
    }
  }

  function openEqDrop(unit, seg) {
    bindEqDropReaderState();
    if (!unit || !unit.el) return;
    if (unit.kind === 'figure' || unit.kind === 'figure-part') return;
    var eq = null;
    if (seg && seg.elementRef && seg.elementRef.equation) eq = seg.elementRef.equation;
    else if (unit.equation) eq = unit.equation;
    else if (unit.el.getAttribute) eq = unit.el.getAttribute('data-equation');
    var cardEl = null;
    if (unit.cardDomId) cardEl = document.getElementById(unit.cardDomId);
    if (!cardEl && seg && seg.elementRef && seg.elementRef.card) cardEl = document.getElementById(seg.elementRef.card);
    if (!cardEl && unit.el) {
      var n = unit.el;
      while (n && !(n.classList && n.classList.contains('eq-card'))) n = n.parentNode;
      cardEl = n;
    }
    var drop = null;
    if (cardEl && !drop && cardEl.querySelector) {
      if (eq) {
        drop = document.getElementById((cardEl.id || '') + '-' + eq + '-drop');
        if (!drop) {
          var esc = (window.CSS && CSS.escape) ? CSS.escape(eq) : String(eq).replace(/"/g, '\\"');
          drop = cardEl.querySelector('.eq-drop[data-equation="' + esc + '"]');
        }
      }
      if (!drop) drop = cardEl.querySelector('.eq-drop');
    }
    closeAllEqDrops(false);
    state.playerDrop = drop;
    if (!drop) return;
    if (drop.getAttribute('data-wt-reader') === 'closed') return;
    setEqDropOpen(drop, true);
  }

  /* Figure & interactive figure notes dropdowns (.fig-drop):
     Same open/close + reader-state contract as .eq-drop. */
  function setFigDropOpen(drop, open) {
    if (!drop) return;
    if (open) {
      drop.classList.add('fig-open');
    } else {
      drop.classList.remove('fig-open');
      drop.classList.remove('eq-open');
      drop.classList.remove('adc-open');
      drop.classList.remove('lti-open');
    }
    var head = drop.querySelector && drop.querySelector('.fig-drop-head, .adc-drop-head, .lti-drop-head');
    if (head) head.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function splitFirstSentenceHtml(html) {
    /* Walk HTML outside tags to find the first real sentence boundary after
       optional "Figure N." / "Figure N:" prefix, without ever splitting
       inside <var>, <code>, <span class="katex">, or decimal numbers. */
    var plain = html.replace(/<[^>]+>/g, '');
    var startOffset = 0;
    var lead = html.match(/^(\s*(?:<[^>]+>\s*)*Figure\s+\d+[\.\:]?\s*(?:<\/[^>]+>\s*)*)/i);
    if (lead) startOffset = lead[1].length;
    var inTag = false;
    var depth = 0;
    var visChars = 0;
    for (var i = startOffset; i < html.length; i++) {
      var ch = html[i];
      if (ch === '<') {
        inTag = true;
        var closeTag = html[i + 1] === '/';
        var selfClose = /<[^>]+\/>/.test(html.slice(i, html.indexOf('>', i) + 1));
        if (closeTag) depth = Math.max(0, depth - 1);
        else if (!selfClose && !/^<(br|hr|img|input)\b/i.test(html.slice(i, i + 8))) depth++;
        continue;
      }
      if (ch === '>') { inTag = false; continue; }
      if (inTag) continue;
      visChars++;
      if (depth === 0 && visChars >= 12 && (ch === '.' || ch === '!' || ch === '?')) {
        var next = html[i + 1] || '';
        var prev = html[i - 1] || '';
        /* Skip decimal numbers like 0.5 and common abbreviations */
        if (ch === '.' && /\d/.test(prev) && /\d/.test(next)) continue;
        var before = html.slice(Math.max(0, i - 6), i + 1).toLowerCase();
        if (/(?:\bfig\.|\be\.g\.|\bi\.e\.|\bvs\.|\betc\.|\bno\.|\bdr\.)$/.test(before)) continue;
        if (!next || /\s|<\/?(?:p|div|br|span)\b/i.test(html.slice(i + 1, i + 10))) {
          var rest = html.slice(i + 1).trim();
          var restPlain = rest.replace(/<[^>]+>/g, '').trim();
          if (restPlain.length >= 35) {
            return [html.slice(0, i + 1).trim(), rest];
          }
        }
      }
    }
    return null;
  }

  function enhanceFigDrops() {
    if (state.figDropsEnhanced) return;
    state.figDropsEnhanced = true;
    var figs = document.querySelectorAll('figure');
    for (var i = 0; i < figs.length; i++) {
      var fig = figs[i];
      /* Absorb an immediately following orphan <ol class="fig-notes"> outside <figure> */
      var nextSib = fig.nextElementSibling;
      if (nextSib && nextSib.tagName === 'OL' && nextSib.classList.contains('fig-notes')) {
        var existingDrop = fig.querySelector('.fig-drop');
        if (existingDrop) {
          var eb = existingDrop.querySelector('.fig-drop-body');
          if (eb) eb.appendChild(nextSib);
        } else {
          var ndrop = document.createElement('div');
          ndrop.className = 'fig-drop wt-ui';
          var nbtn = document.createElement('button');
          nbtn.type = 'button';
          nbtn.className = 'fig-drop-head';
          nbtn.textContent = 'Notes';
          nbtn.setAttribute('aria-expanded', 'false');
          nbtn.setAttribute('aria-label', 'Toggle figure notes');
          var nbody = document.createElement('div');
          nbody.className = 'fig-drop-body';
          nbody.appendChild(nextSib);
          ndrop.appendChild(nbtn);
          ndrop.appendChild(nbody);
          fig.appendChild(ndrop);
        }
      }
      /* Figure description/discussion paragraphs sit inside the dropdown,
         never outside it (FIG-4). A description block is the consecutive
         <p> run right after the figure whose first paragraph links back to
         this figure (a.xref) or opens with "Figure N". Units are enumerated
         before enhanceFigDrops runs, so moving these nodes keeps narration
         anchors and fingerprints intact; the marker redirects to the
         figure visual for units inside .fig-drop-body. */
      var descParas = [];
      var sib = fig.nextElementSibling;
      if (sib && sib.tagName === 'P') {
        var firstTxt = (sib.textContent || '').trim();
        var linksBack = !!(fig.id && sib.querySelector && sib.querySelector('a.xref[href="#' + fig.id + '"]'));
        if (linksBack || /^Figure\s+\d+\b/.test(firstTxt)) {
          while (sib && sib.tagName === 'P' && descParas.length < 6 &&
                 !sib.classList.contains('crumb') && !sib.classList.contains('tabs-label')) {
            descParas.push(sib);
            sib = sib.nextElementSibling;
          }
        }
      }
      var drop = fig.querySelector('.fig-drop');
      var cap = fig.querySelector('figcaption');
      if (!drop && (cap || descParas.length)) {
        var fullTxt = cap ? (cap.textContent || '').trim() : '';
        var parts = (cap && fullTxt.length >= 75) ? splitFirstSentenceHtml(cap.innerHTML) : null;
        if (parts || descParas.length) {
          if (parts && cap) cap.innerHTML = parts[0];
          drop = document.createElement('div');
          drop.className = 'fig-drop wt-ui';
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'fig-drop-head';
          btn.textContent = 'Notes';
          btn.setAttribute('aria-expanded', 'false');
          btn.setAttribute('aria-label', 'Toggle figure notes');
          var body = document.createElement('div');
          body.className = 'fig-drop-body';
          if (parts) body.innerHTML = parts[1];
          drop.appendChild(btn);
          drop.appendChild(body);
          if (cap && cap.parentNode) cap.parentNode.insertBefore(drop, cap.nextSibling);
          else fig.appendChild(drop);
        }
      }
      if (drop && descParas.length) {
        var dbody = drop.querySelector('.fig-drop-body');
        if (dbody) {
          for (var d = 0; d < descParas.length; d++) {
            descParas[d].setAttribute('data-wt-fig-desc', '1');
            dbody.appendChild(descParas[d]);
          }
        }
      }
    }
    enhanceEqDrops();
    pruneEmptyDrops();
    bindInteractiveSvgParts();
  }

  /* Audio-synced SVG spotlight + tactile click-to-inspect on all .mtd-svg figures. */
  function clearSvgPartHighlight(mode) {
    var cls = mode === 'topic' ? 'wt-part-topic' : 'wt-part-active';
    var prev = document.querySelectorAll('.' + cls);
    for (var i = 0; i < prev.length; i++) prev[i].classList.remove(cls);
    var svgs = document.querySelectorAll('svg.wt-svg-focus');
    for (var s = 0; s < svgs.length; s++) {
      if (!svgs[s].querySelector('.wt-part-active, .wt-part-topic')) {
        svgs[s].classList.remove('wt-svg-focus');
      }
    }
  }

  function setSvgPartHighlight(el, mode) {
    var wantCls = mode === 'topic' ? 'wt-part-topic' : 'wt-part-active';
    if (el && el.classList && el.classList.contains(wantCls)) return;
    clearSvgPartHighlight(mode);
    if (!el || !el.closest) return;
    var svg = el.closest('svg');
    if (!svg || el === svg || el.closest('defs')) return;
    var cls = mode === 'topic' ? 'wt-part-topic' : 'wt-part-active';
    svg.classList.add('wt-svg-focus');
    el.classList.add(cls);
  }

  function bindInteractiveSvgParts() {
    if (state.svgInteractiveBound) return;
    state.svgInteractiveBound = true;
    document.addEventListener('click', function (ev) {
      if (state.audio && !state.audio.paused) return;
      var t = ev.target;
      var part = t && t.closest ? t.closest('svg.mtd-svg g[id], svg.mtd-svg rect[id], svg.mtd-svg circle[id], svg.mtd-svg path[id], svg.mtd-svg line[id], svg.mtd-svg text[id], svg.mtd-svg polygon[id], svg.mtd-svg ellipse[id], svg.mtd-svg polyline[id]') : null;
      if (part && !part.closest('defs')) {
        if (part.classList.contains('wt-part-active')) {
          clearSvgPartHighlight('active');
        } else {
          setSvgPartHighlight(part, 'active');
        }
        return;
      }
      if (!t || !t.closest || !t.closest('svg.mtd-svg')) {
        clearSvgPartHighlight('active');
      }
    });
  }

  /* Guarantee every visible .eq-drop-head has a clear label (never an unlabeled
     bare triangle on phones, especially on stepped or multi-line cards). */
  function enhanceEqDrops() {
    var drops = document.querySelectorAll('.eq-drop');
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      var head = d.querySelector('.eq-drop-head');
      if (!head) continue;
      if (!(head.textContent || '').trim()) {
        var multi = d.querySelectorAll('.eq-line').length > 1 || !!d.closest('.eq-stepped');
        head.textContent = multi ? 'Equation explanation' : 'Explanation';
      }
    }
  }

  /* Guarantee zero dead/empty dropdown buttons anywhere on the page:
     if an .eq-drop, .fig-drop, or .code-drop body has no text and no media,
     hide its toggle button so readers never click a dropdown that opens nothing. */
  function pruneEmptyDrops() {
    var specs = [
      ['.eq-drop', '.eq-drop-head', '.eq-drop-body'],
      ['.fig-drop', '.fig-drop-head, .adc-drop-head, .lti-drop-head', '.fig-drop-body, .adc-drop-body, .lti-drop-body'],
      ['.code-drop', '.code-drop-head', '.code-drop-body']
    ];
    for (var s = 0; s < specs.length; s++) {
      var drops = document.querySelectorAll(specs[s][0]);
      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        var head = d.querySelector(specs[s][1]);
        var body = d.querySelector(specs[s][2]);
        if (!head) continue;
        var hasContent = !!(body && ((body.textContent || '').trim().length > 0 || body.querySelector('img,svg,table,pre,canvas,video,audio')));
        if (!hasContent) head.style.display = 'none';
      }
    }
  }

  function bindFigDropReaderState() {
    if (window.__wtUniversalDropsBound || state.figDropBound) return;
    state.figDropBound = true;
    document.addEventListener('click', function (ev) {
      var head = ev.target && ev.target.closest ? ev.target.closest('.fig-drop-head') : null;
      if (!head) return;
      var drop = head.closest ? head.closest('.fig-drop') : null;
      if (!drop) return;
      setTimeout(function () {
        drop.setAttribute('data-wt-reader', drop.classList.contains('fig-open') ? 'open' : 'closed');
      }, 0);
    }, true);
  }

  function closeAllFigDrops(force) {
    var open = document.querySelectorAll('.fig-drop.fig-open, .adc-drop.fig-open, .lti-drop.fig-open');
    for (var i = 0; i < open.length; i++) {
      if (!force && open[i].getAttribute('data-wt-reader') === 'open') continue;
      setFigDropOpen(open[i], false);
      if (force) open[i].removeAttribute('data-wt-reader');
    }
  }

  function openFigDrop(unit, seg) {
    bindFigDropReaderState();
    var container = null;
    if (unit && unit.el) {
      var n = unit.el;
      while (n) {
        var tag = n.tagName ? n.tagName.toLowerCase() : '';
        if (tag === 'figure') break;
        if (n.classList && n.classList.contains('demo') && n.querySelector && n.querySelector('.fig-drop, .adc-drop, .lti-drop')) break;
        n = n.parentNode;
      }
      container = n;
    }
    if (!container && seg && (seg.domId || seg.element)) {
      container = document.getElementById(seg.domId || seg.element);
    }
    var drop = (container && container.querySelector) ? container.querySelector('.fig-drop, .adc-drop, .lti-drop') : null;
    closeAllFigDrops(false);
    state.playerFigDrop = drop;
    if (!drop) return;
    if (drop.getAttribute('data-wt-reader') === 'closed') return;
    setFigDropOpen(drop, true);
  }

  function isVisibleBox(el) {
    if (!el || !el.getBoundingClientRect) return false;
    var r = el.getBoundingClientRect();
    return !!(r && (r.width > 0 || r.height > 0));
  }

  /* Resolve the visible equation .eq-line for an eqwhy notes unit so the marker
     always follows the equation itself, never the dropdown text under it. */
  function eqLineForEqWhy(unit, seg) {
    if (!unit || !unit.el) return null;
    var sec = seg ? seg.sectionIndex : unit.section;
    var drop = unit.el.closest ? unit.el.closest('.eq-drop') : null;
    if (drop) {
      var lineInDrop = drop.querySelector('.eq-line');
      if (isVisibleBox(lineInDrop)) return unitForElement(lineInDrop, 'equation', sec, unit.ordinal);
    }
    var cardEl = null;
    if (seg && seg.elementRef && seg.elementRef.card) cardEl = document.getElementById(seg.elementRef.card);
    if (!cardEl && unit.cardDomId) cardEl = document.getElementById(unit.cardDomId);
    if (!cardEl && unit.el.closest) cardEl = unit.el.closest('.eq-card');
    if (cardEl) {
      var eq = (seg && seg.elementRef && seg.elementRef.equation) || unit.equation;
      if (eq) {
        var esc = (window.CSS && CSS.escape) ? CSS.escape(eq) : String(eq).replace(/"/g, '\\"');
        var byEq = cardEl.querySelector('.eq-line[data-equation="' + esc + '"]');
        if (isVisibleBox(byEq)) return unitForElement(byEq, 'equation', sec, unit.ordinal);
      }
      if (seg && seg.elementRef && typeof seg.elementRef.line !== 'undefined') {
        var frags = eqLineFragments(cardEl, seg.elementRef.line);
        if (frags.length && isVisibleBox(frags[0])) return unitForElement(frags[0], 'equation', seg.sectionIndex, seg.elementRef.line);
      }
      var allLines = cardEl.querySelectorAll('.eq-line');
      for (var i = 0; i < allLines.length; i++) {
        if (isVisibleBox(allLines[i])) return unitForElement(allLines[i], 'equation', sec, unit.ordinal);
      }
      if (isVisibleBox(cardEl)) return unitForElement(cardEl, 'equation', sec, unit.ordinal);
    }
    return null;
  }

  /* If a unit points inside .fig-drop, figcaption, .caption, or <figure> itself,
     redirect the marker back to the figure's visual (.demo / <svg> / <img> / <canvas>). */
  function visualTargetForFigDrop(unit, seg) {
    if (!unit || !unit.el || !unit.el.closest) return null;
    var el = unit.el;
    var isFigText = !!(el.closest('.fig-drop-body, .fig-drop, figcaption, .caption') || el.tagName === 'FIGURE');
    if (!isFigText) return null;
    var container = el.tagName === 'FIGURE' ? el : (el.closest('figure') || el.closest('.demo'));
    if (!container) return null;
    var vis = container.querySelector('.demo') ||
              container.querySelector('svg, img, canvas, table') ||
              container.querySelector(':scope > :not(figcaption):not(.caption):not(.fig-drop):not(.adc-drop):not(.lti-drop)') ||
              container;
    return unitForElement(vis, vis.classList && vis.classList.contains('demo') ? 'tool' : 'figure', seg ? seg.sectionIndex : unit.section, unit.ordinal);
  }

  /* ---------- code notes dropdowns (.code-drop) & per-band code markers ---------- */

  function setCodeDropOpen(drop, open) {
    if (!drop) return;
    if (open) drop.classList.add('code-open');
    else drop.classList.remove('code-open');
    var head = drop.querySelector && drop.querySelector('.code-drop-head');
    if (head) head.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function bindCodeDropReaderState() {
    if (window.__wtUniversalDropsBound || state.codeDropBound) return;
    state.codeDropBound = true;
    document.addEventListener('click', function (ev) {
      var head = ev.target && ev.target.closest ? ev.target.closest('.code-drop-head') : null;
      if (!head) return;
      var drop = head.closest ? head.closest('.code-drop') : null;
      if (!drop) return;
      var willOpen = !drop.classList.contains('code-open');
      setCodeDropOpen(drop, willOpen);
      drop.setAttribute('data-wt-reader', willOpen ? 'open' : 'closed');
    }, false);
  }

  function enhanceCodeDrops() {
    if (state.codeDropsEnhanced) return;
    state.codeDropsEnhanced = true;
    bindCodeDropReaderState();
    var notes = document.querySelectorAll('ol.cs-notes');
    for (var i = 0; i < notes.length; i++) {
      var ol = notes[i];
      if (ol.closest && ol.closest('.code-drop')) continue;
      var parent = ol.parentNode;
      if (!parent) continue;
      var drop = document.createElement('div');
      drop.className = 'code-drop';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-drop-head';
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = 'Code notes';
      var body = document.createElement('div');
      body.className = 'code-drop-body';
      parent.insertBefore(drop, ol);
      body.appendChild(ol);
      drop.appendChild(btn);
      drop.appendChild(body);
    }
  }

  function preForCodeNotes(el) {
    if (!el) return null;
    var root = (el.closest && el.closest('.code-drop')) || (el.closest && el.closest('ol.cs-notes')) || el;
    var sib = root.previousElementSibling;
    while (sib) {
      if (sib.tagName && sib.tagName.toLowerCase() === 'pre') return sib;
      if (sib.querySelector) {
        var innerPre = sib.querySelector('pre');
        if (innerPre) return innerPre;
      }
      if (sib.tagName && /^H[1-4]$|^SECTION$|^FIGURE$/.test(sib.tagName)) break;
      sib = sib.previousElementSibling;
    }
    return null;
  }

  function dropForPre(preEl) {
    if (!preEl) return null;
    var sib = preEl.nextElementSibling;
    while (sib) {
      if (sib.classList && sib.classList.contains('code-drop')) return sib;
      if (sib.querySelector) {
        var d = sib.querySelector('.code-drop');
        if (d) return d;
      }
      if (sib.tagName && /^H[1-4]$|^PRE$|^SECTION$|^FIGURE$/.test(sib.tagName)) break;
      sib = sib.nextElementSibling;
    }
    return null;
  }

  function closeAllCodeDrops(force) {
    var open = document.querySelectorAll('.code-drop.code-open');
    for (var i = 0; i < open.length; i++) {
      if (!force && open[i].getAttribute('data-wt-reader') === 'open') continue;
      setCodeDropOpen(open[i], false);
      if (force) open[i].removeAttribute('data-wt-reader');
    }
  }

  function openCodeDrop(unit, seg) {
    enhanceCodeDrops();
    enhanceFigDrops();
    bindFigDropReaderState();
    relayoutCodeSections();
    window.addEventListener('load', relayoutCodeSections);
    window.addEventListener('resize', relayoutCodeSections);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayoutCodeSections);
    setTimeout(relayoutCodeSections, 400);
    var drop = null;
    if (unit && unit.el) {
      if (unit.el.closest) drop = unit.el.closest('.code-drop');
      if (!drop) {
        var pre = (unit.el.tagName && unit.el.tagName.toLowerCase() === 'pre') ? unit.el : (unit.el.closest ? unit.el.closest('pre') : null);
        if (pre) drop = dropForPre(pre);
      }
    }
    closeAllCodeDrops(false);
    state.playerCodeDrop = drop;
    if (!drop) return;
    if (drop.getAttribute('data-wt-reader') === 'closed') return;
    setCodeDropOpen(drop, true);
  }

  function clearCodeBand() {
    var old = document.querySelectorAll('.wt-code-band');
    for (var i = 0; i < old.length; i++) {
      if (old[i].parentNode) old[i].parentNode.removeChild(old[i]);
    }
  }

  function parseCodeRanges(preEl) {
    var raw = (preEl.getAttribute && preEl.getAttribute('data-cs')) || '';
    var out = [];
    if (raw) {
      var parts = raw.split(',');
      for (var i = 0; i < parts.length; i++) {
        var m = parts[i].trim().match(/^(\d+)(?:-(\d+))?$/);
        if (m) out.push([+m[1], +(m[2] || m[1])]);
      }
    }
    return out;
  }

  function codeLineRangeRect(preEl, codeEl, startLine, endLine) {
    try {
      var walker = document.createTreeWalker(codeEl, NodeFilter.SHOW_TEXT);
      var line = 1;
      var sNode = null, sOff = 0, eNode = null, eOff = 0;
      var node;
      while ((node = walker.nextNode())) {
        var v = node.nodeValue || '';
        for (var i = 0; i < v.length; i++) {
          if (line === startLine && !sNode && v[i] !== '\n') { sNode = node; sOff = i; }
          if (line >= startLine && line <= endLine && v[i] !== '\n') { eNode = node; eOff = i + 1; }
          if (v[i] === '\n') line++;
          if (line > endLine) break;
        }
        if (line > endLine) break;
      }
      if (!sNode || !eNode) return null;
      var r = document.createRange();
      r.setStart(sNode, sOff);
      r.setEnd(eNode, eOff);
      var br = r.getBoundingClientRect();
      var pr = preEl.getBoundingClientRect();
      if (!br || !pr || br.height <= 0) return null;
      return { top: br.top - pr.top + preEl.scrollTop, height: br.height };
    } catch (e) { return null; }
  }

  /* Canonical code-section band colors: 1=blue, 2=orange, 3=green, 4=purple, 5=coral, 6=cyan */
  var CODE_BAND_RGB = [
    '121,184,255',
    '255,171,112',
    '133,232,157',
    '210,168,255',
    '255,161,152',
    '118,227,234'
  ];

  function relayoutCodeSections() {
    var pres = document.querySelectorAll('pre.cs');
    for (var pi = 0; pi < pres.length; pi++) {
      var pre = pres[pi];
      var code = pre.querySelector('code');
      if (!code) continue;
      var ranges = parseCodeRanges(pre);
      if (!ranges.length) continue;
      var cs = window.getComputedStyle ? getComputedStyle(code) : null;
      var pcs = window.getComputedStyle ? getComputedStyle(pre) : null;
      var lh = (cs && parseFloat(cs.lineHeight)) || 20;
      var pt = (pcs && parseFloat(pcs.paddingTop)) || 12;
      if (pcs && pcs.position === 'static') pre.style.position = 'relative';
      var old = pre.querySelectorAll('.cs-g');
      for (var j = 0; j < old.length; j++) pre.removeChild(old[j]);
      var imgs = [], sizes = [], pos = [];
      for (var i = 0; i < ranges.length; i++) {
        var a = ranges[i][0], b = ranges[i][1];
        var rgb = CODE_BAND_RGB[i % CODE_BAND_RGB.length];
        var measured = codeLineRangeRect(pre, code, a, b);
        var firstMeasured = codeLineRangeRect(pre, code, a, a);
        var top = measured ? Math.max(0, measured.top) : (pt + (a - 1) * lh);
        var h = measured ? Math.max(lh, measured.height) : ((b - a + 1) * lh);
        imgs.push('linear-gradient(rgba(' + rgb + ',.65),rgba(' + rgb + ',.65))',
                  'linear-gradient(rgba(' + rgb + ',.15),rgba(' + rgb + ',.15))');
        sizes.push('3px ' + h + 'px', '100% ' + h + 'px');
        pos.push('0 ' + top + 'px', '0 ' + top + 'px');
        var g = document.createElement('span');
        g.className = 'cs-g';
        g.setAttribute('aria-hidden', 'true');
        g.setAttribute('data-n', String(i + 1));
        var gTop = firstMeasured ? (firstMeasured.top + Math.max(0, (firstMeasured.height - 13) / 2)) : (top + (lh - 11) / 2);
        g.style.top = gTop + 'px';
        g.style.color = 'rgb(' + rgb + ')';
        pre.insertBefore(g, code);
      }
      pre.style.backgroundImage = imgs.join(',');
      pre.style.backgroundSize = sizes.join(',');
      pre.style.backgroundPosition = pos.join(',');
      pre.style.backgroundRepeat = 'no-repeat';
    }
  }

  function ensureCodeBandOverlay(preEl, bandNo, totalHint) {
    if (!preEl) return null;
    var code = preEl.querySelector('code') || preEl;
    var cs = window.getComputedStyle ? getComputedStyle(code) : null;
    var pcs = window.getComputedStyle ? getComputedStyle(preEl) : null;
    var lh = (cs && parseFloat(cs.lineHeight)) || 20;
    var pt = (pcs && parseFloat(pcs.paddingTop)) || 12;
    if (pcs && pcs.position === 'static') preEl.style.position = 'relative';

    var ranges = parseCodeRanges(preEl);
    var a = 1, b = 1;
    var bNum = bandNo || 1;
    if (ranges.length) {
      var idx = Math.max(0, Math.min(ranges.length - 1, bNum - 1));
      a = ranges[idx][0];
      b = ranges[idx][1];
    } else {
      var linesCount = Math.max(1, ((code.textContent || '').split('\n').length));
      var k = Math.max(1, totalHint || 1);
      var chunk = Math.max(1, Math.ceil(linesCount / k));
      var bIdx = Math.max(0, Math.min(k - 1, bNum - 1));
      a = bIdx * chunk + 1;
      b = Math.min(linesCount, (bIdx + 1) * chunk);
    }

    var measured = codeLineRangeRect(preEl, code, a, b);
    var topPx = measured ? Math.max(0, measured.top) : (pt + (a - 1) * lh);
    var heightPx = measured ? Math.max(lh, measured.height) : Math.max(lh, (b - a + 1) * lh);
    var rgb = CODE_BAND_RGB[(bNum - 1) % CODE_BAND_RGB.length];

    clearCodeBand();
    var band = document.createElement('div');
    band.className = 'wt-code-band wt-ui';
    band.setAttribute('aria-hidden', 'true');
    band.setAttribute('data-band', String(bNum));
    band.style.top = topPx + 'px';
    band.style.height = heightPx + 'px';
    band.style.width = Math.max(preEl.clientWidth || 0, preEl.scrollWidth || 0) + 'px';
    band.style.borderLeftColor = 'rgb(' + rgb + ')';
    band.style.backgroundColor = 'rgba(' + rgb + ',0.24)';
    preEl.appendChild(band);
    return band;
  }

  function codeBandUnitFor(unit, seg, explicitBand) {
    if (!unit || !unit.el) return null;
    var preEl = null;
    var bandNo = typeof explicitBand === 'number' ? explicitBand : null;
    var totalHint = 1;

    if (unit.el.tagName && unit.el.tagName.toLowerCase() === 'pre') {
      preEl = unit.el;
    } else if (unit.el.closest && unit.el.closest('pre')) {
      preEl = unit.el.closest('pre');
    } else if (unit.el.closest && (unit.el.closest('ol.cs-notes') || unit.el.closest('.code-drop'))) {
      preEl = preForCodeNotes(unit.el);
      if (preEl && bandNo === null) {
        var ol = unit.el.closest('ol.cs-notes');
        var li = unit.el.tagName === 'LI' ? unit.el : (unit.el.closest ? unit.el.closest('li') : null);
        if (ol && li) {
          var items = listItems(ol);
          totalHint = items.length || 1;
          var liIdx = items.indexOf(li);
          if (liIdx >= 0) bandNo = liIdx + 1;
        } else if (ol && seg && state.sidecar && state.sidecar.segments) {
          /* When a step_list sidecar shares one paragraphId (e.g. s5-s1 on
             <ol class="cs-notes">) across N consecutive segments, map the
             k-th segment to band k (1..N). */
          var allSegs = state.sidecar.segments;
          var curIdx = allSegs.indexOf(seg);
          var sameList = [];
          for (var si = 0; si < allSegs.length; si++) {
            if (allSegs[si].kind !== 'step_list') continue;
            if (seg.paragraphId && allSegs[si].paragraphId === seg.paragraphId) sameList.push(si);
          }
          totalHint = Math.max(totalHint, sameList.length, listItems(ol).length);
          var sPos = sameList.indexOf(curIdx);
          if (sPos >= 0) bandNo = sPos + 1;
        }
      }
    }
    if (!preEl) return null;

    if (bandNo === null && seg && seg.elementRef && typeof seg.elementRef.line === 'number') {
      bandNo = seg.elementRef.line;
    }
    if (bandNo === null && state.sidecar && state.sidecar.segments) {
      var segs = state.sidecar.segments;
      var myIdx = segs.indexOf(seg);
      var samePre = [];
      for (var i = 0; i < segs.length; i++) {
        if (segs[i].kind !== 'code' && segs[i].kind !== 'code-narration') continue;
        var u = resolveSegmentBase(segs[i]);
        if (u && u.el === preEl) samePre.push(i);
      }
      totalHint = Math.max(totalHint, samePre.length);
      var pos = samePre.indexOf(myIdx);
      if (pos >= 0) bandNo = pos + 1;
    }
    if (bandNo === null) bandNo = 1;
    var bandEl = ensureCodeBandOverlay(preEl, bandNo, totalHint);
    if (!bandEl) return null;
    return unitForElement(bandEl, 'code', seg ? seg.sectionIndex : unit.section, bandNo);
  }

  /* The term being talked about gets a background highlight, never
     an underline: the eqt-active class goes on the closest .eqt
     ancestor of the [data-k] span (the outer span; the [data-k]
     span itself carries no eqt class), and the page CSS paints
     .eqt.eqt-active with a background. The marker triangle itself
     sits on the [data-k] span's bounding rect, through placeMarker.
     The highlight is removed from the previously active term when
     the term changes, and cleared when the narration leaves the
     terms entirely. */
  function updateActiveTerm(unit, seg) {
    var eqt = null;
    if (unit && unit.kind === 'term' && unit.el) {
      var n = unit.el;
      while (n && !(n.classList && n.classList.contains('eqt'))) n = n.parentNode;
      eqt = n;
    }
    if (state.activeEqt && state.activeEqt !== eqt) state.activeEqt.classList.remove('eqt-active');
    state.activeEqt = eqt;
    if (eqt) eqt.classList.add('eqt-active');
    /* Legacy term segment: the sidecar names the equation line but
       no term span, so no single term can be painted without
       guessing. The line being walked carries the background, and
       it clears when the narration leaves the term walk. */
    var termLines = [];
    if (!eqt && seg && seg.kind === 'term' && unit && unit.el &&
        unit.el.classList && unit.el.classList.contains('eq-line')) {
      var lineCard = unit.el;
      while (lineCard && !(lineCard.classList && lineCard.classList.contains('eq-card'))) {
        lineCard = lineCard.parentNode;
      }
      var lineValue = unit.el.getAttribute('data-eqline');
      if (lineCard && lineValue !== null && lineValue !== '') {
        var cardLines = lineCard.querySelectorAll('.eq-line');
        for (var li = 0; li < cardLines.length; li++) {
          if (cardLines[li].getAttribute('data-eqline') === lineValue) termLines.push(cardLines[li]);
        }
      }
      if (!termLines.length) termLines = [unit.el];
    }
    var oldTermLines = state.activeTermLines || [];
    for (var oi = 0; oi < oldTermLines.length; oi++) {
      if (termLines.indexOf(oldTermLines[oi]) < 0) oldTermLines[oi].classList.remove('wt-term-line');
    }
    state.activeTermLines = termLines;
    state.activeTermLine = termLines.length ? termLines[0] : null;
    for (var ni = 0; ni < termLines.length; ni++) termLines[ni].classList.add('wt-term-line');
  }

  /* Group-talk (plan 3.1): the segment talks about all the lines of
     its card together, so the marker sits on the whole card, not on
     one line. The card unit is the state unit for the card element
     (kind 'equation', no eqLine); a ref-unit is built when the page
     lists no card unit. Null when the card itself is not on the page,
     and the caller keeps the line unit then. */
  function groupTalkCardUnit(seg, unit) {
    var cardEl = null;
    if (seg.elementRef && seg.elementRef.card) cardEl = document.getElementById(seg.elementRef.card);
    if (!cardEl && unit && unit.cardDomId) cardEl = document.getElementById(unit.cardDomId);
    if (!cardEl && unit && unit.el) {
      var n = unit.el;
      while (n && !(n.classList && n.classList.contains('eq-card'))) n = n.parentNode;
      cardEl = n;
    }
    if (!cardEl) return null;
    /* The group-talk marker sits on the card's first visible line,
       the same rect the topic ring uses, so triangle and ring agree
       and neither parks at the tall card's top or bottom edge. A
       copy carries linesRegion; the state unit itself stays plain
       for every other segment that resolves to it. */
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.kind === 'equation' && u.el === cardEl && typeof u.eqLine === 'undefined') {
        var copy = {};
        for (var k in u) copy[k] = u[k];
        copy.linesRegion = true;
        return copy;
      }
    }
    var built = unitForElement(cardEl, 'equation', seg.sectionIndex, 'card');
    if (built) built.linesRegion = true;
    return built;
  }

  /* Dynamic marker anchors (plan 3.2): inside one segment, the
     narration names a term, a figure part, or an equation line at a
     known time. The sidecar carries termAnchors [{t, term}] on prose
     units, partAnchors [{t, part}] on figure segments, and
     lineAnchors [{t, line}] on group-talk segments (plan revision 1),
     times in seconds after the segment starts. Returns {unit, idx}
     for the latest anchor whose time has passed, or null when no
     anchor has passed yet. When the latest passed anchor's target
     does not exist on the page, returns {keep: true} so the caller
     keeps the previous anchor's target instead of dropping the marker
     back to the segment. A target that never existed resolves to null
     here, never to the wrong element. A segment carries at most one
     anchor list: no merge of termAnchors and sentenceAnchors is built
     (plan 3.2, future work). */
  /* F-1254 / F-1314: within the sentence the narration is on, the
     marker also steps to each intonation-break punctuation mark as it
     is reached: comma, semicolon, colon, any stopper where the English
     intonation pauses. The marks are enumerated from the sentence's
     own text (positions from the DOM); each mark's time is its exact
     punctAnchors time [{sentence, punct, t}] when the sidecar carries
     one, else its exact commaAnchors time [{sentence, comma, t}] for
     commas (the F-1254 data shape), else its character-fraction
     interpolation across the sentence window (this sentence's anchor
     time to the next anchor's time, or the segment's end for the last
     sentence). The anchor Range covers the mark character itself.
     Returns null when no mark in this sentence has been reached yet.
     Only sentence-level walking steps to punctuation; a word anchor
     names a word, not a mark. */
  function punctAnchorFor(seg, map, pick, idx, tIn) {
    var b = map.bounds[pick.sentence - 1];
    if (!b) return null;
    var sentText = map.text.slice(b.start, b.end);
    var puncts = [];
    var commaNo = 0;
    for (var i = 0; i < sentText.length; i++) {
      var ch0 = sentText[i];
      if (ch0 === ',' || ch0 === ';' || ch0 === ':') {
        if (ch0 === ',') commaNo++;
        puncts.push({ offset: i, mark: ch0, commaNo: ch0 === ',' ? commaNo : 0 });
      }
    }
    if (!puncts.length) return null;
    var anchors = seg.sentenceAnchors;
    var nextT = (idx + 1 < anchors.length) ? anchors[idx + 1].t : seg.durationSeconds;
    if (typeof nextT !== 'number' || nextT <= pick.t) return null;
    var exactPunct = seg.punctAnchors || null;
    var exactComma = seg.commaAnchors || null;
    var best = null;
    for (var c = 0; c < puncts.length; c++) {
      var ct = null;
      if (exactPunct) {
        for (var e = 0; e < exactPunct.length; e++) {
          if (exactPunct[e].sentence === pick.sentence && exactPunct[e].punct === c + 1) { ct = exactPunct[e].t; break; }
        }
      }
      if (ct === null && exactComma && puncts[c].mark === ',') {
        for (var e2 = 0; e2 < exactComma.length; e2++) {
          if (exactComma[e2].sentence === pick.sentence && exactComma[e2].comma === puncts[c].commaNo) { ct = exactComma[e2].t; break; }
        }
      }
      if (ct === null || typeof ct !== 'number') {
        if (exactPunct) continue;
        var wStart = (map.weights && b.start > 0) ? map.weights[b.start - 1] : 0;
        var wEnd = (map.weights && b.end > 0) ? map.weights[b.end - 1] : sentText.length;
        var wSpan = Math.max(1, wEnd - wStart);
        var wAt = (map.weights && map.weights[b.start + puncts[c].offset] != null) ? (map.weights[b.start + puncts[c].offset] - wStart) : puncts[c].offset;
        ct = pick.t + (wAt / wSpan) * (nextT - pick.t);
      }
      if (ct <= tIn) best = { ordinal: c + 1, offset: puncts[c].offset };
    }
    if (!best) return null;
    var abs = b.start + best.offset;
    var ch = map.chars[abs];
    if (!ch) return null;
    var range = document.createRange();
    try {
      range.setStart(ch.n, ch.o);
      range.setEnd(ch.n, ch.o + 1);
    } catch (err) { return null; }
    return { ordinal: best.ordinal, range: range };
  }

  /* F-1440: the reading scope of a text segment with no sentence
     anchors. The resolved element on its own, widened to its parent
     block when the parent is a DIV holding more than one paragraph
     and no paragraph but the resolved one carries a segment of its
     own: an indented block with a vertical line, read whole by this
     one segment. A lone paragraph, or a paragraph among segmented
     neighbours, keeps the element itself as the scope. */
  function readingScopeFor(el) {
    if (!el) return null;
    var p = el.parentNode;
    if (!p || p.tagName !== 'DIV') return el;
    var kids = p.children || [];
    var paras = [];
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].tagName === 'P') paras.push(kids[i]);
    }
    if (paras.length < 2) return el;
    for (var j = 0; j < paras.length; j++) {
      if (paras[j] === el) continue;
      if (hasOwnSegment(paras[j])) return el;
    }
    return p;
  }

  /* F-1440: whether a paragraph element is the target of a segment
     of its own. A unit built on the element whose paragraphId some
     segment references means the paragraph is read by that segment,
     not by this one. */
  function hasOwnSegment(el) {
    if (!state.units) return false;
    var ids = segmentedParagraphIds();
    if (!ids) return false;
    for (var i = 0; i < state.units.length; i++) {
      if (state.units[i].el === el) return !!ids[state.units[i].id];
    }
    return false;
  }

  function segmentedParagraphIds() {
    if (state._segParaIds) return state._segParaIds;
    if (!state.sidecar || !state.sidecar.segments) return null;
    var s = {};
    for (var i = 0; i < state.sidecar.segments.length; i++) {
      var pid = state.sidecar.segments[i].paragraphId;
      if (pid) s[pid] = true;
      var anchors = state.sidecar.segments[i].sentenceAnchors || [];
      for (var a = 0; a < anchors.length; a++) {
        if (anchors[a].paragraphId) s[anchors[a].paragraphId] = true;
      }
    }
    state._segParaIds = s;
    return s;
  }

  /* F-1440: sentence steps derived from a text segment's own
     reading scope, for segments that carry no sentence anchors.
     Each paragraph of the scope contributes its own sentences in
     reading order (a heading-like paragraph with no terminal
     punctuation is one step on its own, so a block title reads as
     its own step instead of merging into the next paragraph).
     Times are interpolated across the segment by character
     fraction, the same interpolation punctAnchorFor uses for
     punctuation without exact data. Returns a sentence unit whose
     Range the marker walks, or null when the scope carries no
     sentence at all. */
  function derivedSentenceUnit(seg, unit, t) {
    if (!unit || !unit.el) return null;
    var scope = readingScopeFor(unit.el);
    if (!scope) return null;
    var paras = [];
    if (scope.tagName === 'P') paras = [scope];
    else {
      var all = scope.querySelectorAll('p');
      for (var q = 0; q < all.length; q++) paras.push(all[q]);
      /* F-1569: an eq-why-part div holds its text directly, with no
         <p> children, so the paragraph list above is empty and the
         derived-sentence walk returns null: the marker sits on the
         whole div for the entire segment (83 eq-why segments on PG
         alone). When the scope has no <p> children, walk the scope
         element's own text as the paragraph. */
      if (!paras.length) paras = [scope];
    }
    if (!paras.length) return null;
    var steps = [];
    var total = 0;
    var maps = [];
    for (var i = 0; i < paras.length; i++) {
      var m = sentenceTextMap(paras[i]);
      maps.push(m);
      total += (m.totalWeight || m.text.length) + 1;
    }
    if (!total) return null;
    var off = 0;
    for (var j = 0; j < paras.length; j++) {
      var mm = maps[j];
      for (var k = 0; k < mm.bounds.length; k++) {
        var bwStart = (mm.weights && mm.bounds[k].start > 0) ? mm.weights[mm.bounds[k].start - 1] : 0;
        steps.push({ el: paras[j], sentence: k + 1, frac: (off + bwStart) / total });
      }
      off += (mm.totalWeight || mm.text.length) + 1;
    }
    if (!steps.length) return null;
    var tIn = t - seg.startSeconds;
    var dur = seg.durationSeconds || 0;
    if (dur <= 0) return null;
    /* A segment far too short to read its whole scope (a check-in or an
       intuition lead-in sharing a tall eq-why block with the mathematics
       segment) does not read the scope: interpolating every sentence
       across its few seconds races the marker through the block far
       faster than the audio. Park on the first sentence instead. The
       scope reads at roughly 15 characters a second; a segment under
       45 percent of that reading time cannot be reading it whole. */
    if (steps.length > 1 && dur < 0.45 * (total / 15)) {
      var firstRange = sentenceRangeFor(steps[0].el, steps[0].sentence);
      if (!firstRange) return null;
      return { unit: { kind: 'sentence', el: steps[0].el, range: firstRange, section: seg.sectionIndex, ordinal: 1 }, idx: 0 };
    }
    /* A paragraph read by several consecutive segments is read in
       slices, one slice per segment. Interpolating the whole scope
       across every segment races the marker through the paragraph
       in the first segment, then resets it to the paragraph start
       on the next segment. Slice the scope by this segment's share
       of the consecutive same-paragraph run, by duration, so the
       marker speed matches the spoken sentences and never resets
       inside one continuous reading of the paragraph. */
    var fracStart = 0, fracSpan = 1;
    var allSegs = (state.sidecar && state.sidecar.segments) || [];
    var segIdx = allSegs.indexOf(seg);
    if (segIdx >= 0 && seg.paragraphId) {
      var runStart = segIdx, runEnd = segIdx;
      while (runStart > 0 && allSegs[runStart - 1].paragraphId === seg.paragraphId) runStart--;
      while (runEnd + 1 < allSegs.length && allSegs[runEnd + 1].paragraphId === seg.paragraphId) runEnd++;
      if (runEnd > runStart) {
        var runTotal = 0, runBefore = 0;
        for (var ri = runStart; ri <= runEnd; ri++) {
          var rd = allSegs[ri].durationSeconds || 0;
          if (ri < segIdx) runBefore += rd;
          runTotal += rd;
        }
        if (runTotal > 0) { fracStart = runBefore / runTotal; fracSpan = dur / runTotal; }
      }
    }
    var scopeFrac = fracStart + fracSpan * Math.max(0, Math.min(1, tIn / dur));
    var pick = -1;
    for (var s = 0; s < steps.length; s++) {
      if (steps[s].frac <= scopeFrac) pick = s;
      else break;
    }
    if (pick < 0) return null;
    var step = steps[pick];
    /* F-1431/F-1440: within the derived sentence, step to each
       punctuation mark as it is reached (comma, semicolon, colon),
       at the mark's own position. Times are interpolated across
       the sentence window by character fraction, the same
       interpolation punctAnchorFor uses. The punct step's idx is
       the sentence idx times 10000 plus the mark's ordinal, so
       each mark reads as a new anchor. */
    var smap = sentenceTextMap(step.el);
    var sb = smap.bounds[step.sentence - 1];
    if (sb) {
      var sText = smap.text.slice(sb.start, sb.end);
      var nextStart = (pick + 1 < steps.length) ? ((steps[pick + 1].frac - fracStart) / fracSpan) * dur : dur;
      var thisStart = ((step.frac - fracStart) / fracSpan) * dur;
      var bestP = null;
      var pCount = 0;
      var swStart = (smap.weights && sb.start > 0) ? smap.weights[sb.start - 1] : 0;
      var swEnd = (smap.weights && sb.end > 0) ? smap.weights[sb.end - 1] : sText.length;
      var swSpan = Math.max(1, swEnd - swStart);
      for (var pi = 0; pi < sText.length; pi++) {
        var pc = sText[pi];
        if (pc === ',' || pc === ';' || pc === ':') {
          pCount++;
          var pwAt = (smap.weights && smap.weights[sb.start + pi] != null) ? (smap.weights[sb.start + pi] - swStart) : pi;
          var pt = thisStart + (pwAt / swSpan) * (nextStart - thisStart);
          if (pt <= tIn) bestP = { offset: pi, ordinal: pCount };
        }
      }
      if (bestP) {
        var abs = sb.start + bestP.offset;
        var ch = smap.chars[abs];
        if (ch) {
          var prange = document.createRange();
          try {
            prange.setStart(ch.n, ch.o);
            prange.setEnd(ch.n, ch.o + 1);
          } catch (e) { prange = null; }
          /* F-1551: the punct step carries the sentence's Range, so
             the marker stays on the sentence's line (not the comma's
             line) and only moves horizontally to the comma. */
          if (prange) return { unit: { kind: 'punct', el: step.el, range: prange, sentenceRange: sentenceRangeFor(step.el, step.sentence), section: seg.sectionIndex, ordinal: pick + 1 }, idx: pick * 10000 + bestP.ordinal };
        }
      }
    }
    var range = sentenceRangeFor(step.el, step.sentence);
    if (!range) return null;
    return { unit: { kind: 'sentence', el: step.el, range: range, section: seg.sectionIndex, ordinal: pick + 1 }, idx: pick };
  }

  function wtDebugEnabled() {
    return typeof location !== 'undefined' && /[?&]wtdebug=1(&|$)/.test(location.search || '');
  }

  function wtLogMiss(seg, kind, key, reason) {
    if (!state.misses) state.misses = [];
    var segIdx = (state.sidecar && state.sidecar.segments) ? state.sidecar.segments.indexOf(seg) : -1;
    var rec = { segIndex: segIdx, kind: kind, key: key, reason: reason };
    if (state.misses.length < 500) state.misses.push(rec);
    if (wtDebugEnabled()) {
      try { console.warn('[wt-marker]', rec); } catch (e) {}
      if (!state.debugOverlay && document.body) {
        var box = document.createElement('div');
        box.id = 'wt-debug-overlay';
        box.className = 'wt-ui';
        box.style.cssText = 'position:fixed;right:12px;bottom:64px;z-index:2147483646;max-width:340px;max-height:200px;overflow:auto;background:#1e293b;color:#f8fafc;font:11px/1.4 monospace;padding:8px 10px;border-radius:6px;box-shadow:0 4px 16px rgba(0,0,0,.35)';
        document.body.appendChild(box);
        state.debugOverlay = box;
      }
      if (state.debugOverlay) {
        var line = document.createElement('div');
        line.textContent = 'seg ' + segIdx + ' [' + kind + ':' + key + '] ' + reason;
        state.debugOverlay.appendChild(line);
      }
    }
  }

  /* Term segment with no termAnchors (1076 of 1408 term segments
     sitewide at census): narration walks the line terms in order, so
     slice the line data-k terms by this segment share of the
     consecutive term run on the same card line. Highlight stays on a
     term instead of only a faint line wash. */
  function derivedTermUnit(seg, unit, t) {
    var cardEl = null;
    if (seg.elementRef && seg.elementRef.card) cardEl = document.getElementById(seg.elementRef.card);
    if (!cardEl && unit && unit.cardDomId) cardEl = document.getElementById(unit.cardDomId);
    if (!cardEl && unit && unit.el) {
      var n = unit.el;
      while (n && !(n.classList && n.classList.contains('eq-card'))) n = n.parentNode;
      cardEl = n;
    }
    if (!cardEl) return null;
    var line = seg.elementRef && typeof seg.elementRef.line !== 'undefined' ? seg.elementRef.line : null;
    var spans = [];
    if (line !== null) {
      var frags = eqLineFragments(cardEl, line);
      for (var f = 0; f < frags.length; f++) {
        var ks = frags[f].querySelectorAll('[data-k]');
        for (var k = 0; k < ks.length; k++) spans.push(ks[k]);
      }
    }
    if (!spans.length) spans = Array.prototype.slice.call(cardEl.querySelectorAll('[data-k]'));
    if (!spans.length) return null;
    var segs = state.sidecar && state.sidecar.segments;
    var frac = 0;
    if (segs) {
      var same = function (s) {
        return s && s.kind === 'term' && !s.termAnchors && s.elementRef &&
          seg.elementRef && s.elementRef.card === seg.elementRef.card &&
          String(s.elementRef.line) === String(seg.elementRef.line);
      };
      var i0 = segs.indexOf(seg);
      if (i0 >= 0) {
        var a = i0, b = i0;
        while (a > 0 && same(segs[a - 1])) a--;
        while (b + 1 < segs.length && same(segs[b + 1])) b++;
        var total = 0, before = 0;
        for (var i = a; i <= b; i++) {
          if (i < i0) before += segs[i].durationSeconds || 0;
          total += segs[i].durationSeconds || 0;
        }
        if (total > 0) frac = (before + Math.max(0, Math.min(seg.durationSeconds || 0, t - seg.startSeconds))) / total;
      }
    }
    var idx = Math.min(spans.length - 1, Math.floor(frac * spans.length));
    return { unit: unitForElement(spans[idx], 'term', seg.sectionIndex, spans[idx].getAttribute('data-k')), idx: idx };
  }

  function anchorUnitFor(seg, unit, t) {
    /* Equation notes (eqwhy) and figure/tool notes (.fig-drop-body) ALWAYS
       keep the marker on the equation or figure/tool itself (via termAnchors,
       lineAnchors, or partAnchors), never walking the dropdown text below it. */
    var isCodeTarget = !!(unit && (unit.kind === 'code' || unit.kind === 'code-narration' || (unit.el && unit.el.closest && (unit.el.closest('pre') || unit.el.closest('ol.cs-notes') || unit.el.closest('.code-drop')))));
    if (isCodeTarget) {
      var codeAnchors = (seg.lineAnchors && seg.lineAnchors.length) ? seg.lineAnchors : (seg.partAnchors && seg.partAnchors.length) ? seg.partAnchors : null;
      if (codeAnchors) {
        var ctIn = t - seg.startSeconds;
        var cPick = null, cIdx = -1;
        for (var ci = 0; ci < codeAnchors.length; ci++) {
          if (codeAnchors[ci].t <= ctIn) { cPick = codeAnchors[ci]; cIdx = ci; }
          else break;
        }
        if (cPick) {
          var bNum = Number(cPick.line || cPick.part || 1);
          var cbUnit = codeBandUnitFor(unit, seg, isNaN(bNum) ? 1 : bNum);
          if (cbUnit) return { unit: cbUnit, idx: cIdx };
        }
      }
      var cbDefault = codeBandUnitFor(unit, seg, null);
      return cbDefault ? { unit: cbDefault, idx: 0 } : null;
    }
    var isEqNotes = unit && (unit.kind === 'eqwhy' || !!(unit.el && unit.el.closest && unit.el.closest('.eq-drop-body')));
    var isFigNotes = !!(
      (unit && unit.kind === 'figure') ||
      (seg && seg.kind === 'figure') ||
      (unit && unit.el && unit.el.closest && unit.el.closest('.fig-drop-body, .fig-drop, figcaption, .caption'))
    );
    var isToolTarget = !!(unit && unit.kind === 'tool') || !!(seg && seg.kind === 'tool');
    var anchors = isEqNotes
      ? ((seg.termAnchors && seg.termAnchors.length) ? seg.termAnchors : (seg.lineAnchors && seg.lineAnchors.length) ? seg.lineAnchors : null)
      : isFigNotes
      ? ((seg.partAnchors && seg.partAnchors.length) ? seg.partAnchors : null)
      : isToolTarget && seg.partAnchors && seg.partAnchors.length
      ? seg.partAnchors
      : ((seg.termAnchors && seg.termAnchors.length) ? seg.termAnchors
        : (seg.sentenceAnchors && seg.sentenceAnchors.length) ? seg.sentenceAnchors
        : (seg.partAnchors && seg.partAnchors.length) ? seg.partAnchors
        : (seg.lineAnchors && seg.lineAnchors.length) ? seg.lineAnchors
        : null);
    if (!anchors || !anchors.length) {
      if (seg.kind === 'term') { var dt = derivedTermUnit(seg, unit, t); if (dt) return dt; }
      if (isEqNotes) {
        var eqTarget = eqLineForEqWhy(unit, seg);
        return eqTarget ? { unit: eqTarget, idx: 0 } : null;
      }
      if (isFigNotes) {
        var figTarget = visualTargetForFigDrop(unit, seg);
        return figTarget ? { unit: figTarget, idx: 0 } : null;
      }
      if (seg.kind === 'prose' || seg.kind === 'subhead' || seg.kind === 'intuition' || seg.kind === 'intro') return derivedSentenceUnit(seg, unit, t);
      if (seg.kind === 'term') return derivedTermUnit(seg, unit, t);
      return null;
    }
    var tIn = t - seg.startSeconds;
    var pick = null, idx = -1;
    for (var i = 0; i < anchors.length; i++) {
      if (anchors[i].t <= tIn) { pick = anchors[i]; idx = i; }
      else break;
    }
    if (!pick) {
      if (isEqNotes) {
        var eqPre = eqLineForEqWhy(unit, seg);
        return eqPre ? { unit: eqPre, idx: 0 } : null;
      }
      if (isFigNotes) {
        var figPre = visualTargetForFigDrop(unit, seg);
        return figPre ? { unit: figPre, idx: 0 } : null;
      }
      return null;
    }
    if (seg.termAnchors && anchors === seg.termAnchors) {
      var cardEl = null;
      if (seg.elementRef && seg.elementRef.card) cardEl = document.getElementById(seg.elementRef.card);
      if (!cardEl && unit && unit.cardDomId) cardEl = document.getElementById(unit.cardDomId);
      if (!cardEl && unit && unit.el) {
        var n = unit.el;
        while (n && !(n.classList && n.classList.contains('eq-card'))) n = n.parentNode;
        cardEl = n;
      }
      if (!cardEl) { wtLogMiss(seg, 'term', pick.term, 'card not found'); return { keep: true }; }
      var span = null;
      if (seg.elementRef && typeof seg.elementRef.line !== 'undefined') {
        var anchorFragments = eqLineFragments(cardEl, seg.elementRef.line);
        for (var af = 0; af < anchorFragments.length && !span; af++) {
          span = anchorFragments[af].querySelector('[data-k="' + pick.term + '"]');
        }
      }
      if (!span) span = cardEl.querySelector('[data-k="' + pick.term + '"]');
      if (!span) { wtLogMiss(seg, 'term', pick.term, 'data-k span not found in card'); return { keep: true }; }
      return { unit: unitForElement(span, 'term', seg.sectionIndex, pick.term), idx: idx };
    }
    if (seg.lineAnchors) {
      /* A line walk names one line of the segment's card: the line
         number is 1-based, the card's .eq-line list is in document
         order, so line N is lines[N - 1]. A line with no element in
         the card resolves to keep, never to the wrong line. The unit
         is the card's own line unit when the page enumerates it, so
         it carries eqLine like any line unit. */
      var lcard = null;
      if (seg.elementRef && seg.elementRef.card) lcard = document.getElementById(seg.elementRef.card);
      if (!lcard && unit && unit.cardDomId) lcard = document.getElementById(unit.cardDomId);
      if (!lcard && unit && unit.el) {
        var ln = unit.el;
        while (ln && !(ln.classList && ln.classList.contains('eq-card'))) ln = ln.parentNode;
        lcard = ln;
      }
      if (!lcard) { wtLogMiss(seg, 'line', pick.line, 'card not found'); return { keep: true }; }
      var fragments = eqLineFragments(lcard, pick.line);
      if (!fragments.length) { wtLogMiss(seg, 'line', pick.line, 'eq-line not found'); return { keep: true }; }
      return { unit: unitForElement(fragments[0], 'equation', seg.sectionIndex, pick.line), idx: idx };
    }
    if (seg.sentenceAnchors) {
      /* A sentence or word anchor names a sentence (1-based,
         paragraph-relative) in the segment's resolved element,
         and optionally a word inside it. The unit carries the
         Range; the marker sits on the Range's first line rect
         and aria-current stays on the enclosing element. A
         sentence anchor does not set eqt-active: there is no
         .eqt span in prose, and updateActiveTerm only highlights
         kind 'term' units. F-1254: a sentence-level anchor also
         steps to each comma inside the sentence as it is reached;
         the comma's idx is the sentence idx times 10000 plus the
         comma's ordinal, so each comma step reads as a new anchor
         and the following scroll pulls the comma into view. */
      var targetUnit = unit;
      if (pick.paragraphId && pick.paragraphId !== seg.paragraphId) {
        targetUnit = resolveAnchorParagraph(seg, pick.paragraphId);
        if (!targetUnit || !targetUnit.el) {
          wtLogMiss(seg, 'sentence', pick.paragraphId, 'anchor paragraph not found');
          return { keep: true };
        }
        /* Code narration anchored into a code block marks the code
           band, never a sentence range inside the minimized code
           dropdown text. The optional band field names the code
           section; without it the first band is marked. */
        var targetIsCode = targetUnit.kind === 'code' || targetUnit.kind === 'code-narration' ||
          !!(targetUnit.el.closest && (targetUnit.el.closest('pre') ||
             targetUnit.el.closest('ol.cs-notes') || targetUnit.el.closest('.code-drop')));
        if (targetIsCode) {
          var bandUnit = codeBandUnitFor(targetUnit, seg,
            typeof pick.band === 'number' ? pick.band : null);
          if (!bandUnit) return { keep: true };
          bandUnit.anchorParagraphId = pick.paragraphId;
          return { unit: bandUnit, idx: idx * 10000 };
        }
      }
      var range = sentenceRangeFor(targetUnit.el, pick.sentence, pick.word);
      if (!range) {
        if (targetUnit && targetUnit.el && isVisibleBox(targetUnit.el)) {
          var whole = { kind: targetUnit.kind, el: targetUnit.el, section: seg.sectionIndex, ordinal: pick.sentence };
          if (pick.paragraphId) whole.anchorParagraphId = pick.paragraphId;
          return { unit: whole, idx: idx * 10000 };
        }
        wtLogMiss(seg, 'sentence', pick.sentence, 'sentence/word range not found');
        return { keep: true };
      }
      if (!pick.word) {
        var punct = punctAnchorFor(seg, sentenceTextMap(targetUnit.el), pick, idx, tIn);
        /* F-1551: the punct step carries the sentence's Range, so the
           marker stays on the sentence's line (not the comma's line)
           and only moves horizontally to the comma. */
        if (punct) {
          var punctUnit = { kind: 'punct', el: targetUnit.el, range: punct.range, sentenceRange: range, section: seg.sectionIndex, ordinal: pick.sentence };
          if (pick.paragraphId) punctUnit.anchorParagraphId = pick.paragraphId;
          return { unit: punctUnit, idx: idx * 10000 + punct.ordinal };
        }
      }
      var sentenceUnit = { kind: pick.word ? 'word' : 'sentence', el: targetUnit.el, range: range, section: seg.sectionIndex, ordinal: pick.sentence };
      if (pick.paragraphId) sentenceUnit.anchorParagraphId = pick.paragraphId;
      return { unit: sentenceUnit, idx: idx * 10000 };
    }
    /* A tool segment can pack several tool steps into one narration
       segment (DDPG Training names steps 1 to 3 in one segment).
       Numeric partAnchors name the 0-based step (driving wtStep);
       string partAnchors name a DOM/SVG part ID inside the tool
       and fall through to element lookup below. */
    /* Cold-seek fix: if a segment has numeric step anchors before the current
       string part anchor, replay the latest numeric step at or before idx so
       the interactive tool never stays at rest after a cold seek. */
    var lastNumericStep = null;
    if (seg.partAnchors) {
      for (var ps = 0; ps <= idx; ps++) {
        if (typeof seg.partAnchors[ps].part === 'number') lastNumericStep = seg.partAnchors[ps].part;
      }
    }
    if (unit && (unit.kind === 'tool' || unit.kind === 'figure-part' || seg.kind === 'tool') && seg.partAnchors && typeof pick.part === 'number') {
      return { unit: unit, idx: idx, toolStep: pick.part };
    }
    var figEl = null;
    if (unit && (unit.kind === 'figure' || unit.kind === 'tool') && unit.el) figEl = unit.el;
    if (!figEl && seg.domId) figEl = document.getElementById(seg.domId);
    if (!figEl && seg.element) figEl = document.getElementById(seg.element);
    /* F-1262: when the figure-scoped lookup fails, or there is no
       figure element at all, fall back to the page-unique id, the
       same fallback topicUnitFor's part branch already carries:
       the explanation text names a figure part, and the marker
       targets that part wherever it sits on the page. */
    var partEl = null;
    if (figEl) partEl = figEl.querySelector('[id="' + pick.part + '"]');
    if (!partEl) partEl = document.getElementById(pick.part);
    if (!partEl) { wtLogMiss(seg, 'part', pick.part, 'SVG/DOM part id not found'); return { keep: true }; }
    var pr = partEl.getBoundingClientRect ? partEl.getBoundingClientRect() : null;
    if (pr && pr.width === 0 && pr.height === 0 && figEl && partEl !== figEl) {
      wtLogMiss(seg, 'part', pick.part, 'zero-size part, fell back to figure');
      var fbRes = { unit: unitForElement(figEl, 'figure', seg.sectionIndex, pick.part), idx: idx };
      if (lastNumericStep !== null) fbRes.toolStep = lastNumericStep;
      return fbRes;
    }
    var partRes = { unit: unitForElement(partEl, 'figure-part', seg.sectionIndex, pick.part), idx: idx };
    if (lastNumericStep !== null) partRes.toolStep = lastNumericStep;
    return partRes;
  }

  /* ---------- tools: the narration steps the tool (plan 37.2, 40) ---------- */

  /* Mechanism. When the narration reaches a tool segment, the player
     steps the tool once: it calls the demo element's wtStep function,
     which advances the tool by exactly one stage or step, no interval
     started. One narration segment is one tool step, so the tool never
     advances on its own clock while the narration plays. The player
     finds the demo by walking up from the segment's element to the
     nearest .demo ancestor, so it works for any demo on the page, and
     for a figure-part segment inside a demo (one stage of the tool)
     as well as a tool segment. If the tool is running on its own
     interval because the reader pressed Play, the player stops that
     interval first, by triggering the demo's Play control, then steps
     by wtStep. The tool's Play button still works for readers without
     audio: it starts the tool's own interval, as before. The player
     stops a running tool, by triggering the same Play control, the
     moment the narration moves to a unit outside the demo, or the
     narration pauses or ends. No "press Play" or "press Next" in the
     player's behavior: the reader never starts a tool. A demo with no
     wtStep is left at rest: the player does not click Play for it. */
  function findToolPlay(demoEl) {
    if (!demoEl || !demoEl.querySelectorAll) return null;
    var btns = demoEl.querySelectorAll('button');
    var i, b, t;
    /* The label names the Play control, not the class: play-btn is
       shared button styling on stepped tools, whose Prev, Next and
       Reset buttons carry it too. Matching the class first made
       stopTool click Prev when the narration left the demo. */
    for (i = 0; i < btns.length; i++) {
      b = btns[i];
      t = (b.textContent || '').trim().toLowerCase();
      if (t === 'play' || t === 'pause' || t === 'stop' || t.indexOf('play ') === 0 ||
          t.indexOf('pause ') === 0 || t.indexOf('playing') === 0) return b;
    }
    return null;
  }

  function toolIsPlaying(btn) {
    if (!btn) return false;
    if (btn.classList && btn.classList.contains('playing')) return true;
    var t = (btn.textContent || '').trim().toLowerCase();
    return t !== 'play' && t !== '';
  }

  function stopTool() {
    if (!state.toolDemo || !state.toolPlayBtn) { state.toolDemo = null; state.toolPlayBtn = null; return; }
    var btn = state.toolPlayBtn;
    state.toolDemo = null;
    state.toolPlayBtn = null;
    if (toolIsPlaying(btn)) {
      try { btn.click(); } catch (e) { /* a detached control stops nothing */ }
    }
  }

  /* The demo a unit belongs to: the unit's own element when it is a
     .demo, else the nearest .demo ancestor, else null. */
  function demoForUnit(unit) {
    if (!unit || !unit.el) return null;
    var el = unit.el;
    if (el.tagName === 'DIV' && el.classList.contains('demo')) return el;
    var n = el;
    while (n && !(n.classList && n.classList.contains('demo'))) n = n.parentNode;
    if (n) return n;
    if (el.querySelector) {
      var inner = el.querySelector('.demo');
      if (inner) return inner;
    }
    return null;
  }

  /* The demo's tool-segment ordinal for the current segment: the
     count of earlier tool segments for the same demo in the loaded
     sidecar, 0-based. A tool segment is one whose sidecar kind is
     tool, or whose resolved unit is a tool or a figure part inside
     the demo. The sidecar kind matters because a figure.demo tool
     enumerates as a figure unit, never a tool unit, so counting
     resolved kinds alone left its ordinal at zero forever and the
     tool never advanced (decLoop, beamWalkFig, beamTool). The
     demo's wtStep takes that ordinal and shows the stage the
     narration is on; the player never advances by one blindly,
     which would fire on the controls tour and on "Step one" and
     land a stage off. */
  function toolOrdinal(seg, demoEl) {
    var segs = (state.sidecar && state.sidecar.segments) || [];
    var count = 0;
    for (var i = 0; i < segs.length; i++) {
      if (segs[i] === seg) break;
      var u = null;
      try { u = resolveSegment(segs[i]); } catch (e) { u = null; }
      if (u && (segs[i].kind === 'tool' || u.kind === 'tool' || u.kind === 'figure-part') && demoForUnit(u) === demoEl) count++;
    }
    return count;
  }

  /* Step the tool once for one narration segment. Called from
     updateForTime on a changed segment whose resolved unit is a tool,
     or a figure part inside a demo. The demo exposes wtStep: advance
     by exactly one stage or step, no interval started. If the tool is
     running on its own interval because the reader pressed Play, stop
     that interval first so the narration drives the tool, not the
     clock. A demo with no wtStep is left at rest. */
  function stepTool(unit, seg, explicitStep) {
    if (!unit || !unit.el) { stopTool(); return; }
    var demoEl = demoForUnit(unit);
    if (!demoEl) { stopTool(); return; }
    if (state.toolDemo && state.toolDemo !== demoEl) stopTool();
    if (typeof demoEl.wtStep !== 'function') return;
    state.toolDemo = demoEl;
    var btn = findToolPlay(demoEl);
    state.toolPlayBtn = btn;
    if (btn && toolIsPlaying(btn)) {
      try { btn.click(); } catch (e) { /* the interval keeps running */ }
    }
    /* wtStep(stage, segmentOrdinal): the first argument keeps its
       historic meaning, the numeric partAnchor stage when the
       segment names one, else the segment ordinal. The second
       argument is always the segment ordinal, for tools whose
       state table is indexed by narration segment rather than by
       stage (decLoop repeats a stage across two segments and
       switches chooser between them, so stage alone cannot name
       its state). Tools that take one argument ignore it. */
    var ordinal = toolOrdinal(seg, demoEl);
    try { demoEl.wtStep(typeof explicitStep === 'number' ? explicitStep : ordinal, ordinal); } catch (e) { /* the demo stays at rest */ }
  }

  function activateEqLine(unit) {
    if (!unit || !unit.el || !unit.el.getAttribute) return;
    /* A topic display unit names a term span inside its line, not
       the line itself: walk up to the [data-eqline] ancestor so the
       topic's own line activates. */
    var lineEl = unit.el;
    while (lineEl && !(lineEl.getAttribute && lineEl.getAttribute('data-eqline') !== null &&
           lineEl.getAttribute('data-eqline') !== '')) lineEl = lineEl.parentNode;
    if (!lineEl) return;
    var lineNo = lineEl.getAttribute('data-eqline');
    var card = lineEl;
    while (card && !(card.classList && card.classList.contains('eq-card'))) card = card.parentNode;
    if (!card) return;
    /* A walk card hides itself on stages with no equation lines (the page
       script sets display none), so a segment pointing at the card or one
       of its eq-why divs resolves to a 0x0 element and the marker lands
       invisible at 0,0. When the narration activates a line in such a
       card, unhide the card first so the active line and the marker are
       visible. Cards with no inline display style are untouched, and the
       page script re-hides the card on the next stage with no lines. */
    if (card.style.display === 'none') card.style.display = '';
    var lines = card.querySelectorAll('.eq-line');
    var stepped = false;
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].classList.contains('eq-active')) continue;
      var cs = null;
      try { cs = window.getComputedStyle(lines[i]); } catch (e) { cs = null; }
      if (cs && cs.display === 'none') { stepped = true; break; }
    }
    if (!stepped) return;
    var items = card.querySelectorAll('[data-eqline]');
    for (var j = 0; j < items.length; j++) {
      if (items[j].getAttribute('data-eqline') === lineNo) items[j].classList.add('eq-active');
      else items[j].classList.remove('eq-active');
    }
    card.classList.remove('rw-empty');
  }

  function updateForTime(t, fromSeek) {
    var seg = segmentAt(t);
    if (!seg) return;
    /* P42-P45: a direct seek lands the marker at once, never after
       a smooth scroll across the page. The smooth transit left the
       marker thousands of pixels off screen, and past the target
       with a negative top on overshoot, for the first second after
       the seek while resolution and the bar already named the new
       segment. A seek is the seeked event or a chapter tap
       (fromSeek), or a time jump no continuous play makes: rAF and
       timeupdate advance a tick at a time, a throttled tab about a
       second, so a step over 2 s is a jump, the same gate checkTryIt
       uses. The flag lives for this pass only; the scroll helpers
       read it and scroll instantly, and ordinary following keeps
       its smooth scroll. */
    var isSeek = !!fromSeek ||
      (typeof state.lastTime === 'number' && Math.abs(t - state.lastTime) > 2);
    state.seekInstant = isSeek;
    if (isSeek) {
      /* Every seek (back button, chapter tap, scrub, replay) is a fresh
         landing: drop stale anchor & conversation state so pass 2 / pass 3
         behaves identically to pass 1. */
      state.anchorSeg = null;
      state.anchorIdx = -1;
      state.anchorUnit = null;
      hideTopicMarker();
    }
    var changed = !state.currentSeg || state.currentSeg !== seg || isSeek;
    state.currentSeg = seg;
    if (changed) updateStepButtons();
    setSectionOutline(seg.sectionIndex);
    var unit = resolveSegment(seg);
    if (unit) {
      /* A segment change can shift layout above the viewport (an eq
         drop opening or closing, a line's why block expanding) even
         when the marker stays on the same element and no scroll is
         issued. Scroll anchoring then moves the page, and that scroll
         event must read as the program's own, not as the reader
         scrolling away: a 290 px anchoring jump on a seek killed
         following outright, and every following-gated scroll after
         it never ran. Arm the programmatic-scroll guard on every
         segment change. A real wheel or touch grab still clears it
         at once through userGrab. */
      if (changed) {
        state.progScroll = true;
        scheduleProgScrollClear(state.scrollGen);
      }
      /* Group-talk (plan 3.1) is gated ONLY on the sidecar's groupTalk
         field: five single-line intros share the resolved shape of a
         group-talk unit, so nothing about the resolution may stand in
         for the mark. A group-talk segment closes every drop-down and
         the marker sits on the whole card, or walks the card's lines
         one by one when the segment carries lineAnchors (plan
         revision 1: the lines do not sit together, so no scroll
         position shows them all at once). Anchor segments (plan 3.2)
         keep the segment's own resolution for the drop-downs and
         tools, and only the marker and the term highlight follow the
         anchors. */
      var isGroupTalk = seg.groupTalk === true;
      var displayUnit = unit;
      /* A topic segment that names no element of its own resolves
         to a fallback unit (the first eq-why in the section) that
         the narration is not talking about. That fallback must not
         drive page state: opening its drop-down closed the drop
         the reader was in, the layout shift threw the page and
         both markers off screen at the question start, and its
         line activation could hide the topic's line. Such a
         segment keeps the previous drop and tool state and
         activates the topic's own line instead. */
      var dropFlicker = false;
      var topicOnly = !!seg.topicAnchor && !seg.paragraphId && !seg.domId &&
                      !seg.elementRef && !seg.element &&
                      typeof seg.ordinal !== 'number';
      var anchorChanged = false;
      var toolAnchorStep = null;
      if (isGroupTalk) {
        if (changed) closeAllEqDrops(false);
        var cardUnit = groupTalkCardUnit(seg, unit);
        if (cardUnit) displayUnit = cardUnit;
        /* A group-talk segment with lineAnchors walks its lines
           (plan revision 1): the marker moves to the line being
           named, and the line is scrolled into view by the anchor
           rule below. Before the first anchor the marker stays on
           the whole card. A group-talk segment without lineAnchors
           (u8) keeps the card marker for the whole segment. */
        if (seg.lineAnchors && seg.lineAnchors.length) {
          var lineAnchor = anchorUnitFor(seg, unit, t);
          if (lineAnchor && lineAnchor.unit) {
            anchorChanged = (state.anchorSeg !== seg || state.anchorIdx !== lineAnchor.idx);
            state.anchorSeg = seg;
            state.anchorIdx = lineAnchor.idx;
            state.anchorUnit = lineAnchor.unit;
            displayUnit = lineAnchor.unit;
          } else if (lineAnchor && lineAnchor.keep && state.anchorSeg === seg && state.anchorUnit) {
            displayUnit = state.anchorUnit;
          } else {
            state.anchorSeg = null;
            state.anchorIdx = -1;
            state.anchorUnit = null;
          }
        } else {
          state.anchorSeg = null;
          state.anchorIdx = -1;
          state.anchorUnit = null;
        }
      } else {
        /* A segment right before a group-talk segment on the same
           card does not open its drop: group talk closes every
           drop at once, so opening for the two seconds between
           threw the page down and back across the question
           boundary. The marker still lands on the line; only the
           drop flicker is skipped. */
        if (!topicOnly && state.sidecar && state.sidecar.segments) {
          var segIdx = state.sidecar.segments.indexOf(seg);
          var nextSeg = segIdx >= 0 ? state.sidecar.segments[segIdx + 1] : null;
          if (nextSeg && nextSeg.groupTalk === true) {
            var myCard = (seg.elementRef && seg.elementRef.card) || unit.cardDomId || null;
            if (!myCard && unit.el) {
              var anc = unit.el;
              while (anc && !(anc.classList && anc.classList.contains('eq-card'))) anc = anc.parentNode;
              if (anc) myCard = anc.id;
            }
            var nextCard = (nextSeg.elementRef && nextSeg.elementRef.card) ||
                           (nextSeg.topicAnchor && nextSeg.topicAnchor.card) || null;
            if (myCard && nextCard && myCard === nextCard) dropFlicker = true;
          }
        }
        if (changed && !topicOnly && !dropFlicker) openEqDrop(unit, seg);
        if (changed && !topicOnly) openFigDrop(unit, seg);
        if (changed && !topicOnly) openCodeDrop(unit, seg);
        var isCodeUnit = unit.kind === 'code' || unit.kind === 'code-narration' ||
                         !!(unit.el && unit.el.closest && (unit.el.closest('pre') || unit.el.closest('ol.cs-notes') || unit.el.closest('.code-drop')));
        if (!isCodeUnit && changed) clearCodeBand();
        var isEqDropUnit = unit.kind === 'eqwhy' || !!(unit.el && unit.el.closest && unit.el.closest('.eq-drop-body'));
        /* Keep marker on the equation, figure/tool, or code band (never on dropdown notes text). */
        if (isCodeUnit) {
          var codeFallback = codeBandUnitFor(unit, seg, null);
          if (codeFallback) displayUnit = codeFallback;
        } else if (isEqDropUnit) {
          var eqFallback = eqLineForEqWhy(unit, seg);
          if (eqFallback) displayUnit = eqFallback;
        } else if (unit.kind === 'figure' || (seg && seg.kind === 'figure') || (unit.el && unit.el.closest && unit.el.closest('.fig-drop-body, .fig-drop, figcaption, .caption'))) {
          var figFallback = visualTargetForFigDrop(unit, seg);
          if (figFallback) displayUnit = figFallback;
        }
        /* A segment carries anchor data only when one of its anchor
           lists is non-empty. An empty list (the questioner word
           anchors were dropped from the sidecar, leaving []) is not
           anchor data: anchorUnitFor would return null for it, and
           the segment would fall through to its own unit below. */
        var hasAnchorData = (seg.termAnchors && seg.termAnchors.length) ||
                            (seg.sentenceAnchors && seg.sentenceAnchors.length) ||
                            (seg.partAnchors && seg.partAnchors.length);
        /* A topic segment that names no element of its own (a student
           question: topicAnchor only, no paragraph, domId, elementRef,
           element, or ordinal) has no page text for its sentence
           anchors to walk: they name words from the spoken question.
           Running them resolves against the fallback unit, the first
           eq-why in the section, and the main marker jumps back up
           the page while the ring sits on the topic. Such a segment
           takes the topic branch below instead, sentence anchors or
           not. A topic segment naming its own element keeps its
           anchor walk. */
        if (topicOnly) hasAnchorData = false;
        /* L7 remainder: a student question naming its own element
           whose only anchors are word anchors. The word names a word
           of the spoken question, not a sentence of the page, so no
           page sentence sits under it for the marker to walk: before
           the word time the anchor walk yields nothing and the
           marker fell back to the segment's whole card, line or
           figure while the ring carried the topic, and after it the
           word lookup in that block usually keeps, leaving the same
           whole-block marker for the rest of the question. The
           question is about its topic, so it takes the topic branch
           below like a topicOnly question, and the marker sits on
           the topic for the whole segment. Its own unit still drives
           the drop, tool and eq-line state; only the display moves.
           The data shape is the confinement: every word-anchor
           segment carries a topicAnchor, and a segment with any
           sentence, term or part anchor keeps its anchor walk. */
        if (hasAnchorData && seg.topicAnchor && seg.sentenceAnchors &&
            seg.sentenceAnchors.length &&
            seg.sentenceAnchors.every(function (a) { return !!a.word; }) &&
            !(seg.termAnchors && seg.termAnchors.length) &&
            !(seg.partAnchors && seg.partAnchors.length)) {
          hasAnchorData = false;
        }
        /* F-1440: a text segment with no anchor data and no topic
           still walks, from sentences derived from its own reading
           scope (see derivedSentenceUnit). Topic segments keep the
           topic branch below. */
        var isHeadingEl = !!(unit.el && /^(H1|H2|H3)$/.test(unit.el.tagName || ''));
        var isDerivedText = !hasAnchorData && !seg.topicAnchor &&
                            !isCodeUnit &&
                            !isEqDropUnit &&
                            !isHeadingEl &&
                            !(unit.el && unit.el.closest && unit.el.closest('.fig-drop-body')) &&
                            (seg.kind === 'prose' || seg.kind === 'subhead' || seg.kind === 'intuition' ||
                             seg.kind === 'intro');
        var isDerivedTerm = !hasAnchorData && seg.kind === 'term';
        if (hasAnchorData || isDerivedText || isDerivedTerm) {
          var anchor = anchorUnitFor(seg, unit, t);
          if (anchor && anchor.unit) {
            if (typeof anchor.toolStep === 'number') toolAnchorStep = anchor.toolStep;
            anchorChanged = (state.anchorSeg !== seg || state.anchorIdx !== anchor.idx);
            state.anchorSeg = seg;
            state.anchorIdx = anchor.idx;
            state.anchorUnit = anchor.unit;
            displayUnit = anchor.unit;
            /* A sentence anchor naming another block moves the marker
               mid segment, so the block change, not only the segment
               change, opens that block dropdown and follows it. Code
               band paint clears when the walk leaves the code block. */
            if (anchorChanged && anchor.unit.anchorParagraphId &&
                anchor.unit.anchorParagraphId !== seg.paragraphId) {
              openEqDrop(anchor.unit, seg);
              openFigDrop(anchor.unit, seg);
              openCodeDrop(anchor.unit, seg);
              if (state.following && anchor.unit.el) scrollToElement(anchor.unit.el);
            }
            if (anchorChanged && anchor.unit.anchorParagraphId &&
                !(anchor.unit.el && anchor.unit.el.closest &&
                anchor.unit.el.closest('pre'))) clearCodeBand();
          } else if (anchor && anchor.keep && state.anchorUnit) {
            /* The latest passed anchor's target does not exist on the
               page (a question segment names a word from the spoken
               question that is not on the page). Keep the previous
               target across the segment boundary instead of falling
               back to the segment's own unit: the old condition also
               required state.anchorSeg === seg, which is never true
               at a segment boundary, so keep was dropped exactly
               when it mattered and the marker jumped back up to the
               first eq-why in the section. The ring already sits on
               the topic; the main marker stays where the narration
               was. Keep only when a previous anchor unit exists. */
            displayUnit = state.anchorUnit;
          } else {
            /* No anchor has passed yet (seeked back before the first
               one): the marker is the segment's own unit, and any
               anchor state for this segment is dropped. */
            state.anchorSeg = null;
            state.anchorIdx = -1;
            state.anchorUnit = null;
          }
        } else if (seg.topicAnchor) {
          /* No anchor data at all on a topic segment: the questioner
             segments carry empty lists and the answer segments carry
             none, and the segment itself names no element (no
             paragraph, no domId, no elementRef), so its own unit is
             the first eq-why in the section, up the page from where
             the narration was. When the topic resolves, the main
             marker moves to the topic target too, through
             topicDisplayUnit; only when the topic does not resolve
             does the marker keep the previous anchor target, and
             the ring shows the topic either way. A segment with no
             topicAnchor still falls through to its own unit below,
             so a plain prose segment keeps its paragraph marker. */
          var topicHere = topicUnitFor(seg, unit);
          if (topicHere) displayUnit = topicDisplayUnit(topicHere, seg);
          else if (state.anchorUnit) displayUnit = state.anchorUnit;
        } else {
          state.anchorSeg = null;
          state.anchorIdx = -1;
          state.anchorUnit = null;
        }
      }
      /* Universal dropdown-notes safeguard: regardless of which branch (anchor,
         topic, or fallback) produced displayUnit, the marker NEVER lands inside
         collapsible notes text under an equation, figure, or code block. */
      if (displayUnit && displayUnit.el && displayUnit.el.closest) {
        if (displayUnit.el.closest('.eq-drop-body')) {
          var safeEq = eqLineForEqWhy(displayUnit, seg);
          if (safeEq) displayUnit = safeEq;
        } else if (displayUnit.el.closest('.fig-drop-body, figcaption, .caption') || displayUnit.el.tagName === 'FIGURE') {
          var safeFig = visualTargetForFigDrop(displayUnit, seg);
          if (safeFig) displayUnit = safeFig;
        } else if (displayUnit.el.closest('.code-drop-body')) {
          var safeCode = codeBandUnitFor(displayUnit, seg, null);
          if (safeCode) displayUnit = safeCode;
        }
      }
      var samePara = state.markedEl === displayUnit.el;
      updateActiveTerm(displayUnit, seg);
      /* A figure.demo tool resolves to a figure unit, so gating on
         the resolved kind alone never stepped it. The sidecar
         segment kind is the authority that this segment drives a
         tool; stepTool itself no-ops when the demo has no wtStep. */
      var segDrivesTool = seg.kind === 'tool';
      if (changed) {
        if (topicOnly) {
          if (segDrivesTool || displayUnit.kind === 'tool' || displayUnit.kind === 'figure-part') stepTool(displayUnit, seg, toolAnchorStep);
        } else if (segDrivesTool || unit.kind === 'tool' || unit.kind === 'figure-part') stepTool(unit, seg, toolAnchorStep);
        else stopTool();
      } else if (anchorChanged && toolAnchorStep !== null && (segDrivesTool || unit.kind === 'tool')) {
        /* A tool segment naming its next step mid-segment: step the
           tool to the anchored stage as the narration reaches it. */
        stepTool(unit, seg, toolAnchorStep);
      }
      /* A group-talk segment never activates one line: on a stepped
         card that would hide the other lines, the opposite of showing
         them all together. */
      if (!isGroupTalk) activateEqLine(topicOnly ? displayUnit : unit);
      placeMarker(displayUnit);
      updateTopicMarker(seg, unit);
      /* Marker and ring sit in document coordinates, so a layout
         shift above them (a drop closing, scroll anchoring
         compensating) leaves their boxes stale while the content
         moves: at a question start both sat off screen for a beat
         although their target never left view. Repositioning on
         every frame glues both boxes to their targets through
         shifts and smooth scrolls alike. */
      positionMarker();
      positionTopicMarker();
      if (state.following && changed && !samePara) scrollToElement(displayUnit.el);
      /* An equation line being expanded term by term stays on screen
         even when following is off: the reader cannot follow an
         expansion of an equation they cannot see. A new line segment
         always brings its line into view; while its terms continue,
         the line is only pulled back when it has gone fully off
         screen, so a reader who scrolled it partly away is not
         fought on every frame. */
      /* F-1208: while following is off (the reader scrolled away),
         no segment scrolls the page back, not even a group-talk card
         or an equation line being walked term by term. The reader
         comes back with a Play press, a bar tap, or Skip (F-1165).
         The fully-off-screen pull-back below runs only while
         following is on, when a layout shift moved the target the
         reader is following. */
      if (state.following) {
        if (isGroupTalk) {
          /* The card, or the line being walked, stays on screen while
             the reader is following: a new group-talk segment brings
             its card, or its current line, into view; while it
             continues, the current target is only pulled back when it
             has gone fully off screen. */
          if (changed) scrollToElement(displayUnit.el);
          else {
            var cr = displayUnit.el.getBoundingClientRect();
            if (cr.bottom < 0 || cr.top > visibleBottom()) scrollToElement(displayUnit.el);
          }
        } else if (unit.kind === 'equation' && typeof unit.eqLine !== 'undefined') {
          if (changed && dropFlicker) {
            /* Same flicker, scroll side: pulling the line to the
               nav top for the two seconds before group talk, then
               back to the card top, is the away-and-back excursion.
               A line already in view stays where it is. */
            var flr = unit.el.getBoundingClientRect();
            if (flr.bottom < 0 || flr.top > visibleBottom()) scrollToElement(unit.el);
          } else if (changed) {
            /* A line with an explanation block of its own is scrolled
               to the top of the readable area, so the block below it
               is on screen during the term walk. Leaving the line
               where it already sits, at the bottom of the screen,
               would show the previous line's block above it instead. */
            var why = eqWhyForLine(unit);
            if (why) {
              var wr = why.getBoundingClientRect();
              var lr0 = unit.el.getBoundingClientRect();
              if (wr.bottom > visibleBottom() || lr0.top > navTop() + 8) scrollToNavTop(unit.el);
              else scrollToElement(unit.el);
            } else scrollToElement(unit.el);
          }
          else {
            var lr = unit.el.getBoundingClientRect();
            if (lr.bottom < 0 || lr.top > visibleBottom()) scrollToElement(unit.el);
          }
        } else {
          /* F-1433: any other target (a figure, a figure part, a
             prose paragraph, a tool) that has gone fully off screen
             while the reader is following is pulled back into view,
             so the marker is never stranded off screen where the
             reader cannot find it. Only fully off screen, never
             partly: a reader who scrolled a target partly away is
             not fought. This covers a reload whose scroll never
             landed, and a segment-change or anchor-change scroll
             that was missed. */
          var dr = displayUnit.el.getBoundingClientRect();
          if (dr.bottom < 0 || dr.top > visibleBottom()) scrollToElement(displayUnit.el);
        }
      }
      /* F-1208: no sentence-anchor pull-back while following is off.
         The old rule pulled the current sentence back whenever it
         went fully off screen, which is exactly the scroll-back
         Ramin reported: he scrolled away to look at the figure and
         the page dragged him back. While following is off the page
         does not scroll at all; a Play press, a bar tap, or Skip
         brings the reader back (F-1165). */
      /* A new anchor inside a segment moves the marker to the term,
         figure part, equation line, sentence, or word being named;
         the target is pulled into view when the reader is
         following, and left alone otherwise. This covers line
         anchors inside group-talk segments too: a new line anchor
         scrolls its line into view. A sentence or word anchor
         scrolls its Range's rect, not the enclosing paragraph:
         the paragraph can sit on screen while its sentence sits
         below the fold. */
      /* F-1579: the marker itself must stay on screen while the
         reader is following, even when its element is tall and its
         top is visible. A long paragraph or a tall eq-why div can
         hold the marker below the fold while the element's top sits
         on screen, so the element pull-back above does not fire and
         the reader loses the marker: the marker moves but the page
         does not scroll. Pull the marker's own rect back into view
         when it has gone fully off screen. Only while following is
         on; a reader who scrolled away is never dragged back.
         Guard: only fire when no programmatic scroll is in
         progress. updateForTime runs every animation frame, so an
         unguarded smooth scrollBy here re-issues every ~17 ms and
         each new call cancels the previous smooth scroll, so the
         page never progresses and scrollY sits still while the
         marker runs below the fold. With the guard, one smooth
         scroll runs to completion before the next is issued, and
         if the marker is still off screen the next frame re-fires,
         which is also the retry. */
      if (state.following && state.markerEl && !state.progScroll) {
        var mr = state.markerEl.getBoundingClientRect();
        if (mr.bottom < 0 || mr.top > visibleBottom()) scrollRectIntoView(mr);
      }
      if (anchorChanged && state.following) {
        if (displayUnit.range) {
          var ar = displayUnit.range.getClientRects()[0];
          if (ar) scrollRectIntoView(ar);
        } else scrollToElement(displayUnit.el);
      }
      /* While the second marker is up, the bar's element label names
         the topic (plan 4.1), so the reader can read what the
         discussion is about as well as see it. */
      if (state.barElem) state.barElem.textContent = state.topicTarget ? topicLabelFor(seg, state.topicTarget) : elementNameFor(seg, unit);
    } else {
      /* F-1282: the topic marker is decoupled from the main unit. A
         segment whose unit does not resolve still carries its topic:
         clearMarker hides the ring, so the topic marker runs after
         it, and when the topic resolves the main marker goes to the
         topic target too. A segment with no topicAnchor, or one
         whose topic does not resolve, keeps the cleared marker:
         there is nothing to point at. */
      var wasMarkedEl = state.markedEl;
      clearMarker(true);
      var topicUnit = null;
      if (seg.topicAnchor) {
        var topicNull = topicUnitFor(seg, null);
        if (topicNull) {
          topicUnit = topicDisplayUnit(topicNull, seg);
          updateActiveTerm(topicUnit, seg);
          placeMarker(topicUnit);
        } else updateActiveTerm(null);
      } else updateActiveTerm(null);
      updateTopicMarker(seg, null);
      positionMarker();
      positionTopicMarker();
      if (changed) stopTool();
      if (state.barElem) state.barElem.textContent = state.topicTarget ? topicLabelFor(seg, state.topicTarget) : '';
      /* 3g: a topic segment that resolves null never scrolled, so the
         ring rendered but the viewport stayed where the last resolved
         segment left it, and the card-group ring sat 7000 px above
         it. When the topic starts, scroll to the topic target: the
         marker and the ring are only useful if the reader can see
         them. Mirrors the following scroll in the resolved branch.
         F-1208: while following is off, nothing scrolls the page
         back, not even a topic card; the reader comes back with a
         Play press, a bar tap, or Skip. */
      if (topicUnit && changed && state.following) {
        if (wasMarkedEl !== topicUnit.el) {
          if (topicUnit.range) {
            var tr = topicUnit.range.getClientRects()[0];
            if (tr) scrollRectIntoView(tr);
          } else scrollToElement(topicUnit.el);
        }
      }
    }
    updateChapterDisplay(t);
    if (state.transcriptPanel && state.transcriptPanel.parentNode) renderTranscriptSection(seg.sectionIndex, seg);
    checkTryIt(t);
    state.lastTime = t;
    state.seekInstant = false;
  }

  /* ---------- try-it pauses ---------- */

  function checkTryIt(t) {
    var points = (state.sidecar && state.sidecar.tryIt) || [];
    if (!state.audio || state.audio.paused) return;
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      if (state.tryItFiredAt === i) continue;
      /* A try-it fires only on a continuous-play crossing. A jump or
         resume lands past the point in one step of seconds, and the
         rAF tick after the jump runs before the async 'seeked' event
         refreshes lastTime, so without this gate that first tick
         looks like a crossing and fires the point spuriously,
         consuming it. Continuous play advances a tick at a time
         (rAF ~17 ms, timeupdate ~250 ms, a throttled tab ~1 s), so
         a step over 2 s cannot be continuous play. A suppressed
         point is not consumed: seeking back before it and playing
         through still fires it. */
      if (t - state.lastTime > 2) continue;
      if (state.lastTime < p.startSeconds && t >= p.startSeconds) {
        state.tryItFiredAt = i;
        state.tryIt = p;
        state.audio.pause();
        savePosition();
        showRow3('both');
        announceTryIt(p);
        return;
      }
    }
  }

  function announceTryIt(p) {
    if (!state.bar) return;
    var el = p.element || {};
    var id = el.domId || el.id;
    var name = (el.kind || 'element') + (id ? ' ' + id : '');
    var live = document.createElement('div');
    live.setAttribute('aria-live', 'polite');
    live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
    live.textContent = 'Audio paused for a try-it on ' + name + '.';
    /* The announcement is for screen readers, not bar content: it
       lives on the body, so the bar's own text stays just its
       controls (a minimized bar reads as only the triangle). */
    (document.body || document.documentElement).appendChild(live);
    setTimeout(function () { if (live.parentNode) live.parentNode.removeChild(live); }, 5000);
  }

  /* ---------- step buttons: previous and next thing to read ---------- */

  /* The step stops, in narration order: one stop per thing to read.
     Most units are one stop, at their first segment. An eq-why unit is
     one stop per segment, so Intuition, Mathematics and Example are
     each a stop with the marker staying on the div, and Back from the
     Example goes to the Mathematics, Back from the Mathematics to the
     Intuition, Back from the Intuition to the equation line. A list
     unit is one stop per segment too, one per bullet, so Back steps
     through the bullets. Narration order, not document order: the
     equation lines are enumerated as a group before the eq-why divs,
     so document order would put both lines before both divs and Back
     from an eq-why block would land on the wrong line. Computed once;
     the page does not change while the walkthrough runs. */
  function stepStops() {
    if (state.stepStops) return state.stepStops;
    var segs = state.sidecar.segments || [];
    var seen = {};
    var stops = [];
    for (var i = 0; i < segs.length; i++) {
      var seg = segs[i];
      var base = resolveSegmentBase(seg);
      if (!base) continue;
      if (base.kind === 'eqwhy' || base.kind === 'step_list') {
        stops.push({ seg: seg, unit: resolveSegment(seg) });
      } else if (!seen[base.id]) {
        seen[base.id] = true;
        stops.push({ seg: seg, unit: base });
      }
    }
    state.stepStops = stops;
    return stops;
  }

  function currentStepIndex() {
    /* The audio's currentTime is the source of truth: it reflects a seek
       target at once, while state.currentSeg only catches up on the next
       seeked/timeupdate event. Reading the step from currentTime keeps
       rapid taps advancing instead of re-seeking to the same segment,
       which made Next look stuck. */
    var seg = null;
    if (state.audio) seg = segmentAt(state.audio.currentTime);
    if (!seg) seg = state.currentSeg;
    if (!seg) return -1;
    var stops = stepStops();
    for (var i = 0; i < stops.length; i++) if (stops[i].seg === seg) return i;
    var unit = resolveSegmentBase(seg);
    if (!unit) return -1;
    for (var j = 0; j < stops.length; j++) if (stops[j].unit === unit) return j;
    return -1;
  }

  /* Back and Next never both disable while audio is playing. When
     the current segment is not a stop, both stay enabled and step
     to the nearest stop before or after, instead of disabling. */
  function updateStepButtons() {
    if (!state.barBack || !state.barNext) return;
    var list = stepStops();
    if (!list.length) { state.barBack.disabled = true; state.barNext.disabled = true; return; }
    /* P37: disabled states follow the playhead segment, not only
       stop identity. The last segment may not itself be a stop, or
       may resolve to a unit shared with an earlier stop; Next must
       still disable at the end and Back must stay enabled. At the
       first segment Back disables and Next stays enabled. */
    var seg = null;
    if (state.audio) seg = segmentAt(state.audio.currentTime);
    if (!seg) seg = state.currentSeg;
    var t = seg ? seg.startSeconds : (state.audio ? state.audio.currentTime : 0);
    var hasPrev = false, hasNext = false;
    for (var i = 0; i < list.length; i++) {
      var st = list[i].seg ? list[i].seg.startSeconds : null;
      if (st === null) continue;
      if (st < t - 0.001) hasPrev = true;
      if (st > t + 0.001) hasNext = true;
    }
    state.barBack.disabled = !hasPrev;
    state.barNext.disabled = !hasNext;
  }

  function stepTo(dir) {
    if (!state.audio) return;
    var list = stepStops();
    if (!list.length) return;
    var cur = currentStepIndex();
    /* A unit-matched stop can be stale: stepStops dedupes by unit id,
       so the figure segment and its tool segments share one stop, and
       a prose segment can sit between that stop and the playhead. When
       a later stop starts at or before the playhead, the matched stop
       is not the one the playhead is on, so step by time instead of
       from the stale stop; otherwise Next would land before the
       playhead. */
    if (cur >= 0) {
      var now = state.audio.currentTime;
      for (var s = cur + 1; s < list.length; s++) {
        if (list[s].seg && list[s].seg.startSeconds <= now) { cur = -1; break; }
      }
    }
    var next;
    if (cur < 0) {
      /* Not on a stop: Next goes to the first stop whose segment
         starts after the audio currentTime, Back to the last stop
         whose segment starts at or before it. */
      var t = state.audio.currentTime;
      var i;
      if (dir > 0) {
        next = -1;
        for (i = 0; i < list.length; i++) {
          if (list[i].seg && list[i].seg.startSeconds > t) { next = i; break; }
        }
        if (next < 0) return;
      } else {
        next = -1;
        for (i = list.length - 1; i >= 0; i--) {
          if (list[i].seg && list[i].seg.startSeconds <= t) { next = i; break; }
        }
        if (next < 0) return;
      }
    } else {
      next = dir > 0 ? cur + 1 : cur - 1;
    }
    if (next < 0 || next >= list.length) return;
    var seg = list[next].seg;
    if (!seg) return;
    state.following = true;
    showRow3('none');
    state.audio.currentTime = seg.startSeconds;
    updateForTime(seg.startSeconds, true);
    state.audio.play();
    updateStepButtons();
  }

  /* Which chapter the audio is in: the last chapter whose start is
     at or before t. -1 when there are no chapters. */
  function chapterIndexForTime(t) {
    var chapters = (state.sidecar && state.sidecar.chapters) || [];
    var idx = -1;
    for (var i = 0; i < chapters.length; i++) {
      if ((chapters[i].startSeconds || 0) <= t) idx = i;
      else break;
    }
    return idx;
  }

  /* Mark the playing chapter in the open chapters sheet, if any:
     bold, a blue edge, and the words Now playing. Called on every
     time update, but it only touches the DOM when the chapter
     changes. */
  function markCurrentChapter(t) {
    if (!state.chaptersSheet || !state.chapterItems) return;
    var idx = chapterIndexForTime(t);
    if (idx === state.currentChapterIdx) return;
    state.currentChapterIdx = idx;
    for (var i = 0; i < state.chapterItems.length; i++) {
      var item = state.chapterItems[i];
      var cur = i === idx;
      if (item.li) {
        if (cur) item.li.classList.add('wt-chapter-current');
        else item.li.classList.remove('wt-chapter-current');
      }
      if (item.btn) {
        if (cur) item.btn.setAttribute('aria-current', 'true');
        else item.btn.removeAttribute('aria-current');
      }
      if (item.now) item.now.textContent = cur ? ' · Now playing' : '';
    }
  }

  /* The bar shows no time text at any width, only the progress
     track, filling up as the audio plays. The track fills over the
     whole walkthrough, not one chapter, so it never goes back at a
     chapter boundary. The chapter mark in the open chapters sheet
     still updates. */
  function updateChapterDisplay(t) {
    if (!state.barMidFill || !state.sidecar) return;
    var total = Math.max(1, state.sidecar.totalSeconds || 0);
    var frac = Math.max(0, Math.min(1, t / total));
    /* While the reader drags the track, the fill and the slider
       value show the drag target, not the playhead; the playhead
       takes them back on release. */
    if (!state.scrubbing) {
      state.barMidFill.style.width = (frac * 100).toFixed(1) + '%';
      if (state.barTrack) {
        state.barTrack.setAttribute('aria-valuenow', String(Math.round(frac * 100)));
        state.barTrack.setAttribute('aria-valuetext', fmt(t) + ' of ' + fmt(total));
      }
    }
    markCurrentChapter(t);
  }

  /* F-1372: the progress track scrubs. Tap seeks, drag previews
     the target time and fill, release seeks. The seek lands like
     a chapter tap: following on, marker moved at once with an
     instant scroll, never a smooth transit. Play state is kept:
     scrubbing while paused stays paused at the new time, so the
     reader can line up a spot before pressing Play. */
  function scrubTotal() {
    return Math.max(1, (state.sidecar && state.sidecar.totalSeconds) || 0);
  }
  function scrubShow(frac) {
    if (state.scrubHideTimer) { clearTimeout(state.scrubHideTimer); state.scrubHideTimer = null; }
    var total = scrubTotal();
    if (state.barMidFill) state.barMidFill.style.width = (frac * 100).toFixed(1) + '%';
    if (state.barTrack) {
      state.barTrack.setAttribute('aria-valuenow', String(Math.round(frac * 100)));
      state.barTrack.setAttribute('aria-valuetext', fmt(frac * total) + ' of ' + fmt(total));
    }
    if (state.barScrubTime) {
      state.barScrubTime.textContent = fmt(frac * total) + ' / ' + fmt(total);
      state.barScrubTime.classList.add('wt-on');
    }
  }
  function scrubHide() {
    if (state.barScrubTime) state.barScrubTime.classList.remove('wt-on');
  }
  function scrubSeek(frac) {
    if (!state.audio || !state.sidecar) return;
    var total = scrubTotal();
    var target = Math.max(0, Math.min(total - 0.25, frac * total));
    state.tryIt = null;
    state.following = true;
    showRow3('none');
    state.audio.currentTime = target;
    updateForTime(target, true);
    savePosition();
  }
  function wireScrub(track) {
    function fracAt(e) {
      var r = track.getBoundingClientRect();
      if (!r.width) return 0;
      return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    }
    track.addEventListener('pointerdown', function (e) {
      if (!state.audio || !state.sidecar) return;
      e.preventDefault();
      state.scrubbing = true;
      state.scrubFrac = fracAt(e);
      try { track.setPointerCapture(e.pointerId); } catch (err) { /* mouse still tracks */ }
      scrubShow(state.scrubFrac);
    });
    track.addEventListener('pointermove', function (e) {
      if (!state.scrubbing) return;
      state.scrubFrac = fracAt(e);
      scrubShow(state.scrubFrac);
    });
    function endScrub(commit) {
      if (!state.scrubbing) return;
      state.scrubbing = false;
      scrubHide();
      if (commit) scrubSeek(state.scrubFrac || 0);
      else if (state.audio) updateChapterDisplay(state.audio.currentTime);
    }
    track.addEventListener('pointerup', function () { endScrub(true); });
    track.addEventListener('pointercancel', function () { endScrub(false); });
    track.addEventListener('keydown', function (e) {
      if (!state.audio || !state.sidecar) return;
      var total = scrubTotal();
      var step = e.shiftKey ? 60 : 10;
      var target = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') target = state.audio.currentTime + step;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') target = state.audio.currentTime - step;
      else if (e.key === 'PageUp') target = state.audio.currentTime + 60;
      else if (e.key === 'PageDown') target = state.audio.currentTime - 60;
      else if (e.key === 'Home') target = 0;
      else if (e.key === 'End') target = total - 0.25;
      if (target === null) return;
      e.preventDefault();
      scrubSeek(Math.max(0, Math.min(1, target / total)));
      scrubShow(Math.max(0, Math.min(1, target / total)));
      state.scrubHideTimer = setTimeout(scrubHide, 1200);
    });
  }

  /* ---------- bottom bar ---------- */

  function buildBar() {
    var bar = document.createElement('div');
    bar.className = 'wt-bar wt-ui';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Walkthrough player');
    var main = document.createElement('div');
    main.className = 'wt-bar-main';
    var backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'wt-bar-step';
    backBtn.setAttribute('aria-label', 'Previous');
    var backFull = document.createElement('span');
    backFull.className = 'wt-full';
    backFull.textContent = 'Back';
    var backShort = document.createElement('span');
    backShort.className = 'wt-short';
    backShort.textContent = '‹';
    backBtn.appendChild(backFull);
    backBtn.appendChild(backShort);
    backBtn.addEventListener('click', function () { stepTo(-1); });
    var play = document.createElement('button');
    play.type = 'button';
    play.className = 'wt-bar-play';
    play.textContent = 'Play';
    play.addEventListener('click', function () { togglePlay(); });
    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'wt-bar-step';
    nextBtn.setAttribute('aria-label', 'Next');
    var nextFull = document.createElement('span');
    nextFull.className = 'wt-full';
    nextFull.textContent = 'Next';
    var nextShort = document.createElement('span');
    nextShort.className = 'wt-short';
    nextShort.textContent = '›';
    nextBtn.appendChild(nextFull);
    nextBtn.appendChild(nextShort);
    nextBtn.addEventListener('click', function (e) { if (e && e.stopPropagation) e.stopPropagation(); stepTo(1); });
    /* The middle of the bar carries only the progress track, filling
       up as the audio plays. No time text lives anywhere in the bar:
       no chapter time, no total time, no Total readout, at any
       width. No chapter title text lives anywhere in the bar
       either; titles live in the chapters list. */
    var mid = document.createElement('div');
    mid.className = 'wt-bar-mid';
    var track = document.createElement('div');
    track.className = 'wt-bar-track';
    track.setAttribute('role', 'slider');
    track.setAttribute('tabindex', '0');
    track.setAttribute('aria-label', 'Seek');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    track.setAttribute('aria-valuenow', '0');
    var fill = document.createElement('div');
    fill.className = 'wt-bar-trackfill';
    track.appendChild(fill);
    var scrubTime = document.createElement('span');
    scrubTime.className = 'wt-bar-scrubtime';
    scrubTime.setAttribute('aria-hidden', 'true');
    mid.appendChild(scrubTime);
    mid.appendChild(track);
    wireScrub(track);
    var elem = document.createElement('span');
    elem.className = 'wt-bar-elem';
    var speedSel = document.createElement('select');
    speedSel.className = 'wt-bar-speed';
    speedSel.setAttribute('aria-label', 'Speed');
    SPEEDS.forEach(function (sp) {
      var opt = document.createElement('option');
      opt.value = sp.toFixed(1);
      opt.textContent = sp.toFixed(1) + 'x';
      speedSel.appendChild(opt);
    });
    speedSel.value = state.speed.toFixed(1);
    speedSel.addEventListener('change', function () {
      var sp = parseFloat(speedSel.value);
      if (SPEEDS.indexOf(sp) < 0) { speedSel.value = state.speed.toFixed(1); return; }
      state.speed = sp;
      save(SPEED_KEY, { r: sp });
      if (state.audio) state.audio.playbackRate = sp;
    });
    var chaptersBtn = document.createElement('button');
    chaptersBtn.type = 'button';
    var chFull = document.createElement('span');
    chFull.className = 'wt-full';
    chFull.textContent = 'Chapters';
    var chShort = document.createElement('span');
    chShort.className = 'wt-short';
    chShort.textContent = 'Ch.';
    chaptersBtn.appendChild(chFull);
    chaptersBtn.appendChild(chShort);
    chaptersBtn.addEventListener('click', function () { toggleChapters(chaptersBtn); });
    /* The Music button opens the track picker, with the tracks
       and No music, the same list as the top row, plus the volume
       slider. Picking a track switches the music at once and saves
       the choice, as selectMusic does. */
    var musicBtn = document.createElement('button');
    musicBtn.type = 'button';
    var muFull = document.createElement('span');
    muFull.className = 'wt-full';
    muFull.textContent = 'Music';
    var muShort = document.createElement('span');
    muShort.className = 'wt-short';
    muShort.textContent = '♪';
    musicBtn.appendChild(muFull);
    musicBtn.appendChild(muShort);
    musicBtn.addEventListener('click', function () { toggleMusicSheet(musicBtn); });
    var minBtn = document.createElement('button');
    minBtn.type = 'button';
    minBtn.className = 'wt-bar-minbtn';
    minBtn.setAttribute('aria-label', 'Minimize player');
    minBtn.textContent = '▾';
    minBtn.addEventListener('click', function (e) { if (e && e.stopPropagation) e.stopPropagation(); toggleMinimize(); });
    var row3 = document.createElement('div');
    row3.className = 'wt-bar-row3';
    row3.style.display = 'none';
    main.appendChild(backBtn);
    main.appendChild(play);
    main.appendChild(nextBtn);
    main.appendChild(mid);
    main.appendChild(elem);
    main.appendChild(speedSel);
    main.appendChild(chaptersBtn);
    main.appendChild(musicBtn);
    main.appendChild(minBtn);
    /* The save line in the bar itself, so the listener sees it while
       listening, not only in the row above. Hidden until the save
       starts, and hidden again when the bar is minimized. */
    var barSave = document.createElement('div');
    barSave.className = 'wt-bar-save';
    bar.appendChild(main);
    bar.appendChild(barSave);
    bar.appendChild(row3);
    /* Way back with no Jump button: tapping the player bar itself,
       anywhere that is not a control, restores following and scrolls
       to the marked unit, the same return Jump performed. The bar is
       always on screen at every width (the element name is hidden
       under 480 px, but the bar, its progress track and the save line
       are not), so the way back is always available. Control taps
       (buttons, the speed select) are untouched: the handler ignores
       any click whose target sits inside a button, select, input or
       link. Following stays off until the reader taps, so scrolling
       away to re-read still works, and the next equation or
       group-talk segment still pulls its line or card into view on
       its own. */
    bar.addEventListener('click', function (e) {
      if (state.following) return;
      var n = e.target;
      while (n && n !== bar) {
        var tag = n.tagName;
        if (tag === 'BUTTON' || tag === 'SELECT' || tag === 'INPUT' || tag === 'A') return;
        if (n.classList && n.classList.contains('wt-bar-track')) return;
        n = n.parentNode;
      }
      state.following = true;
      if (state.markedEl) scrollToElement(state.markedEl);
      else if (state.currentSeg) {
        var u = resolveSegment(state.currentSeg);
        if (u && u.el) scrollToElement(u.el);
      }
    });
    var row = document.querySelector('.pc-row');
    if (row && row.parentNode) row.parentNode.insertBefore(bar, row.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);
    state.bar = bar;
    state.barSave = barSave;
    state.barMid = mid;
    state.barMidFill = fill;
    state.barTrack = track;
    state.barScrubTime = scrubTime;
    if (!state.saveListenersAdded) {
      state.saveListenersAdded = true;
      window.addEventListener('online', refreshSaveLine);
      window.addEventListener('offline', refreshSaveLine);
    }
    refreshSaveLine();
    state.barElem = elem;
    state.barPlay = play;
    state.barBack = backBtn;
    state.barNext = nextBtn;
    state.barMinBtn = minBtn;
    state.barSpeed = speedSel;
    state.musicBtn = musicBtn;
    updateMusicBtn();
    state.row3 = row3;
    state.chaptersBtn = chaptersBtn;
    updateStepButtons();
    updateChapterDisplay(0);
    if (loadMinimized()) {
      state.minimized = true;
      bar.classList.add('wt-min');
      minBtn.textContent = '▴';
      minBtn.setAttribute('aria-label', 'Expand player');
    }
    syncBarSpacer();
    if ('ResizeObserver' in window) {
      if (state.barSpacerObs) { try { state.barSpacerObs.disconnect(); } catch (e) {} }
      state.barSpacerObs = new ResizeObserver(function () { syncBarSpacer(); });
      state.barSpacerObs.observe(bar);
    }
    return bar;
  }

  function syncBarSpacer() {
    if (!document.body) return;
    var need = (state.bar && state.bar.parentNode && !state.minimized) ? barHeight() : 0;
    if (need > 0) {
      if (!state.barSpacer) {
        var sp = document.createElement('div');
        sp.className = 'wt-bar-spacer wt-ui';
        sp.setAttribute('aria-hidden', 'true');
        sp.style.pointerEvents = 'none';
        document.body.appendChild(sp);
        state.barSpacer = sp;
      }
      state.barSpacer.style.height = (need + 12) + 'px';
    } else if (state.barSpacer && state.barSpacer.parentNode) {
      state.barSpacer.parentNode.removeChild(state.barSpacer);
      state.barSpacer = null;
    }
  }

  function toggleMinimize() {
    if (!state.bar) return;
    state.minimized = !state.minimized;
    save(MIN_KEY, { m: state.minimized });
    state.bar.classList.toggle('wt-min', state.minimized);
    if (state.barMinBtn) {
      state.barMinBtn.textContent = state.minimized ? '▴' : '▾';
      state.barMinBtn.setAttribute('aria-label', state.minimized ? 'Expand player' : 'Minimize player');
    }
    /* Minimizing the bar minimizes what the bar opened (Ramin,
       2026-12-14): the music picker, chapters sheet and transcript
       panel are separate fixed elements the wt-min class never
       touched, so the picker stayed open over the minimized strip
       and only a tap on Music closed it. Close every sheet on
       minimize; expanding does not reopen one. Focus returns to
       the minimize button, the control that stays on screen. */
    if (state.minimized) {
      var hadSheet = !!(state.musicSheet || state.chaptersSheet || state.transcriptPanel);
      closeSheets(false);
      if (hadSheet && state.barMinBtn) state.barMinBtn.focus();
    }
    /* The bar height is measured live wherever it is used, so minimizing
       and expanding re-measure on their own. The sheet and panel pin their
       bottom to the bar height at open time, so re-pin them here, and
       re-scroll the marked element when following is on, so expanding the
       bar never covers it. The third row is left alone: hiding Resume
       during a try-it pause would strand the reader. */
    if (state.chaptersSheet && state.chaptersSheet.parentNode) state.chaptersSheet.style.bottom = barHeight() + 'px';
    if (state.transcriptPanel && state.transcriptPanel.parentNode) state.transcriptPanel.style.bottom = barHeight() + 'px';
    syncBarSpacer();
    if (state.following && state.markedEl) scrollToElement(state.markedEl);
  }

  function showRow3(kind) {
    if (!state.row3) return;
    state.row3.textContent = '';
    if (kind === 'none') { state.row3.style.display = 'none'; return; }
    state.row3.style.display = 'flex';
    function mkBtn(text, fn) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.addEventListener('click', fn);
      state.row3.appendChild(b);
      return b;
    }
    /* No Jump button (Ramin, 2026-12-02: "get rid of the jump option").
       Row 3 now appears only for try-it pauses (Resume and Skip).
       The way back after a manual scroll is a tap on the player bar
       itself, anywhere that is not a control: it restores following
       and scrolls to the marked unit (see the bar tap handler in the
       bar build). Any other kind hides the row, so a stale 'jump'
       kind can never show an empty row. */
    if (kind !== 'tryit' && kind !== 'both') { state.row3.style.display = 'none'; return; }
    if (kind === 'tryit' || kind === 'both') {
      mkBtn('Resume', function () {
        state.tryIt = null;
        showRow3('none');
        if (state.audio) { state.audio.play(); scrollToCurrentSegment(); }
      });
      mkBtn('Skip', function () {
        var p = state.tryIt;
        state.tryIt = null;
        state.following = true;
        showRow3('none');
        if (p && state.audio) {
          var segs = state.sidecar.segments;
          var next = null;
          for (var i = 0; i < segs.length; i++) {
            if (segs[i].startSeconds > p.startSeconds) { next = segs[i]; break; }
          }
          if (next) state.audio.currentTime = next.startSeconds;
        }
        if (state.audio) state.audio.play();
      });
    }
  }

  function pauseFollowing() {
    if (!state.following) return;
    state.following = false;
    /* Row 3 stays hidden on a manual scroll: there is no Jump
       button anymore, and row 3 appears only for try-it pauses. */
    showRow3(state.tryIt ? 'both' : 'none');
  }

  /* Topmost readable unit with at least 24 pixels of its height, or its
     full height where shorter, inside the visible area. Section titles
     and subheads yield to the next readable unit below them, and units
     with no segment are skipped. */
  function topVisibleUnit() {
    var bottom = visibleBottom();
    var top = navTop();
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.kind === 'section_title' || u.kind === 'subhead') continue;
      var r = u.el.getBoundingClientRect();
      var visTop = Math.max(top, r.top);
      var visBottom = Math.min(bottom, r.bottom);
      var vis = visBottom - visTop;
      var need = Math.min(24, r.height);
      if (vis >= need && r.bottom > 0 && r.top < bottom) {
        if (!firstSegmentForUnit(u)) continue;
        return u;
      }
    }
    return null;
  }

  function firstSegmentForUnit(unit) {
    var segs = state.sidecar.segments;
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s.paragraphId === unit.id) return s;
      /* The base resolution names the list itself; the list-item
         mapping names one item, so it never matches the list unit. */
      var resolved = resolveSegmentBase(s);
      if (resolved === unit) return s;
    }
    return null;
  }

  /* ---------- chapters and transcript ---------- */

  function closeSheets(returnFocus) {
    var hadChapters = !!state.chaptersSheet;
    var hadTranscript = !!state.transcriptPanel;
    if (state.chaptersSheet && state.chaptersSheet.parentNode) {
      state.chaptersSheet.parentNode.removeChild(state.chaptersSheet);
      state.chaptersSheet = null;
      if (returnFocus && state.chaptersBtn) state.chaptersBtn.focus();
    }
    if (state.transcriptPanel && state.transcriptPanel.parentNode) {
      state.transcriptPanel.parentNode.removeChild(state.transcriptPanel);
      state.transcriptPanel = null;
      if (returnFocus && state.transcriptBtn) state.transcriptBtn.focus();
    }
    if (state.musicSheet && state.musicSheet.parentNode) {
      state.musicSheet.parentNode.removeChild(state.musicSheet);
      state.musicSheet = null;
      if (returnFocus && !hadChapters && !hadTranscript && state.musicBtn) state.musicBtn.focus();
    }
  }

  function toggleChapters(btn) {
    if (state.chaptersSheet) { closeSheets(true); return; }
    closeSheets(false);
    var sheet = document.createElement('div');
    sheet.className = 'wt-sheet wt-ui';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-label', 'Chapters');
    var h = document.createElement('h2');
    h.textContent = 'Chapters' + ((state.parts && state.part) ? ' · Part ' + state.part : '');
    sheet.appendChild(h);
    var ul = document.createElement('ul');
    var chapters = state.sidecar.chapters || [];
    state.chapterItems = [];
    state.currentChapterIdx = -1;
    chapters.forEach(function (ch, chIdx) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = ch.title || ('Section ' + (ch.sectionIndex + 1));
      var now = document.createElement('span');
      now.className = 'wt-now';
      b.appendChild(now);
      state.chapterItems.push({ li: li, btn: b, now: now, start: ch.startSeconds || 0 });
      b.addEventListener('click', function () {
        closeSheets(false);
        state.tryIt = null;
        state.following = true;
        showRow3('none');
        if (state.audio) {
          /* Move the marker to the chapter segment at tap time
             instead of clearing it and waiting for seeked or
             playback to bring it back. The marker never sits on the
             old paragraph or on a sheet row, and a slow seek or a
             refused play cannot leave the reader with no marker. */
          var start = ch.startSeconds || 0;
          state.audio.currentTime = start;
          updateForTime(start, true);
          state.audio.play();
        }
      });
      li.appendChild(b);
      ul.appendChild(li);
      (ch.subChapters || ch.sub_chapters || []).forEach(function (sub) {
        var li2 = document.createElement('li');
        li2.className = 'wt-sub';
        var b2 = document.createElement('button');
        b2.type = 'button';
        b2.textContent = sub.mark || sub.text || '';
        b2.addEventListener('click', function () {
          closeSheets(false);
          state.tryIt = null;
          state.following = true;
          showRow3('none');
          if (state.audio) {
            var subStart = sub.startSeconds || sub.start_seconds || 0;
            state.audio.currentTime = subStart;
            updateForTime(subStart, true);
            state.audio.play();
          }
        });
        li2.appendChild(b2);
        ul.appendChild(li2);
      });
    });
    sheet.appendChild(ul);
    sheet.style.bottom = barHeight() + 'px';
    document.body.appendChild(sheet);
    state.chaptersSheet = sheet;
    markCurrentChapter(state.audio ? state.audio.currentTime : 0);
    var firstBtn = sheet.querySelector('button');
    if (firstBtn) firstBtn.focus();
  }

  /* The track picker, opened from the bar's Music button: the
     tracks and No music, the same list as the top row, plus the
     volume slider and a Mute/Unmute toggle. Picking a track switches
     the music at once and saves the choice, as selectMusic does, and
     closes the picker. */
  function toggleMusicSheet(btn) {
    if (state.musicSheet) { closeSheets(true); return; }
    closeSheets(false);
    var sheet = document.createElement('div');
    sheet.className = 'wt-sheet wt-ui';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-label', 'Background music');
    var h = document.createElement('h2');
    h.textContent = 'Music';
    sheet.appendChild(h);
    var ul = document.createElement('ul');
    /* Volume lives in the picker too, not only in the top row:
       the bar is where the reader is while listening. Same 0 to
       100 slider mapping to 0 to 0.2, kept in step with the top
       slider by setMusicVolume. */
    var volLi = document.createElement('li');
    var volLab = document.createElement('label');
    volLab.textContent = 'Volume ';
    var vol = document.createElement('input');
    vol.type = 'range';
    vol.min = '0';
    vol.max = '100';
    vol.step = '1';
    vol.value = String(Math.round(state.musicVolume * 500));
    vol.setAttribute('aria-label', 'Music volume');
    vol.addEventListener('input', function () {
      var v = parseInt(vol.value, 10) / 500;
      if (v > 0) state.musicLastNonZeroVol = v;
      setMusicVolume(v);
      muteBtn.textContent = v > 0 ? 'Mute' : 'Unmute';
    });
    var muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = 'wt-music-mute';
    muteBtn.style.cssText = 'margin-left:.5rem;padding:.15rem .5rem;font-size:.75rem;border:1px solid #1f618d;border-radius:6px;background:#fff;color:#1f618d;cursor:pointer;width:auto';
    muteBtn.textContent = state.musicVolume > 0 ? 'Mute' : 'Unmute';
    muteBtn.setAttribute('aria-label', 'Mute background music');
    muteBtn.setAttribute('aria-pressed', state.musicVolume === 0 ? 'true' : 'false');
    muteBtn.addEventListener('click', function () {
      if (state.musicVolume > 0) {
        state.musicLastNonZeroVol = state.musicVolume;
        setMusicVolume(0);
      } else {
        setMusicVolume(state.musicLastNonZeroVol || 0.08);
      }
    });
    volLab.appendChild(vol);
    volLi.appendChild(volLab);
    volLi.appendChild(muteBtn);
    ul.appendChild(volLi);
    state.musicVolSheet = vol;
    state.musicMuteBtnSheet = muteBtn;
    var tracks = [{ title: 'No music', index: -1 }].concat(MUSIC_TRACKS.map(function (t, i) { return { title: t.title, index: i }; }));
    tracks.forEach(function (tr) {
      var li = document.createElement('li');
      if (tr.index === state.musicTrack) li.className = 'wt-chapter-current';
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = tr.title + (tr.index === state.musicTrack ? ' · Now playing' : '');
      b.addEventListener('click', function () {
        selectMusic(tr.index);
        closeSheets(false);
      });
      li.appendChild(b);
      ul.appendChild(li);
    });
    sheet.appendChild(ul);
    sheet.style.bottom = barHeight() + 'px';
    document.body.appendChild(sheet);
    state.musicSheet = sheet;
    if (btn) btn.focus();
  }

  function toggleTranscript(btn) {
    if (state.transcriptPanel) { closeSheets(true); return; }
    closeSheets(false);
    var panel = document.createElement('div');
    panel.className = 'wt-panel wt-ui';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Transcript');
    document.body.appendChild(panel);
    state.transcriptPanel = panel;
    positionTranscriptPanel();
    if (!state.transcriptLoaded) {
      var url;
      try { url = new URL(state.entry.script, BASE).href; } catch (e) { url = ''; }
      fetch(url).then(function (res) {
        if (!res.ok) throw new Error('script fetch failed');
        return res.json();
      }).then(function (script) {
        state.transcriptData = script;
        state.transcriptLoaded = true;
        renderTranscriptSection(state.currentSection >= 0 ? state.currentSection : 0, state.currentSeg);
      }).catch(function () {
        panel.textContent = '';
        var m = document.createElement('p');
        m.textContent = 'Transcript could not load.';
        var again = document.createElement('button');
        again.type = 'button';
        again.textContent = 'Try again';
        again.addEventListener('click', function () {
          state.transcriptLoaded = false;
          toggleTranscript(btn);
          toggleTranscript(btn);
        });
        panel.appendChild(m);
        panel.appendChild(again);
      });
    } else {
      renderTranscriptSection(state.currentSection >= 0 ? state.currentSection : 0, state.currentSeg);
    }
  }

  function positionTranscriptPanel() {
    var panel = state.transcriptPanel;
    if (!panel) return;
    if (window.innerWidth <= 640) {
      panel.style.left = '0';
      panel.style.right = '0';
      panel.style.top = 'auto';
      panel.style.bottom = barHeight() + 'px';
      panel.style.width = '100vw';
      panel.style.maxHeight = '60vh';
      panel.style.borderLeft = '0';
      panel.style.borderTop = '1px solid #999';
    } else {
      var row = document.querySelector('.pc-row');
      var top = 0;
      if (row) {
        var r = row.getBoundingClientRect();
        if (r.bottom > 0) top = Math.max(0, r.bottom);
      }
      panel.style.left = 'auto';
      panel.style.right = '0';
      panel.style.top = top + 'px';
      panel.style.bottom = barHeight() + 'px';
      panel.style.width = '360px';
      panel.style.maxHeight = 'none';
      panel.style.borderLeft = '1px solid #999';
      panel.style.borderTop = '0';
    }
  }

  function renderTranscriptSection(sectionIndex, seg) {
    var panel = state.transcriptPanel;
    if (!panel || !state.transcriptData) return;
    var sections = state.transcriptData.sections;
    if (!sections || !sections.length) {
      /* Flat scripts carry top-level units only: group them by section. */
      var flat = state.transcriptData.units || [];
      var grouped = [], bySec = {};
      flat.forEach(function (fu) {
        var si = (typeof fu.sectionIndex === 'number') ? fu.sectionIndex : fu.section_index;
        if (!bySec[si]) { bySec[si] = { sectionIndex: si, units: [] }; grouped.push(bySec[si]); }
        bySec[si].units.push(fu);
      });
      sections = grouped;
    }
    var currentIdx = -1;
    for (var i = 0; i < sections.length; i++) {
      var secIdx = (typeof sections[i].sectionIndex === 'number') ? sections[i].sectionIndex : sections[i].section_index;
      if (secIdx === sectionIndex) { currentIdx = i; break; }
    }
    if (currentIdx < 0) {
      /* Script sections run in sidecar chapter order, so the chapter
         position for this section is the script section index. */
      var chapters = state.sidecar.chapters || [];
      for (var j = 0; j < chapters.length; j++) {
        if (chapters[j].sectionIndex === sectionIndex) { currentIdx = j; break; }
      }
    }
    if (currentIdx < 0 || currentIdx >= sections.length) return;
    var sec = sections[currentIdx];
    panel.textContent = '';
    var h = document.createElement('h2');
    h.textContent = sec.section || sec.title || '';
    panel.appendChild(h);
    var segIndex = -1;
    if (seg) {
      var segs = state.sidecar.segments;
      segIndex = segs.indexOf(seg);
    }
    (sec.units || []).forEach(function (u) {
      var p = document.createElement('p');
      p.className = 'wt-tr-line';
      var isExpl = u.kind && u.kind !== 'prose' && u.kind !== 'section_title';
      if (isExpl) {
        p.classList.add('wt-tr-expl');
        var tag = document.createElement('span');
        tag.className = 'wt-tr-tag';
        tag.textContent = 'Explanation ';
        p.appendChild(tag);
      }
      p.appendChild(document.createTextNode(String(u.spoken || u.text || '').replace(/\[\[[a-z]+:[^\]]+\]\]\s?/g, '')));
      var uSeg = (typeof u.segmentIndex === 'number') ? u.segmentIndex : u.segment_index;
      if (typeof uSeg === 'number' && uSeg === segIndex) p.classList.add('wt-tr-current');
      panel.appendChild(p);
    });
  }

  /* ---------- playback, resume, cross-pause ---------- */

  function savePosition() {
    if (!state.audio || !state.sidecar) return;
    var seg = state.currentSeg;
    save(slugKey(), {
      v: state.entry.version,
      t: state.audio.currentTime,
      section: seg ? seg.sectionIndex : 0,
      unit: seg ? seg.unitIndex : 0,
      savedAt: Date.now(),
    });
  }

  /* The saved start for one part, or the active entry on a
     single-part page. A part's saved position is offered only when
     its stored version matches that part's own registry version. */
  function savedStartFor(partObj) {
    var entry = partObj ? partObj.entry : state.entry;
    var sidecar = partObj ? partObj.sidecar : state.sidecar;
    if (!entry || !sidecar) return 0;
    var saved = load(partObj ? slugKeyFor(partObj.part) : slugKey());
    if (!saved || saved.v !== entry.version) return 0;
    var t = typeof saved.t === 'number' && isFinite(saved.t) ? saved.t : 0;
    var total = sidecar.totalSeconds;
    if (t > RESUME_MIN_SECS && t < total - RESUME_MIN_SECS) return t;
    return 0;
  }

  function savedStart() {
    return savedStartFor(null);
  }

  /* The button label for one part, or the active entry on a
     single-part page. Part labels are short, one line at phone
     width: "Part 1 (11 min)", "Playing part 1", "Resume part 1".
     The time is left out (F-1552): a long label widens the button
     and shifts the row. The bottom bar shows the time while
     playing. The single-part labels keep their "Walk through with
     audio" form, which is already one line; this branch runs only
     for a part button. */
  /* The section range a part covers, from its sidecar chapters, so a
     learner can choose a part from the row without opening its
     Chapters sheet. Part 1 covers the intro and sections 1-2, part 2
     covers sections 3-11. Derived from the chapter sectionIndex
     values, so it follows whatever the sidecar carries. Returns ''
     when the chapters carry no section index, and then no subtitle
     is shown. */
  function partCoverText(partObj) {
    var chs = (partObj.sidecar && partObj.sidecar.chapters) || [];
    if (!chs.length) return '';
    var min = Infinity, max = -Infinity;
    for (var i = 0; i < chs.length; i++) {
      var idx = chs[i].sectionIndex;
      if (typeof idx !== 'number') continue;
      if (idx < min) min = idx;
      if (idx > max) max = idx;
    }
    if (min === Infinity || max === -Infinity) return '';
    if (min === 0) {
      if (max === 0) return 'Intro';
      return 'Intro, sections 1-' + max;
    }
    if (min === max) return 'Section ' + min;
    return 'Sections ' + min + '-' + max;
  }

  function buttonLabelFor(partObj) {
    var sidecar = partObj ? partObj.sidecar : state.sidecar;
    if (!sidecar) return '';
    var pos = savedStartFor(partObj);
    var total = mins(sidecar.totalSeconds);
    if (partObj) {
      var partName = (partObj.label || ('Part ' + partObj.part)).toLowerCase();
      var partNameCap = partObj.label || ('Part ' + partObj.part);
      /* While this part is the active part and its audio is playing,
         say so in words with the current time. The row otherwise marks
         the playing part only by a fill change, which a learner misses,
         and the fill is out of view once the page has scrolled, since
         the player scrolls to the section being read. Single-part
         pages keep their exact labels; this branch runs only for a
         part button. */
      if (state.part === partObj.part && state.audio && !state.audio.paused) {
        return 'Playing ' + partName;
      }
      /* P24: the resume label carries the saved time, so the
         reader knows where Resume lands before tapping it. The
         worst-case span sizing above already reserves the room. */
      if (pos) return 'Resume ' + partName + ' (' + fmt(pos) + ')';
      return partNameCap + ' (' + total + ')';
    }
    if (pos) return 'Resume walkthrough (' + fmt(pos) + ' of ' + total + ')';
    return 'Walk through with audio (' + total + ')';
  }

  function buttonLabel() {
    return buttonLabelFor(null);
  }

  /* A plain message in the bar, replacing any earlier one. With a
     retry it also adds a Try again button, as the old load error did. */
  function showBarMessage(text, withRetry) {
    if (!state.bar) return;
    var old = state.bar.querySelector('.wt-bar-msg');
    if (old) old.parentNode.removeChild(old);
    var m = document.createElement('div');
    m.className = 'wt-bar-msg';
    m.textContent = text;
    state.bar.appendChild(m);
    if (withRetry) {
      var again = document.createElement('button');
      again.type = 'button';
      again.textContent = 'Try again';
      again.addEventListener('click', function () {
        if (state.audio) {
          state.audio.load();
          state.audio.play();
        }
      });
      state.bar.appendChild(again);
    }
  }

  function createAudio() {
    var au = document.createElement('audio');
    au.preload = 'none';
    au.setAttribute('aria-label', 'Walkthrough audio');
    au.playbackRate = state.speed;
    au.defaultPlaybackRate = state.speed;
    var src;
    try { src = new URL(state.entry.audio, BASE).href; } catch (e) { return null; }
    au.src = src;
    var lastSave = 0;
    au.addEventListener('play', function () {
      /* Narration playing takes over from an explicit music
         preview: from here the music follows the narration, so a
         later narration pause pauses the music too. */
      state.musicPreview = false;
      /* Any resume ends a try-it pause, whichever control resumed:
         the top Resume button and the bar Play left the Resume/Skip
         row live beside Pause while playing, and that Skip then
         jumped past the next narration. The row Resume already
         clears it before playing; clearing here covers every path. */
      if (state.tryIt) { state.tryIt = null; showRow3('none'); }
      state.playing = true;
      document.documentElement.classList.add('wt-nav-min');
      applyReadingHighlight();
      state.loading = false;
      if (state.barPlay) state.barPlay.textContent = 'Pause';
      tellWorkerPlaying();
      syncMusic();
      /* The row button gains its Playing label while this part plays,
         and loses it on pause, so the row names the part in play. */
      refreshTopButton();
      document.dispatchEvent(new CustomEvent('audio-started', { detail: { source: 'walkthrough' } }));
    });
    au.addEventListener('playing', function () {
      state.loading = false;
      if (state.barPlay) state.barPlay.textContent = 'Pause';
      syncMusic();
    });
    au.addEventListener('waiting', function () {
      state.loading = true;
      if (state.barPlay) state.barPlay.textContent = 'Loading';
    });
    au.addEventListener('pause', function () {
      state.playing = false;
      clearReadingPaint();
      if (state.barPlay) state.barPlay.textContent = 'Play';
      savePosition();
      syncMusic();
      refreshTopButton();
      stopTool();
    });
    au.addEventListener('seeked', function () {
      clearMarker();
      state.lastTime = au.currentTime;
      updateForTime(au.currentTime, true);
      savePosition();
    });
    au.addEventListener('timeupdate', function () {
      var now = Date.now();
      if (now - lastSave > 5000) { lastSave = now; savePosition(); }
      updateForTime(au.currentTime, false);
    });
    au.addEventListener('ended', function () {
      /* Auto-advance (audio-chunks plan section 4.2): when a chunk
         ends and a next chunk exists on this page, start it with no
         tap, through the existing part-switch path. The teardown
         below runs only at the last chunk. */
      if (state.parts && state.part) {
        var next = partByNum(state.part + 1);
        if (next) {
          var finishedKey = slugKey();
          activatePart(next);
          /* The switch saved the finished chunk's end position under
             its own key first, so clear that key after the switch:
             a completed chunk has nothing to resume, and the next
             chunk starts at 0. */
          clear(finishedKey);
          return;
        }
      }
      state.playing = false;
      stopTool();
      if (state.musicAudio) { state.musicAudio.pause(); try { state.musicAudio.currentTime = 0; } catch (e) { /* ignore */ } }
      clear(slugKey());
      clearMarker();
      if (state.outlinedEl) state.outlinedEl.classList.remove('wt-section-current');
      state.outlinedEl = null;
      state.currentSection = -1;
      if (state.bar && state.bar.parentNode) state.bar.parentNode.removeChild(state.bar);
      state.bar = null;
      if (state.barSpacerObs) { try { state.barSpacerObs.disconnect(); } catch (e) {} state.barSpacerObs = null; }
      syncBarSpacer();
      state.audio = null;
      askCachedOnInit();
      refreshTopButton();
    });
    au.addEventListener('error', function () {
      state.playing = false;
      clearReadingPaint();
      syncMusic();
      if (!state.bar) return;
      if (state.barPlay) state.barPlay.textContent = 'Play';
      if (typeof navigator.onLine === 'boolean' && !navigator.onLine) {
        showBarMessage(OFFLINE_MSG, false);
        return;
      }
      showBarMessage('The walkthrough could not load.', true);
    });
    state.audio = au;
    return au;
  }

  function rafLoop() {
    if (!state.audio || state.audio.ended) { state.rafId = 0; return; }
    if (!state.audio.paused) {
      var t = state.audio.currentTime;
      updateForTime(t, false);
    }
    state.rafId = requestAnimationFrame(rafLoop);
  }

  /* F-1165 (Ramin, 2026-12-08): pressing Play always scrolls to
     the part being narrated, including when resuming after scrolling
     away to change the volume. The same return the bar tap performs:
     restore following and scroll to the marked unit, else the current
     segment's resolved unit. A Play press is the reader asking to
     follow again, so it restores following first and then scrolls.
     This supersedes P34's Play-scroll ban: the later Ramin order
     wins, and the playScrollEnsure helper P34 names no longer exists
     in the player. */
  function scrollToCurrentSegment() {
    state.following = true;
    /* F-1433: a (re)start re-arms following and the settle window:
       scroll events in the first 1.5 s after playback (re)starts
       are the browser restoring the scroll position and the layout
       settling after a reload, not the reader scrolling away. */
    state.playStartAt = Date.now();
    if (state.markedEl) { scrollToElement(state.markedEl); return; }
    if (state.currentSeg) {
      var u = resolveSegment(state.currentSeg);
      if (u && u.el) scrollToElement(u.el);
    }
  }

  function togglePlay() {
    if (!state.audio) return;
    if (state.audio.paused) {
      if (state.loading) return;
      state.audio.play();
      scrollToCurrentSegment();
    } else {
      state.audio.pause();
    }
  }

  function startWalkthrough(fromTop) {
    if (!state.bar) buildBar();
    if (state.audio) { togglePlay(); return; }
    if (state.firstPlayPending) return;
    /* Offline, the player asks the worker first whether this
       walkthrough is saved. Cached plays from the cache; not cached
       shows the plain not-saved message instead of starting playback,
       with no stuck loading box and no retries. */
    if (typeof navigator.onLine === 'boolean' && !navigator.onLine) {
      state.firstPlayPending = true;
      var gen = ++state.playGen;
      askWorkerCached(audioUrl(), 1000).then(function (cached) {
        if (gen !== state.playGen) return;
        state.firstPlayPending = false;
        if (cached === true) { beginFirstPlay(); return; }
        showOfflineNotSaved();
      });
      return;
    }
    state.firstPlayPending = true;
    var gen2 = ++state.playGen;
    waitForWorkerReady().then(function () {
      if (gen2 !== state.playGen) return;
      state.firstPlayPending = false;
      beginFirstPlay();
    });
  }

  function beginFirstPlay() {
    if (state.audio) { togglePlay(); return; }
    var au = createAudio();
    if (!au) return;
    var pos = savedStart();
    if (pos) {
      /* Seek before play, not on loadedmetadata: playing first ran
         the intro segment at the page top until the metadata seek
         landed, so after a reload the marker sat on the opening
         while the saved place waited. Setting currentTime queues
         the seek, and updateForTime below puts the marker and the
         following scroll on the saved segment at once. */
      try { au.currentTime = pos; } catch (e) { /* ignore */ }
    }
    if (state.barPlay) state.barPlay.textContent = 'Loading';
    state.loading = true;
    /* First play starts the save: the worker caches the audio in
       the background, so the row and the bar read Saving... until
       the worker reports it cached. */
    if (!state.savedShown) showSavingIndicator();
    au.play();
    if (!state.rafId) state.rafId = requestAnimationFrame(rafLoop);
    state.following = true;
    state.playStartAt = Date.now();
    if (pos) updateForTime(pos, true);
  }

  var topButton = null;

  function refreshTopButton() {
    /* On a two-part page every part button is refreshed, not only the
       active one: when the reader switches parts, the outgoing part's
       button must drop its Playing label back to Resume or plain at
       the same moment the incoming part's button gains it. Refreshing
       only the active button would leave a stale Playing label on the
       part that just stopped. */
    if (state.parts) {
      state.parts.forEach(function (p) {
        if (!p.button || !p.sidecar) return;
        var label = buttonLabelFor(p);
        p.button.textContent = '';
        p.button.appendChild(svgPlay());
        p.button.appendChild(document.createTextNode(label));
      });
      return;
    }
    var b = topButton;
    var label = buttonLabel();
    if (!b || !state.sidecar) return;
    b.textContent = '';
    b.appendChild(svgPlay());
    b.appendChild(document.createTextNode(label));
  }

  function showLiveButton(wtSpan) {
    wtSpan.textContent = '';
    /* The span hugs its real content now; the worst-case sizing only
       reserved space while it was empty. Clearing in the same step as
       filling keeps the row from shifting after the button paints. */
    wtSpan.style.minHeight = '';
    wtSpan.style.minWidth = '';
    var b = button(buttonLabel(), true);
    b.addEventListener('click', function () {
      if (!state.audio) { startWalkthrough(); return; }
      if (state.audio.paused) {
        state.audio.play();
        scrollToCurrentSegment();
      } else {
        state.audio.pause();
      }
    });
    topButton = b;
    wtSpan.appendChild(b);
    showMusicRow(wtSpan);
    showDownloadBtn(wtSpan);
    if (state.savedShown) showSavedIndicator();
  }

  /* A part button. The button for one part, on a multi-part page.
     Music and download are added once, after the last walkthrough
     span, whichever part validates first. */
  function showLiveButtonFor(partObj) {
    var wtSpan = partObj.span;
    wtSpan.textContent = '';
    wtSpan.style.minHeight = '';
    wtSpan.style.minWidth = '';
    var b = button(buttonLabelFor(partObj), true);
    b.addEventListener('click', function () { onPartButtonClick(partObj); });
    partObj.button = b;
    wtSpan.appendChild(b);
    /* F-1552: no section label under the button. The partCoverText
       helper stays for callers that still need the range, but the
       row no longer shows it; the labels added a line under every
       part and made the card tall. */
    var lastSpan = state.parts[state.parts.length - 1].span;
    showMusicRow(lastSpan);
    showDownloadBtn(lastSpan);
    if (partObj.savedShown) showSavedIndicatorFor(partObj);
  }

  /* A part button click. If this part is already the active part
     and its audio exists, toggle play and pause, exactly as the
     single button does today. Otherwise switch to this part: the
     old part pauses and its position is saved under its own key,
     and the new part plays from its own saved position. */
  function onPartButtonClick(partObj) {
    if (state.audio && state.part === partObj.part) {
      if (state.audio.paused) {
        state.audio.play();
        scrollToCurrentSegment();
      } else {
        state.audio.pause();
      }
      return;
    }
    activatePart(partObj);
  }

  function activatePart(partObj) {
    resetForPartSwitch();
    state.entry = partObj.entry;
    state.part = partObj.part;
    state.sidecar = partObj.sidecar;
    syncSaveStateFromPart();
    startPrecompute();
    startWalkthrough();
  }

  /* Drop everything the outgoing part built, so the incoming part
     starts clean. The bar, the audio element, the marker, the
     section outline, any open sheets, and every cache derived from
     the outgoing part's sidecar or script are reset here. Shared
     reader preferences are not reset: the speed, the music track
     and volume, the minimized state (re-read from storage by
     buildBar), and the page enumeration. The outgoing part's
     position is saved under its own key before anything is
     dropped, so a switch never loses where the reader was. */
  function resetForPartSwitch() {
    if (state.audio) {
      savePosition();
      try { state.audio.pause(); } catch (e) { /* ignore */ }
      state.audio = null;
    }
    if (state.bar && state.bar.parentNode) state.bar.parentNode.removeChild(state.bar);
    state.bar = null;
    if (state.barSpacerObs) { try { state.barSpacerObs.disconnect(); } catch (e) {} state.barSpacerObs = null; }
    syncBarSpacer();
    state.barMid = null;
    state.barMidFill = null;
    state.barElem = null;
    state.barPlay = null;
    state.barBack = null;
    state.barNext = null;
    state.barMinBtn = null;
    state.barSpeed = null;
    state.barSave = null;
    state.musicBtn = null;
    state.chaptersBtn = null;
    state.transcriptBtn = null;
    state.row3 = null;
    clearMarker();
    if (state.outlinedEl) state.outlinedEl.classList.remove('wt-section-current');
    state.outlinedEl = null;
    closeSheets(false);
    state.chaptersSheet = null;
    state.musicSheet = null;
    state.transcriptPanel = null;
    stopTool();
    if (state.activeEqt) { state.activeEqt.classList.remove('eqt-active'); state.activeEqt = null; }
    if (state.activeTermLines) {
      for (var tli = 0; tli < state.activeTermLines.length; tli++) state.activeTermLines[tli].classList.remove('wt-term-line');
      state.activeTermLines = null;
    }
    if (state.activeTermLine) { state.activeTermLine.classList.remove('wt-term-line'); state.activeTermLine = null; }
    if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = 0; }
    if (state.scrollTimer) { clearTimeout(state.scrollTimer); state.scrollTimer = 0; }
    state.currentSeg = null;
    state.currentSection = -1;
    state.lastTime = 0;
    state.stepStops = null;
    state.liCache = null;
    state._segParaIds = null;
    state.hashes = null;
    state.hashVerified = false;
    state.transcriptData = null;
    state.transcriptLoaded = false;
    state.chapterItems = null;
    state.currentChapterIdx = -1;
    state.tryIt = null;
    state.tryItFiredAt = -1;
    state.following = true;
    state.loading = false;
    state.playing = false;
    state.firstPlayPending = false;
    /* Bump the generation so a first-play callback started by the
       outgoing part cannot fire beginFirstPlay for the incoming
       part. */
    state.playGen++;
    state.progScroll = false;
    state.scrollGen = 0;
    state.refUnits = {};
    state.offlineMsgShown = false;
  }

  /* ---------- scroll and keyboard ---------- */

  function bindScroll() {
    window.addEventListener('scroll', function () {
      if (state.progScroll) return;
      /* F-1433: ignore scroll events in the settle window after
         playback (re)starts: the browser restoring the scroll
         position and the layout settling after a reload are not the
         reader scrolling away, and must not stop following (which
         would strand the marker off screen). After the window, a
         scroll still stops following as before (F-1208). */
      if (state.playStartAt && Date.now() - state.playStartAt < 1500) return;
      if (state.audio && state.following) pauseFollowing();
    }, { passive: true });
    function userGrab() {
      state.progScroll = false;
      if (state.audio && state.following) pauseFollowing();
    }
    window.addEventListener('wheel', userGrab, { passive: true });
    /* Never pause following on a tap (touchstart): tapping Play, a dropdown,
       or a tool button on mobile must keep auto-scroll active. Only pause
       when the reader actually drags vertically outside the player chrome. */
    var touchY0 = null, touchInChrome = false;
    window.addEventListener('touchstart', function (e) {
      touchY0 = (e.touches && e.touches[0]) ? e.touches[0].clientY : null;
      touchInChrome = !!(e.target && e.target.closest && e.target.closest('.wt-ui'));
    }, { passive: true });
    window.addEventListener('touchmove', function (e) {
      if (touchInChrome || touchY0 === null) return;
      var y = (e.touches && e.touches[0]) ? e.touches[0].clientY : touchY0;
      if (Math.abs(y - touchY0) > 14) {
        touchY0 = null;
        userGrab();
      }
    }, { passive: true });
    window.addEventListener('resize', function () {
      positionMarker();
      positionTranscriptPanel();
      if (state.following && state.markedEl) scrollToElement(state.markedEl);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (state.chaptersSheet || state.transcriptPanel || state.musicSheet) {
          closeSheets(true);
          e.stopPropagation();
        }
      }
    });
    document.addEventListener('audio-started', function (e) {
      if (e.detail && e.detail.source === 'podcast' && state.audio && !state.audio.paused) {
        state.audio.pause();
      }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') savePosition();
    });
    window.addEventListener('pagehide', function () { savePosition(); });
  }

  /* ---------- init ---------- */

  /* ---------- headless check modes (?wtcheck=targets | ?wtcheck=anchors) ---------- */

  function emitCheckOutput(obj) {
    var old = document.getElementById('wt-check-output');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var el = document.createElement('script');
    el.id = 'wt-check-output';
    el.type = 'application/json';
    el.textContent = JSON.stringify(obj);
    (document.body || document.documentElement).appendChild(el);
  }

  function waitForKatex(cb) {
    var rawMath = /\\\(/.test((document.body && document.body.textContent) || '');
    if (!rawMath) { cb(null); return; }
    if ((window.siteMath && window.siteMath.ready) || document.querySelector('.katex')) { cb(null); return; }
    if (window.siteMath && window.siteMath.error) { cb(window.siteMath.error); return; }
    var done = false;
    function finish(err) {
      if (done) return;
      done = true;
      document.removeEventListener('sitemath:ready', onReady);
      document.removeEventListener('sitemath:error', onErr);
      cb(err || null);
    }
    function onReady() { finish(null); }
    function onErr(e) { finish((e && e.detail && e.detail.file) ? ('KaTeX failed to load: ' + e.detail.file) : 'KaTeX failed to load'); }
    document.addEventListener('sitemath:ready', onReady);
    document.addEventListener('sitemath:error', onErr);
    var tries = 0;
    function poll() {
      if (done) return;
      if ((window.siteMath && window.siteMath.ready) || document.querySelector('.katex')) { finish(null); return; }
      if (tries >= 50) { finish('KaTeX did not render within wait window (CDN slow/blocked)'); return; }
      tries++;
      setTimeout(poll, 100);
    }
    poll();
  }

  function runCheckTargets(slug) {
    waitForKatex(function (katexErr) {
      if (katexErr) {
        emitCheckOutput({ mode: 'targets', slug: slug, error: katexErr, cards: {}, figures: {}, tools: {}, paragraphs: {}, codes: {} });
        return;
      }
      state.units = enumerateUnits();
      state.unitsById = {};
      for (var i = 0; i < state.units.length; i++) state.unitsById[state.units[i].id] = state.units[i];
      var cst = document.createElement('style');
      cst.textContent = CSS;
      (document.head || document.documentElement).appendChild(cst);
      enhanceCodeDrops();
    enhanceFigDrops();
    bindFigDropReaderState();
    relayoutCodeSections();
    window.addEventListener('load', relayoutCodeSections);
    window.addEventListener('resize', relayoutCodeSections);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayoutCodeSections);
    setTimeout(relayoutCodeSections, 400);
      var out = { mode: 'targets', slug: slug, cards: {}, figures: {}, tools: {}, paragraphs: {}, paragraphRows: [] };

      /* Equation cards, lines, dropdowns, terms */
      var cards = document.querySelectorAll('.eq-card');
      for (var c = 0; c < cards.length; c++) {
        var card = cards[c];
        var cid = card.id || ('eq-card-' + c);
        var lineEls = card.querySelectorAll('.eq-line');
        var lines = [];
        for (var li = 0; li < lineEls.length; li++) lines.push(li + 1);
        var drops = [];
        var dropEls = card.querySelectorAll('.eq-drop');
        for (var di = 0; di < dropEls.length; di++) {
          drops.push({ id: dropEls[di].id || null, equation: dropEls[di].getAttribute('data-equation') || null });
        }
        var terms = {};
        var dupTerms = [];
        var kEls = card.querySelectorAll('[data-k]');
        for (var ki = 0; ki < kEls.length; ki++) {
          var k = kEls[ki].getAttribute('data-k');
          var lineIdx = null;
          var anc = kEls[ki];
          while (anc && anc !== card) {
            if (anc.classList && anc.classList.contains('eq-line')) {
              for (var lj = 0; lj < lineEls.length; lj++) { if (lineEls[lj] === anc) { lineIdx = lj + 1; break; } }
              break;
            }
            anc = anc.parentNode;
          }
          var txt = (kEls[ki].textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
          if (terms[k]) dupTerms.push(k);
          else terms[k] = { line: lineIdx, text: txt };
        }
        out.cards[cid] = { lines: lines, drops: drops, terms: terms, duplicateTerms: dupTerms };
      }

      /* Figures & addressable SVG/DOM parts */
      var figs = document.querySelectorAll('figure');
      for (var f = 0; f < figs.length; f++) {
        var fig = figs[f];
        var fid = fig.id || ('unid-figure-' + f);
        var parts = {};
        var idEls = fig.querySelectorAll('[id]');
        for (var pi = 0; pi < idEls.length; pi++) {
          var pe = idEls[pi];
          var pid = pe.id;
          if (!pid) continue;
          var pr = pe.getBoundingClientRect ? pe.getBoundingClientRect() : null;
          parts[pid] = {
            tag: (pe.tagName || '').toLowerCase(),
            text: (pe.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60),
            zeroSize: !!(pr && pr.width === 0 && pr.height === 0)
          };
        }
        var hasDemo = !!fig.querySelector('.demo');
        out.figures[fid] = { hasId: !!fig.id, hasDemo: hasDemo, parts: parts };
      }

      /* Interactive tools (.demo) */
      var demos = document.querySelectorAll('.demo');
      for (var d = 0; d < demos.length; d++) {
        var dm = demos[d];
        var did = dm.id || ('unid-demo-' + d);
        var dparts = {};
        var dpEls = dm.querySelectorAll('[id]');
        for (var dpi = 0; dpi < dpEls.length; dpi++) {
          dparts[dpEls[dpi].id] = (dpEls[dpi].tagName || '').toLowerCase();
        }
        out.tools[did] = { wtStep: typeof dm.wtStep === 'function', parts: dparts };
      }

      /* Enumerated paragraphs, fingerprints & sentence counts using player's exact helpers */
      out.codes = {};
      var fpPromises = [];
      var seenParaOcc = {};
      for (var u = 0; u < state.units.length; u++) {
        (function (un, uIdx) {
          if (un.kind === 'code' && un.el) {
            var cranges = parseCodeRanges(un.el);
            var cbands = [];
            for (var cb = 0; cb < Math.max(1, cranges.length); cb++) cbands.push(cb + 1);
            out.codes[un.id] = { bands: cbands, ranges: cranges };
          }
          var scnt = 0;
          try {
            if (un.el && (un.kind === 'prose' || un.kind === 'subhead' || un.kind === 'eqwhy' || un.kind === 'intuition' || un.kind === 'intro')) {
              scnt = sentenceTextMap(un.el).bounds.length;
            }
          } catch (e) {}
          var fpStr = '';
          try { fpStr = un.el ? fingerprintInput(un.el, un.kind).slice(0, 64) : ''; } catch (e) {}
          var occ = (seenParaOcc[un.id] || 0);
          seenParaOcc[un.id] = occ + 1;
          var row = {
            index: uIdx,
            id: un.id,
            occurrence: occ,
            kind: un.kind,
            section: un.section,
            ordinal: un.ordinal,
            domId: un.domId || null,
            sentences: scnt,
            fp: fpStr,
            hash: null
          };
          out.paragraphRows.push(row);
          if (occ === 0) out.paragraphs[un.id] = row;
          if (un.el) {
            fpPromises.push(
              fingerprintHash(un.el, un.kind).then(function (h) {
                row.hash = h;
              }).catch(function () {})
            );
          }
        })(state.units[u], u);
      }
      Promise.all(fpPromises).then(function () {
        emitCheckOutput(out);
      });
    });
  }

  function runCheckAnchors(slug) {
    waitForKatex(function (katexErr) {
      if (katexErr) {
        emitCheckOutput({ mode: 'anchors', slug: slug, error: katexErr });
        return;
      }
      state.units = enumerateUnits();
      state.unitsById = {};
      for (var i = 0; i < state.units.length; i++) state.unitsById[state.units[i].id] = state.units[i];
      var cst = document.createElement('style');
      cst.textContent = CSS;
      (document.head || document.documentElement).appendChild(cst);
      enhanceCodeDrops();
    enhanceFigDrops();
    bindFigDropReaderState();
    relayoutCodeSections();
    window.addEventListener('load', relayoutCodeSections);
    window.addEventListener('resize', relayoutCodeSections);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayoutCodeSections);
    setTimeout(relayoutCodeSections, 400);
      var params = new URLSearchParams(location.search || '');
      var entry = WALKTHROUGHS[slug];
      var sidecarUrl = params.get('wtcheck_sidecar') || (entry && entry.sidecar) || ('podcasts/' + slug.replace(/\.html$/, '') + '-walkthrough-sidecar.json');
      fetch(sidecarUrl).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status + ' fetching ' + sidecarUrl);
        return r.json();
      }).then(function (sc) {
        if (!sc || sc.formatVersion !== 1 || !Array.isArray(sc.segments) || !sc.segments.length ||
            (!Array.isArray(sc.paragraphs) && !Array.isArray(sc.paragraphManifest)) ||
            typeof sc.audioFingerprint !== 'string' || !sc.audioFingerprint) {
          emitCheckOutput({
            mode: 'anchors',
            slug: slug,
            error: 'Sidecar structural validation failed (missing formatVersion/segments/paragraphs/audioFingerprint).'
          });
          return;
        }
        state.sidecar = sc;
        state.following = false;
        state.misses = [];
        var segs = sc.segments || [];
        var checked = 0;
        var failures = [];
        var topicChecked = 0;
        var topicFailures = [];
        var allCodeDrops = document.querySelectorAll('.code-drop');
        var codeDropsMinimized = 0;
        for (var cdi = 0; cdi < allCodeDrops.length; cdi++) {
          var cdb = allCodeDrops[cdi].querySelector('.code-drop-body');
          if (cdb && window.getComputedStyle(cdb).display === 'none') codeDropsMinimized++;
        }
        var codeBandSteps = [];
        for (var si = 0; si < segs.length; si++) {
          var seg = segs[si];
          var times = [{ label: 'seg', t: seg.startSeconds + 0.05 }];
          var lists = [
            ['line', seg.lineAnchors],
            ['term', seg.termAnchors],
            ['part', seg.partAnchors],
            ['sentence', seg.sentenceAnchors]
          ];
          for (var li = 0; li < lists.length; li++) {
            var arr = lists[li][1];
            if (!arr || !arr.length) continue;
            for (var ai = 0; ai < arr.length; ai++) {
              times.push({ label: lists[li][0] + ':' + (arr[ai].term || arr[ai].part || arr[ai].line || arr[ai].sentence), t: seg.startSeconds + arr[ai].t + 0.05 });
            }
          }
          for (var ti = 0; ti < times.length; ti++) {
            var beforeMiss = state.misses.length;
            try { updateForTime(times[ti].t, true); } catch (e) {
              failures.push({ segIndex: si, anchor: times[ti].label, reason: 'exception: ' + e.message });
              continue;
            }
            checked++;
            if (state.misses.length > beforeMiss) {
              var m = state.misses[state.misses.length - 1];
              failures.push({ segIndex: si, anchor: times[ti].label, reason: m.reason, key: m.key });
            } else if (state.markerEl && state.markedEl) {
              var mr = { left: parseFloat(state.markerEl.style.left) || 0, top: parseFloat(state.markerEl.style.top) || 0 };
              if (state.markedEl.closest && (state.markedEl.closest('.code-drop-body') || state.markedEl.closest('.eq-drop-body') || state.markedEl.closest('.fig-drop-body'))) {
                failures.push({ segIndex: si, anchor: times[ti].label, reason: 'marker landed inside dropdown notes body' });
              }
              if (state.markedEl.classList && state.markedEl.classList.contains('wt-code-band')) {
                codeBandSteps.push({
                  segIndex: si,
                  kind: seg.kind,
                  band: Number(state.markedEl.getAttribute('data-band') || 0),
                  top: Math.round(state.markedEl.offsetTop)
                });
              }
              var tr = null;
              if (state.markedLinesRegion) tr = cardLinesRect(state.markedEl);
              if (!tr && state.markedRange) {
                var rbr = state.markedRange.getBoundingClientRect();
                if (rbr && (rbr.width > 0 || rbr.height > 0)) tr = rbr;
              }
              if (!tr) tr = state.markedEl.getBoundingClientRect();
              if (!tr || (tr.width === 0 && tr.height === 0)) {
                failures.push({ segIndex: si, anchor: times[ti].label, reason: 'zero-size target rect' });
              } else {
                var tl = tr.left + window.scrollX, tt = tr.top + window.scrollY;
                var trR = tr.right + window.scrollX, tb = tr.bottom + window.scrollY;
                var dx = mr.left < tl ? tl - mr.left : (mr.left > trR ? mr.left - trR : 0);
                var dy = mr.top < tt ? tt - mr.top : (mr.top > tb ? mr.top - tb : 0);
                var dist = Math.round(Math.hypot(dx, dy));
                if (dist > 36) {
                  failures.push({ segIndex: si, anchor: times[ti].label, reason: 'marker too far from target (' + dist + 'px)' });
                }
              }
            } else if (seg.paragraphId) {
              failures.push({ segIndex: si, anchor: times[ti].label, reason: 'marker did not resolve (stale paragraph hash or missing target)' });
            }
          }
          if (seg.topicAnchor) {
            topicChecked++;
            if (!state.topicTarget || !state.topicEl) {
              topicFailures.push({ segIndex: si, topic: seg.topicAnchor, reason: 'topicAnchor did not resolve' });
            }
          }
        }
        emitCheckOutput({
          mode: 'anchors',
          slug: slug,
          sidecar: sidecarUrl,
          segments: segs.length,
          anchorsChecked: checked,
          failureCount: failures.length,
          topicChecked: topicChecked,
          topicFailureCount: topicFailures.length,
          codeDropsTotal: allCodeDrops.length,
          codeDropsMinimizedAtRest: codeDropsMinimized,
          codeBandSteps: codeBandSteps,
          failures: failures.slice(0, 100),
          topicFailures: topicFailures.slice(0, 50)
        });
      }).catch(function (e) {
        emitCheckOutput({ mode: 'anchors', slug: slug, error: e && e.message ? e.message : String(e) });
      });
    });
  }

  function init() {
    var slug = pageName(location.pathname);
    if (!slug) return;
    state.slug = slug;
    var wtcheck = (typeof URLSearchParams !== 'undefined') ? new URLSearchParams(location.search || '').get('wtcheck') : null;
    if (wtcheck === 'targets') { runCheckTargets(slug); return; }
    if (wtcheck === 'anchors') { runCheckAnchors(slug); return; }
    state.speed = loadSpeed();
    var mp = loadMusic();
    state.musicTrack = mp.track;
    state.musicVolume = mp.volume;
    if (mp.migrated) saveMusic();
    /* Enumerate before any UI is injected, so injected UI never enters
       the enumeration. */
    state.units = enumerateUnits();
    for (var i = 0; i < state.units.length; i++) state.unitsById[state.units[i].id] = state.units[i];
    var st = document.createElement('style');
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
    enhanceCodeDrops();
    enhanceFigDrops();
    bindFigDropReaderState();
    relayoutCodeSections();
    window.addEventListener('load', relayoutCodeSections);
    window.addEventListener('resize', relayoutCodeSections);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayoutCodeSections);
    setTimeout(relayoutCodeSections, 400);
    var entry = WALKTHROUGHS[slug];
    var ensured = ensureRow(entry);
    if (!ensured) return;
    var row = ensured.row;
    var wtSpan = ensured.wtSpan;
    if (!entry) {
      /* Setup removal of our own span happens at once. */
      removeSpanNow(wtSpan);
      bindScroll();
      return;
    }
    if (entry.parts) {
      initMultiPart(entry, row, ensured.wtSpans);
      return;
    }
    state.entry = entry;
    askCachedOnInit();
    var ph = button('Loading walkthrough…', false);
    ph.disabled = true;
    wtSpan.appendChild(ph);
    bindScroll();
    var outerTimer = setTimeout(function () {
      if (!state.validationDone) {
        state.validationDone = true;
        validationFailed(row, wtSpan, 'validation timed out after 10 seconds');
      }
    }, OUTER_MS);
    validateSidecar(entry).then(function (sc) {
      clearTimeout(outerTimer);
      state.validationDone = true;
      state.sidecar = sc;
      showLiveButton(wtSpan);
      startPrecompute();
    }).catch(function (e) {
      clearTimeout(outerTimer);
      state.validationDone = true;
      validationFailed(row, wtSpan, e && e.message ? e.message : 'validation failed');
    });
  }

  /* A multi-part page. Each part validates its own sidecar
     independently, so a failing part hides only its own span. A
     fingerprint mismatch never hides a part (Ramin, 2026-12-16).
     The 10-second outer timer hides only the parts still
     unresolved when it fires, and a part that resolves after
     the timer never shows a button on a removed span. Each
     part gets its own span (part 1 the walkthrough span, part N
     walkthrough-partN), so no part's button wipes another's. */
  function initMultiPart(entry, row, wtSpans) {
    state.parts = entry.parts.map(function (pe, i) {
      return {
        entry: pe,
        sidecar: null,
        part: pe.part || (i + 1),
        label: pe.label || ('Part ' + (pe.part || (i + 1))),
        span: wtSpans[i],
        button: null,
        saveState: 'none',
        savedEl: null,
        savedShown: false,
        resolved: false,
        failed: false,
        validated: false,
      };
    });
    askCachedOnInit();
    state.parts.forEach(function (p) {
      var ph = button('Loading walkthrough…', false);
      ph.disabled = true;
      p.span.appendChild(ph);
    });
    bindScroll();
    var outerTimer = setTimeout(function () {
      if (state.validationDone) return;
      state.validationDone = true;
      state.parts.forEach(function (p) {
        if (!p.resolved) {
          p.resolved = true;
          p.failed = true;
          validationFailed(row, p.span, 'validation timed out after 10 seconds');
        }
      });
    }, OUTER_MS);
    var settled = 0;
    var total = state.parts.length;
    function oneSettled() {
      settled++;
      if (settled >= total && !state.validationDone) {
        state.validationDone = true;
        clearTimeout(outerTimer);
      }
    }
    state.parts.forEach(function (p) {
      validateSidecar(p.entry).then(function (sc) {
        p.sidecar = sc;
        p.resolved = true;
        oneSettled();
        if (p.failed) return;
        p.validated = true;
        showLiveButtonFor(p);
      }).catch(function (e) {
        p.resolved = true;
        oneSettled();
        if (p.failed) return;
        p.failed = true;
        validationFailed(row, p.span, e && e.message ? e.message : 'validation failed');
      });
    });
  }

  /* Test hook for the live checks. Resolves a synthetic segment through
     the real resolveSegment and places the marker, so a check can verify
     the mechanism (for example an equation line) without a rebuilt
     sidecar. Read only in practice: it never writes the sidecar. */
  window.__wtTest = {
    resolveSegment: resolveSegment,
    placeMarker: placeMarker,
    updateForTime: updateForTime,
    updateTopicMarker: updateTopicMarker,
    openEqDrop: openEqDrop,
    stepTool: stepTool,
    stopTool: stopTool,
    elementNameFor: elementNameFor,
    state: state
  };

  function safeInit() { try { registerWorker(); init(); } catch (e) { /* nothing renders */ } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safeInit);
  else safeInit();
})();
