/* tutorial-nav.js: Previous and Next tutorial links on the crumb line.
   Plan: new-asks-2026-11-04/prev-next/PLAN.md (rev 5), sections 1.2 and 2.2.
   The ORDER and TITLES blocks are written by gen_tutorial_order.py from the
   catalog order of tutorial.html. Do not edit them by hand. One writer: the
   prev-next lane, branch prev-next. No CSS here; the PREV-NEXT block in
   PREREQ-ROW.md is inline on every page. Without JS the crumb stays. */
(function () {
  'use strict';
  var ENABLED = true;

  /* ORDER-BEGIN */
  var ORDER = [
    ["linear-algebra.html", "Vectors and Matrices", "Vectors and Matrices", "Math Foundations"],
    ["probability.html", "Probability", "Probability and Bayes Rule", "Math Foundations"],
    ["distributions.html", "Bernoulli Uniform", "Bernoulli, Categorical and Uniform Distributions", "Math Foundations"],
    ["gaussian.html", "Gaussian", "The Gaussian Distribution", "Math Foundations"],
    ["eigen-svd.html", "Eigenvectors", "Eigenvalues and Eigenvectors", "Math Foundations"],
    ["svd.html", "SVD", "Singular Value Decomposition (SVD)", "Math Foundations"],
    ["likelihood-em.html", "Maximum Likelihood", "Maximum Likelihood Estimation", "Classical Machine Learning"],
    ["em-algorithm.html", "EM Algorithm", "The EM Algorithm", "Classical Machine Learning"],
    ["regression.html", "Regression", "Linear Regression", "Classical Machine Learning"],
    ["logistic.html", "Logistic Regression", "Logistic Regression", "Classical Machine Learning"],
    ["mlp.html", "MLPs", "Multilayer Perceptrons (MLP)", "Classical Machine Learning"],
    ["trees.html", "Decision Trees", "Decision Trees", "Classical Machine Learning"],
    ["random-forests.html", "Random Forests", "Random Forests", "Classical Machine Learning"],
    ["gradient-boosting.html", "Gradient Boosting", "Gradient Boosting", "Classical Machine Learning"],
    ["xgboost.html", "XGBoost and LightGBM", "XGBoost and LightGBM", "Classical Machine Learning"],
    ["svm.html", "SVMs", "Support Vector Machines (SVM)", "Classical Machine Learning"],
    ["knn.html", "k-NN", "k-Nearest Neighbors (k-NN)", "Classical Machine Learning"],
    ["naive-bayes.html", "Naive Bayes", "Naive Bayes", "Classical Machine Learning"],
    ["kmeans.html", "k-Means", "k-Means Clustering", "Classical Machine Learning"],
    ["gmm.html", "GMMs", "Gaussian Mixture Models (GMM)", "Classical Machine Learning"],
    ["hmm.html", "HMMs", "Hidden Markov Models (HMM)", "Classical Machine Learning"],
    ["pca.html", "PCA", "Principal Component Analysis (PCA)", "Classical Machine Learning"],
    ["ica.html", "ICA", "Independent Component Analysis (ICA)", "Classical Machine Learning"],
    ["nmf.html", "NMF", "Non-negative Matrix Factorization (NMF)", "Classical Machine Learning"],
    ["tsne.html", "t-SNE", "t-SNE", "Classical Machine Learning"],
    ["reco.html", "Recommender Systems", "Recommender Systems", "Classical Machine Learning"],
    ["cnn.html", "CNN Basics", "CNN Basics: Convolution, Stride and Pooling", "Deep Learning Fundamentals"],
    ["cnn-receptive-fields.html", "Receptive Fields", "Receptive Fields, Dilation and Causal Convolutions", "Deep Learning Fundamentals"],
    ["cnn-architectures.html", "CNN Architectures Overview", "Classic CNN Architectures: Overview", "Deep Learning Fundamentals"],
    ["alexnet.html", "AlexNet", "AlexNet", "Deep Learning Fundamentals"],
    ["vgg.html", "VGG", "VGG: Deep Stacks of 3\u00d73 Convolutions", "Deep Learning Fundamentals"],
    ["inception.html", "Inception", "Inception (GoogLeNet) and 1\u00d71 Convolutions", "Deep Learning Fundamentals"],
    ["resnet.html", "ResNet", "ResNet and Residual Connections", "Deep Learning Fundamentals"],
    ["efficient-cnns.html", "MobileNet and MobileNetV2", "Depthwise Separable Convolutions: MobileNet and MobileNetV2", "Deep Learning Fundamentals"],
    ["squeeze-excitation.html", "Squeeze-and-Excitation", "Squeeze-and-Excitation", "Deep Learning Fundamentals"],
    ["efficientnet.html", "EfficientNet", "EfficientNet Compound Scaling", "Deep Learning Fundamentals"],
    ["rnn.html", "RNN Basics", "RNN Basics: Recurrence and Backpropagation Through Time", "Deep Learning Fundamentals"],
    ["gru-lstm.html", "Gated RNNs", "Gated RNNs: Why Gates Keep Memory Alive", "Deep Learning Fundamentals"],
    ["gru.html", "GRU", "GRU: Gated Recurrent Unit", "Deep Learning Fundamentals"],
    ["lstm.html", "LSTM", "LSTM: Long Short-Term Memory", "Deep Learning Fundamentals"],
    ["crossentropy-loss.html", "Cross-Entropy", "Cross-Entropy Loss", "Deep Learning Fundamentals"],
    ["kl-divergence.html", "KL Divergence", "KL Divergence", "Deep Learning Fundamentals"],
    ["gradient-descent.html", "Gradient Descent", "Gradient Descent", "Deep Learning Fundamentals"],
    ["backpropagation.html", "Backpropagation", "Backpropagation and Gradient Checking", "Deep Learning Fundamentals"],
    ["ctc-loss.html", "CTC Loss", "CTC Loss", "Deep Learning Fundamentals"],
    ["errors.html", "Model Errors", "Understanding Model Errors", "Deep Learning Fundamentals"],
    ["regularization.html", "Regularization", "Regularization: Methods Against Overfitting", "Deep Learning Fundamentals"],
    ["dropout.html", "Dropout", "Dropout", "Deep Learning Fundamentals"],
    ["l1-l2-regularization.html", "L1 and L2", "L1 and L2 Regularization", "Deep Learning Fundamentals"],
    ["data-augmentation.html", "Data Augmentation", "Data Augmentation", "Deep Learning Fundamentals"],
    ["mixup.html", "Mixup", "Mixup: Training on Blended Examples", "Deep Learning Fundamentals"],
    ["class-imbalance.html", "Class Imbalance", "Class Imbalance: Resampling, Class Weights and Focal Loss", "Deep Learning Fundamentals"],
    ["optimizers.html", "Momentum", "SGD, Momentum and Nesterov", "Deep Learning Fundamentals"],
    ["adaptive-optimizers.html", "Adaptive Optimizers", "Adaptive Optimizers: One Step Size per Weight", "Deep Learning Fundamentals"],
    ["adagrad.html", "AdaGrad", "AdaGrad: Per-Weight Step Sizes from All Past Gradients", "Deep Learning Fundamentals"],
    ["rmsprop.html", "RMSProp", "RMSProp: Step Sizes from a Moving Average of Recent Gradients", "Deep Learning Fundamentals"],
    ["adam.html", "Adam", "Adam: Momentum and RMSProp with Bias Correction", "Deep Learning Fundamentals"],
    ["optimizers-in-practice.html", "Optimizers in Practice", "Optimizers in Practice: The Training Loop Around the Optimizer", "Deep Learning Fundamentals"],
    ["adamw.html", "AdamW", "AdamW: Decoupled Weight Decay for Adam", "Deep Learning Fundamentals"],
    ["sam.html", "SAM", "Sharpness-Aware Minimization (SAM): Training Toward Flat Minima", "Deep Learning Fundamentals"],
    ["lr-schedules.html", "Step Size Schedules", "Step Size Schedules: Warmup, Decay, Cosine and Restarts", "Deep Learning Fundamentals"],
    ["gradient-clipping.html", "Gradient Clipping", "Gradient Clipping: Capping Exploding Gradients", "Deep Learning Fundamentals"],
    ["normalization.html", "Layers Compared", "Normalization Layers Compared", "Deep Learning Fundamentals"],
    ["batch-normalization.html", "Batch Normalization", "Batch Normalization", "Deep Learning Fundamentals"],
    ["layer-normalization.html", "Layer Normalization", "Layer Normalization and RMSNorm", "Deep Learning Fundamentals"],
    ["group-normalization.html", "Group Normalization", "Group Normalization and Instance Normalization", "Deep Learning Fundamentals"],
    ["scaling-laws.html", "Scaling Laws", "Scaling Laws", "Deep Learning Fundamentals"],
    ["ssl.html", "Self-Supervised", "Self-Supervised Learning", "Self-Supervised Learning"],
    ["contrastive-learning.html", "Contrastive Learning", "Contrastive Learning and the InfoNCE Loss", "Self-Supervised Learning"],
    ["simclr.html", "SimCLR", "SimCLR", "Self-Supervised Learning"],
    ["moco.html", "MoCo", "MoCo: Momentum Contrast", "Self-Supervised Learning"],
    ["clip.html", "CLIP", "Image-Text Contrastive Learning (CLIP)", "Self-Supervised Learning"],
    ["non-contrastive-ssl.html", "BYOL", "BYOL: Bootstrap Your Own Latent", "Self-Supervised Learning"],
    ["simsiam.html", "SimSiam", "SimSiam: Simple Siamese Representation Learning", "Self-Supervised Learning"],
    ["dino.html", "DINO", "DINO: Self-Distillation with No Labels", "Self-Supervised Learning"],
    ["masked-image-modeling.html", "Masked Image Modeling", "Masked Image Modeling", "Self-Supervised Learning"],
    ["ssl-failure-modes.html", "Failure Modes", "Self-Supervised Learning Failure Modes and Checks", "Self-Supervised Learning"],
    ["transformers.html", "Attention", "Attention", "Transformers"],
    ["transformer-position-masking.html", "Positional Encoding", "Positional Encoding: Sinusoidal, Learned and ALiBi", "Transformers"],
    ["rope.html", "RoPE", "Rotary Position Embedding (RoPE)", "Transformers"],
    ["attention-masks.html", "Attention Masks", "Attention Masks: Padding, Causal and Loss Masking", "Transformers"],
    ["transformer-block.html", "Transformer Block", "The Transformer Block", "Transformers"],
    ["transformer-architectures.html", "Transformers", "Encoder-Only, Encoder-Decoder and Decoder-Only Transformers", "Transformers"],
    ["cross-attention.html", "Cross-Attention", "Cross-Attention", "Transformers"],
    ["transformer-cost.html", "Cost and Efficiency", "Transformer Cost and Efficiency", "Transformers"],
    ["flash-attention.html", "FlashAttention", "FlashAttention", "Transformers"],
    ["kv-cache.html", "KV Cache", "The KV Cache", "Transformers"],
    ["grouped-query-attention.html", "MQA and GQA", "Multi-Query and Grouped-Query Attention", "Transformers"],
    ["multi-head-latent-attention.html", "Latent Attention", "Multi-Head Latent Attention", "Transformers"],
    ["sliding-window-attention.html", "Sliding Window", "Sliding-Window Attention", "Transformers"],
    ["hybrid-attention-rhythms.html", "Hybrid Rhythms", "Hybrid Attention Rhythms", "Transformers"],
    ["linear-attention.html", "Linear Attention", "Linear Attention", "Transformers"],
    ["gated-delta-rule.html", "Gated Delta Rule", "The Gated Delta Rule", "Transformers"],
    ["chunkwise-parallel-training.html", "Chunkwise Training", "Chunkwise Parallel Training", "Transformers"],
    ["gated-linear-attention.html", "Gated Linear", "Per-Channel Gated Linear Attention", "Transformers"],
    ["short-convolution-gated-norm.html", "Short Convolution", "Short Convolution and Gated Norm", "Transformers"],
    ["hybrid-block-assembly.html", "Hybrid Block", "Hybrid Block Assembly", "Transformers"],
    ["state-capacity-interference.html", "State Capacity", "State Capacity and Interference", "Transformers"],
    ["attention-sinks.html", "Attention Sinks", "Attention Sinks and Streaming Generation", "Transformers"],
    ["adapter.html", "Bottleneck Adapters", "Bottleneck Adapters and Compacter", "Transformers"],
    ["lora.html", "LoRA", "LoRA and QLoRA", "Transformers"],
    ["conformer.html", "Conformer Block", "The Conformer Block", "Transformers"],
    ["conformer-pytorch.html", "Conformer Training", "Conformer in PyTorch: Training and Streaming", "Transformers"],
    ["loop-transformers.html", "Looped Transformers", "Looped Transformers", "Transformers"],
    ["tokenizers.html", "Tokenizers", "Tokenizers", "LLMs"],
    ["subword-tokenization.html", "BPE", "Byte Pair Encoding (BPE)", "LLMs"],
    ["wordpiece.html", "WordPiece Tokenizer", "WordPiece Tokenizer", "LLMs"],
    ["unigram-tokenizer.html", "Unigram", "Unigram Tokenizer", "LLMs"],
    ["sentencepiece.html", "SentencePiece Toolkit", "SentencePiece Toolkit", "LLMs"],
    ["decoding.html", "Decoding", "Decoding", "LLMs"],
    ["beam-search.html", "Beam Search", "Beam Search", "LLMs"],
    ["sampling.html", "Sampling the Next Token", "Sampling the Next Token", "LLMs"],
    ["speculative-decoding.html", "Speculative Decoding", "Speculative Decoding", "LLMs"],
    ["mixture-of-experts.html", "Mixture of Experts", "Mixture of Experts (MoE)", "LLMs"],
    ["mixture-of-experts-designs.html", "Mixture of Experts Designs", "Mixture of Experts Designs", "LLMs"],
    ["moe-bias-balancing.html", "Balancing", "Auxiliary-Loss-Free Load Balancing", "LLMs"],
    ["moe-expert-parallelism.html", "Parallelism", "Expert Parallelism", "LLMs"],
    ["moe-fine-tuning.html", "Fine-Tuning", "Fine-Tuning a Mixture of Experts", "LLMs"],
    ["muse-glimmer-1-0.html", "Glimmer 1.0", "Muse Glimmer 1.0: A Dense Local Agent Built Around Memory", "LLMs"],
    ["muse-glimmer-1-5.html", "Glimmer 1.5", "Muse Glimmer 1.5: Same Skeleton, Million-Token Memory", "LLMs"],
    ["muse-spark-open.html", "Spark Open", "Muse Spark Open: Latent Experts at Server Scale", "LLMs"],
    ["gemma-4.html", "Gemma 4", "Gemma 4", "LLMs"],
    ["timesfm.html", "TimesFM", "TimesFM: A Decoder That Forecasts Numbers in Patches", "LLMs"],
    ["probes.html", "Probes", "Activation Probes", "LLMs"],
    ["blip.html", "BLIP", "BLIP: One Model, Three Objectives, CapFilt", "LLMs"],
    ["qformer.html", "Q-Former", "BLIP-2 and the Q-Former", "LLMs"],
    ["deepseek-r1.html", "DeepSeek-R1", "DeepSeek-R1: Reasoning from Checkable Rewards", "LLMs"],
    ["generative-models.html", "Generative Models", "Generative Models: What They Learn and How They Differ", "Generative Models"],
    ["gans.html", "GANs", "Generative Adversarial Networks (GANs)", "Generative Models"],
    ["gan-training.html", "Training GANs", "Training GANs: Mode Collapse, WGAN and the Move to Diffusion", "Generative Models"],
    ["diffusion.html", "Diffusion Models", "Diffusion Models: Adding Noise on a Schedule", "Generative Models"],
    ["diffusion-training.html", "Diffusion Training", "Training a Diffusion Model: Predicting the Noise", "Generative Models"],
    ["diffusion-sampling.html", "Faster Sampling", "Faster Diffusion Sampling: DDIM and Flow Matching", "Generative Models"],
    ["diffusion-guidance.html", "Guided Diffusion", "Guided and Latent Diffusion: Classifier-Free Guidance, Stable Diffusion and DiT", "Generative Models"],
    ["rl.html", "RL Basics", "RL Basics", "Reinforcement Learning"],
    ["rl-methods.html", "RL Method Families", "RL Method Families", "Reinforcement Learning"],
    ["q-learning.html", "Q-Learning", "Q-Learning", "Reinforcement Learning"],
    ["sarsa.html", "SARSA", "SARSA", "Reinforcement Learning"],
    ["dqn.html", "DQN", "Deep Q-Networks (DQN)", "Reinforcement Learning"],
    ["double-dqn.html", "Double DQN", "Double DQN", "Reinforcement Learning"],
    ["dueling-dqn.html", "Dueling DQN", "Dueling DQN", "Reinforcement Learning"],
    ["rl-policy-gradients.html", "Policy Gradients", "Policy Gradients: REINFORCE, Actor-Critic and PPO", "Reinforcement Learning"],
    ["reinforce.html", "REINFORCE", "REINFORCE and the Baseline", "Reinforcement Learning"],
    ["actor-critic.html", "Actor-Critic", "Actor-Critic: A2C and A3C", "Reinforcement Learning"],
    ["ppo.html", "PPO", "Proximal Policy Optimization (PPO)", "Reinforcement Learning"],
    ["rl-continuous-actions.html", "Continuous-Action RL", "Continuous-Action RL", "Reinforcement Learning"],
    ["ddpg.html", "DDPG", "Deep Deterministic Policy Gradient (DDPG): Actor and Critic", "Reinforcement Learning"],
    ["ddpg-training.html", "Training DDPG", "Training DDPG: Target Networks, Replay and Noise", "Reinforcement Learning"],
    ["td3.html", "TD3", "Twin Delayed DDPG (TD3)", "Reinforcement Learning"],
    ["sac.html", "SAC", "Soft Actor-Critic (SAC)", "Reinforcement Learning"],
    ["rl-model-based.html", "Model-Based RL", "Model-Based RL: Dyna, AlphaZero and MuZero", "Reinforcement Learning"],
    ["dyna.html", "Dyna-Q", "Dyna-Q: Learning from Imagined Steps", "Reinforcement Learning"],
    ["alphazero.html", "AlphaZero", "AlphaZero: Search and Self-Play", "Reinforcement Learning"],
    ["muzero.html", "MuZero", "MuZero: Planning with a Learned Model", "Reinforcement Learning"],
    ["dreamer.html", "Dreamer", "World Models and Dreamer", "Reinforcement Learning"],
    ["multi-agent-rl.html", "Multi-Agent RL", "Multi-Agent RL: Self-Play DDPG and MADDPG", "Reinforcement Learning"],
    ["rl-alignment.html", "Aligning LLMs", "Aligning Language Models with RL", "Reinforcement Learning"],
    ["reward-models.html", "Reward Models", "Reward Models from Human Preferences", "Reinforcement Learning"],
    ["rlhf.html", "RLHF", "RLHF with PPO (InstructGPT)", "Reinforcement Learning"],
    ["constitutional-ai.html", "Constitutional AI", "Constitutional AI: Critique, Revise and AI Feedback", "Reinforcement Learning"],
    ["rlaif.html", "RLAIF", "RLAIF: AI Feedback in Place of Human Labels", "Reinforcement Learning"],
    ["dpo.html", "DPO", "Direct Preference Optimization (DPO)", "Reinforcement Learning"],
    ["grpo.html", "GRPO", "Group Relative Policy Optimization (GRPO)", "Reinforcement Learning"],
    ["agents-intro.html", "AI Agents", "Introduction to AI Agents", "AI Agents"],
    ["chain-of-thought.html", "Chain of Thought", "Chain of Thought: Thinking Before Answering", "AI Agents"],
    ["react.html", "ReAct", "ReAct: Thinking and Acting in One Loop", "AI Agents"],
    ["toolformer.html", "Toolformer", "Toolformer: A Model That Teaches Itself to Use Tools", "AI Agents"],
    ["mrkl.html", "MRKL", "MRKL: Routing Requests to the Right Expert", "AI Agents"],
    ["reasoning-models.html", "Reasoning Models", "Reasoning Models: Long Thinking Inside an Agent", "AI Agents"],
    ["retool.html", "ReTool", "ReTool: Teaching Code Tools with a Cold Start", "AI Agents"],
    ["torl.html", "ToRL", "ToRL: Discovering Tool Use by Reward Alone", "AI Agents"],
    ["search-rl.html", "Search RL", "Search as a Tool Learned by Reward", "AI Agents"],
    ["tool-r1.html", "Tool Calls", "Tool Calls Written as Code", "AI Agents"],
    ["fewer-calls.html", "Fewer Calls", "Paying for Fewer Tool Calls", "AI Agents"],
    ["judging-tools.html", "Judging Calls", "Judging Tool Calls", "AI Agents"],
    ["mcp.html", "MCP", "MCP", "AI Agents"],
    ["building-agents.html", "Building Agents", "Building Agents That Work", "AI Agents"],
    ["quantization.html", "Quantization", "Quantization Basics", "Model Efficiency"],
    ["quantization-ptq-qat.html", "PTQ", "Post-Training Quantization: Dynamic and Static", "Model Efficiency"],
    ["qat.html", "QAT", "Quantization-Aware Training", "Model Efficiency"],
    ["normalization-quantization.html", "Normalization and Quantization", "Normalization and Quantization", "Model Efficiency"],
    ["quantization-debugging.html", "Debugging", "Debugging a Quantized Model", "Model Efficiency"],
    ["nas.html", "NAS", "Neural Architecture Search Basics", "Model Efficiency"],
    ["nas-one-shot.html", "One-Shot NAS", "One-Shot NAS: Weight-Sharing Supernets", "Model Efficiency"],
    ["darts.html", "DARTS", "DARTS: Differentiable Architecture Search", "Model Efficiency"],
    ["kd.html", "Distillation", "Knowledge Distillation", "Model Efficiency"],
    ["prune.html", "Pruning", "Pruning", "Model Efficiency"],
    ["multitask-intro.html", "Multitask Learning", "Introduction to Multitask Learning", "Multitask Learning"],
    ["multitask-field-guide.html", "Field Guide", "The Multitask Field Guide", "Multitask Learning"],
    ["mgda.html", "MGDA", "MGDA (Multiple Gradient Descent Algorithm)", "Multitask Learning"],
    ["gradnorm.html", "GradNorm", "GradNorm (Gradient Normalization)", "Multitask Learning"],
    ["uncertainty-weighting.html", "Uncertainty Weighting", "Uncertainty Weighting", "Multitask Learning"],
    ["pcgrad.html", "PCGrad", "PCGrad (Projecting Conflicting Gradients)", "Multitask Learning"],
    ["gradvac.html", "GradVac", "GradVac (Gradient Vaccine)", "Multitask Learning"],
    ["cagrad.html", "CAGrad", "CAGrad (Conflict-Averse Gradient Descent)", "Multitask Learning"],
    ["multitask-training-loop.html", "Training Loop", "Gradient Balancing Inside the Training Loop", "Multitask Learning"],
    ["audio-signals.html", "Audio Basics", "Audio & Signals Basics", "Audio & Signals"],
    ["adc.html", "ADC", "ADC Fundamentals", "Audio & Signals"],
    ["aliasing.html", "Aliasing", "Aliasing and Anti-Aliasing Filters", "Audio & Signals"],
    ["lti-convolution.html", "LTI and Convolution", "LTI Systems and Convolution", "Audio & Signals"],
    ["fourier.html", "Fourier and FFT", "Fourier Transform and the FFT", "Audio & Signals"],
    ["filters.html", "FIR and IIR", "How FIR and IIR Filters Shape Magnitude and Phase", "Audio & Signals"],
    ["stft.html", "STFT", "The STFT and Spectrograms", "Audio & Signals"],
    ["psd.html", "PSD", "Power Spectral Density", "Audio & Signals"],
    ["spectral-subtraction.html", "Spectral Subtraction", "Spectral Subtraction for Denoising", "Audio & Signals"],
    ["wiener-filter.html", "Wiener Filter", "The Wiener Filter", "Audio & Signals"],
    ["reverberation.html", "Reverberation", "Reverberation and Dereverberation", "Audio & Signals"],
    ["adaptive-filters.html", "Adaptive Filters", "Adaptive Filters and LMS", "Audio & Signals"],
    ["audio-features.html", "Audio Features", "MFCC and Other Audio Features", "Audio & Signals"]
  ];
  /* ORDER-END */

  /* TITLES-BEGIN */
  var TITLES = {
    "linear-algebra.html": "Vectors and Matrices",
    "probability.html": "Probability",
    "distributions.html": "Bernoulli Uniform",
    "gaussian.html": "Gaussian",
    "eigen-svd.html": "Eigenvectors",
    "svd.html": "SVD",
    "likelihood-em.html": "Maximum Likelihood",
    "regression.html": "Regression",
    "logistic.html": "Logistic Regression",
    "mlp.html": "MLPs",
    "trees.html": "Decision Trees",
    "random-forests.html": "Random Forests",
    "gradient-boosting.html": "Gradient Boosting",
    "xgboost.html": "XGBoost and LightGBM",
    "svm.html": "SVMs",
    "knn.html": "k-NN",
    "naive-bayes.html": "Naive Bayes",
    "kmeans.html": "k-Means",
    "gmm.html": "GMMs",
    "hmm.html": "HMMs",
    "pca.html": "PCA",
    "ica.html": "ICA",
    "nmf.html": "NMF",
    "tsne.html": "t-SNE",
    "reco.html": "Recommender Systems",
    "cnn.html": "CNN Basics",
    "cnn-receptive-fields.html": "Receptive Fields",
    "cnn-architectures.html": "CNN Architectures Overview",
    "alexnet.html": "AlexNet",
    "vgg.html": "VGG",
    "inception.html": "Inception",
    "resnet.html": "ResNet",
    "efficient-cnns.html": "MobileNet and MobileNetV2",
    "rnn.html": "RNN Basics",
    "gru-lstm.html": "Gated RNNs",
    "crossentropy-loss.html": "Cross-Entropy",
    "kl-divergence.html": "KL Divergence",
    "gradient-descent.html": "Gradient Descent",
    "backpropagation.html": "Backpropagation",
    "ctc-loss.html": "CTC Loss",
    "errors.html": "Model Errors",
    "regularization.html": "Regularization",
    "dropout.html": "Dropout",
    "l1-l2-regularization.html": "L1 and L2",
    "data-augmentation.html": "Data Augmentation",
    "mixup.html": "Mixup",
    "class-imbalance.html": "Class Imbalance",
    "optimizers.html": "Momentum",
    "adaptive-optimizers.html": "Adaptive Optimizers",
    "adagrad.html": "AdaGrad",
    "rmsprop.html": "RMSProp",
    "adam.html": "Adam",
    "optimizers-in-practice.html": "Optimizers in Practice",
    "adamw.html": "AdamW",
    "sam.html": "SAM",
    "lr-schedules.html": "Step Size Schedules",
    "gradient-clipping.html": "Gradient Clipping",
    "normalization.html": "Layers Compared",
    "batch-normalization.html": "Batch Normalization",
    "layer-normalization.html": "Layer Normalization",
    "group-normalization.html": "Group Normalization",
    "scaling-laws.html": "Scaling Laws",
    "ssl.html": "Self-Supervised",
    "contrastive-learning.html": "Contrastive Learning",
    "clip.html": "CLIP",
    "non-contrastive-ssl.html": "BYOL",
    "masked-image-modeling.html": "Masked Image Modeling",
    "ssl-failure-modes.html": "Failure Modes",
    "rl.html": "RL Basics",
    "rl-methods.html": "RL Method Families",
    "q-learning.html": "Q-Learning",
    "rl-policy-gradients.html": "Policy Gradients",
    "reinforce.html": "REINFORCE",
    "actor-critic.html": "Actor-Critic",
    "rl-continuous-actions.html": "Continuous-Action RL",
    "rl-model-based.html": "Model-Based RL",
    "dqn.html": "DQN",
    "ddpg.html": "DDPG",
    "ddpg-training.html": "Training DDPG",
    "multi-agent-rl.html": "Multi-Agent RL",
    "rl-alignment.html": "Aligning LLMs",
    "transformers.html": "Attention",
    "transformer-position-masking.html": "Positional Encoding",
    "transformer-block.html": "Transformer Block",
    "transformer-architectures.html": "Transformers",
    "cross-attention.html": "Cross-Attention",
    "transformer-cost.html": "Cost and Efficiency",
    "flash-attention.html": "FlashAttention",
    "kv-cache.html": "KV Cache",
    "grouped-query-attention.html": "MQA and GQA",
    "multi-head-latent-attention.html": "Latent Attention",
    "sliding-window-attention.html": "Sliding Window",
    "hybrid-attention-rhythms.html": "Hybrid Rhythms",
    "linear-attention.html": "Linear Attention",
    "gated-delta-rule.html": "Gated Delta Rule",
    "chunkwise-parallel-training.html": "Chunkwise Training",
    "gated-linear-attention.html": "Gated Linear",
    "short-convolution-gated-norm.html": "Short Convolution",
    "hybrid-block-assembly.html": "Hybrid Block",
    "state-capacity-interference.html": "State Capacity",
    "attention-sinks.html": "Attention Sinks",
    "adapter.html": "Bottleneck Adapters",
    "conformer.html": "Conformer Block",
    "conformer-pytorch.html": "Conformer Training",
    "loop-transformers.html": "Looped Transformers",
    "tokenizers.html": "Tokenizers",
    "subword-tokenization.html": "BPE",
    "wordpiece.html": "WordPiece Tokenizer",
    "unigram-tokenizer.html": "Unigram",
    "sentencepiece.html": "SentencePiece Toolkit",
    "decoding.html": "Decoding",
    "beam-search.html": "Beam Search",
    "sampling.html": "Sampling the Next Token",
    "speculative-decoding.html": "Speculative Decoding",
    "mixture-of-experts.html": "Mixture of Experts",
    "mixture-of-experts-designs.html": "Mixture of Experts Designs",
    "moe-bias-balancing.html": "Balancing",
    "moe-expert-parallelism.html": "Parallelism",
    "moe-fine-tuning.html": "Fine-Tuning",
    "muse-glimmer-1-0.html": "Glimmer 1.0",
    "muse-glimmer-1-5.html": "Glimmer 1.5",
    "muse-spark-open.html": "Spark Open",
    "gemma-4.html": "Gemma 4",
    "timesfm.html": "TimesFM",
    "probes.html": "Probes",
    "blip.html": "BLIP",
    "qformer.html": "Q-Former",
    "generative-models.html": "Generative Models",
    "gans.html": "GANs",
    "gan-training.html": "Training GANs",
    "diffusion.html": "Diffusion Models",
    "diffusion-training.html": "Diffusion Training",
    "diffusion-sampling.html": "Faster Sampling",
    "diffusion-guidance.html": "Guided Diffusion",
    "quantization.html": "Quantization",
    "quantization-ptq-qat.html": "PTQ",
    "qat.html": "QAT",
    "normalization-quantization.html": "Normalization and Quantization",
    "quantization-debugging.html": "Debugging",
    "nas.html": "NAS",
    "nas-one-shot.html": "One-Shot NAS",
    "kd.html": "Distillation",
    "prune.html": "Pruning",
    "audio-signals.html": "Audio Basics",
    "adc.html": "ADC",
    "aliasing.html": "Aliasing",
    "lti-convolution.html": "LTI and Convolution",
    "fourier.html": "Fourier and FFT",
    "filters.html": "FIR and IIR",
    "stft.html": "STFT",
    "psd.html": "PSD",
    "spectral-subtraction.html": "Spectral Subtraction",
    "wiener-filter.html": "Wiener Filter",
    "reverberation.html": "Reverberation",
    "adaptive-filters.html": "Adaptive Filters",
    "audio-features.html": "Audio Features",
    "multitask-intro.html": "Multitask Learning",
    "multitask-field-guide.html": "Field Guide",
    "mgda.html": "MGDA",
    "gradnorm.html": "GradNorm",
    "uncertainty-weighting.html": "Uncertainty Weighting",
    "pcgrad.html": "PCGrad",
    "gradvac.html": "GradVac",
    "cagrad.html": "CAGrad",
    "multitask-training-loop.html": "Training Loop",
    "ppo.html": "PPO",
    "td3.html": "TD3",
    "sac.html": "SAC",
    "dyna.html": "Dyna-Q",
    "alphazero.html": "AlphaZero",
    "muzero.html": "MuZero",
    "dreamer.html": "Dreamer",
    "gru.html": "GRU",
    "lstm.html": "LSTM",
    "simsiam.html": "SimSiam",
    "dino.html": "DINO",
    "simclr.html": "SimCLR",
    "moco.html": "MoCo",
    "squeeze-excitation.html": "Squeeze-and-Excitation",
    "efficientnet.html": "EfficientNet",
    "rope.html": "RoPE",
    "attention-masks.html": "Attention Masks",
    "lora.html": "LoRA",
    "reward-models.html": "Reward Models",
    "rlhf.html": "RLHF",
    "constitutional-ai.html": "Constitutional AI",
    "rlaif.html": "RLAIF",
    "dpo.html": "DPO",
    "grpo.html": "GRPO",
    "darts.html": "DARTS",
    "deepseek-r1.html": "DeepSeek-R1",
    "em-algorithm.html": "EM Algorithm",
    "sarsa.html": "SARSA",
    "double-dqn.html": "Double DQN",
    "dueling-dqn.html": "Dueling DQN",
    "agents-intro.html": "AI Agents",
    "chain-of-thought.html": "Chain of Thought",
    "react.html": "ReAct",
    "toolformer.html": "Toolformer",
    "mrkl.html": "MRKL",
    "reasoning-models.html": "Reasoning Models",
    "retool.html": "ReTool",
    "torl.html": "ToRL",
    "search-rl.html": "Search RL",
    "tool-r1.html": "Tool Calls",
    "fewer-calls.html": "Fewer Calls",
    "judging-tools.html": "Judging Calls",
    "mcp.html": "MCP",
    "building-agents.html": "Building Agents"
  };
  /* TITLES-END */

  /* Captured at load, before any await; never read again (C11). */
  var SELF = document.currentScript;
  var BASE = SELF && SELF.src;
  /* PODCAST-HOOK (tutorial-podcasts/player/PLAN.md): load the listen row. */
  try {
    var pcs = document.createElement('script');
    pcs.src = href('podcast-player.js?v=20261231bep');
    pcs.async = true;
    (document.head || document.documentElement).appendChild(pcs);
  } catch (e) { /* nav keeps working */ }

  /* WALKTHROUGH-HOOK: load the read-along walkthrough player beside the
     podcast hook. The version query is the first 8 hex of the commit
     that ships walkthrough-player.js (20261222i), so a new deploy
     busts the cache; the registry is baked into the script. */
  try {
    var wts = document.createElement('script');
    wts.src = href('walkthrough-player.js?v=20261231bew');
    wts.async = true;
    (document.head || document.documentElement).appendChild(wts);
  } catch (e) { /* nav keeps working */ }

  /* UNIVERSAL-DROPDOWNS: Guarantee .eq-drop-head, .fig-drop-head, and .code-drop-head
     buttons work on ALL tutorials (even pages without walkthroughs or local JS),
     record settled data-wt-reader state after toggle, and ship base collapsed CSS. */
  (function () {
    if (window.__wtUniversalDropsBound) return;
    window.__wtUniversalDropsBound = true;
    try {
      var stEl = document.createElement('style');
      stEl.textContent =
        '.eq-drop-body{display:none}.eq-drop.eq-open .eq-drop-body{display:block}' +
        /* Equation above its named dropdown, Ramin 2026-12-27 22:53 probes
           and 22:55 deepseek-r1 screenshots: 875 of 1330 source eq-drops
           ship head, eq-line, body, so the equation read as loose text
           under a closed dropdown instead of the thing the dropdown
           explains. The split-generated drops already ship line, head,
           body. Flex order makes every drop read line, head, body with
           no source edits; DOM order, markers, and toggling are
           untouched. Children are only eq-line, eq-drop-head, and
           eq-drop-body in the source census. */
        '.eq-drop{display:flex!important;flex-direction:column!important}' +
        '.eq-drop>.eq-line{order:1!important;min-width:0!important;max-width:100%!important}' +
        '.eq-drop>.eq-drop-head{order:2!important}' +
        '.eq-drop>.eq-drop-body{order:3!important}' +
        'button.wt-label-pill{flex:1 1 auto!important;width:auto!important;height:auto!important;min-width:0!important;min-height:40px!important;padding:8px 12px!important;border-radius:999px!important;font-size:.85rem!important;line-height:1.25!important;white-space:normal!important}' +
        /* Each equation visible in its own dropdown, one line, never hidden
           by stepped-card rules that left only Line N buttons showing. */
        '.eq-drop[data-eq-split]>.eq-line{display:block!important;opacity:1!important;white-space:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important}' +
        '.eq-why-ln{display:none!important}' +
        '.fig-drop-body,.adc-drop-body,.lti-drop-body{display:none}' +
        '.fig-drop.fig-open .fig-drop-body,.fig-drop.fig-open .adc-drop-body,.fig-drop.fig-open .lti-drop-body,' +
        '.adc-drop.fig-open .adc-drop-body,.lti-drop.fig-open .lti-drop-body{display:block}' +
        '.code-drop-body{display:none}.code-drop.code-open .code-drop-body{display:block}' +
        '.ref-drop{margin:.55rem 0 1.25rem;border:1px solid #e2e8f0;border-radius:12px;padding:.4rem .65rem;background:#f8fafc}' +
        '.ref-drop-head{display:flex;align-items:center;gap:.4rem;width:100%;background:none;border:0;padding:10px 16px;min-height:40px;cursor:pointer;font:inherit;font-size:.92rem;font-weight:600;color:#334155;text-align:left;border-radius:10px}' +
        '.ref-drop-head::before{content:"\\25b8"}' +
        '.ref-drop.ref-open .ref-drop-head::before{content:"\\25be"}' +
        '.ref-drop-body{display:none;margin-top:.45rem;padding:.25rem .45rem .35rem}' +
        '.ref-drop.ref-open .ref-drop-body{display:block}' +
        '.ref-drop-body ol,.ref-drop-body ul{margin:.25rem 0 .25rem 1.2rem}' +
        '.tbl-drop{margin:.45rem 0 1.15rem;border:1px solid #e2e8f0;border-radius:12px;padding:.4rem .65rem;background:#f8fafc}' +
        '.tbl-drop-head{display:flex;align-items:center;gap:.4rem;width:100%;background:none;border:0;padding:10px 16px;min-height:40px;cursor:pointer;font:inherit;font-size:.9rem;font-weight:500;color:#334155;text-align:left;border-radius:10px}' +
        '.tbl-drop-head::before{content:"\\25b8"}' +
        '.tbl-drop.tbl-open .tbl-drop-head::before{content:"\\25be"}' +
        '.tbl-drop-body{display:none;margin-top:.45rem;padding:12px 16px;border-left:3px solid #3B82F6;border-radius:0 12px 12px 0;line-height:1.68;font-size:.92rem}' +
        '.tbl-drop.tbl-open .tbl-drop-body{display:block}' +
        /* Structured & color-coded dropdown bodies (Light + Dark) for equations, figures, code, and references */
        '.eq-drop-body,.fig-drop-body,.adc-drop-body,.lti-drop-body,.code-drop-body,.ref-drop-body{padding:12px 16px!important;margin-top:8px!important;border-radius:0 12px 12px 0!important;line-height:1.68!important;font-size:.92rem!important}' +
        '.fig-drop-body,.adc-drop-body,.lti-drop-body{border-left:3px solid #3B82F6!important;background:#F8FAFC!important;color:#1E293B!important}' +
        '.code-drop-body{border-left:3px solid #0F766E!important;background:#F8FAFC!important;color:#1E293B!important}' +
        '.ref-drop-body{border-left:3px solid #4F46E5!important;background:#F8FAFC!important;color:#1E293B!important}' +
        '.eq-drop-body p,.fig-drop-body p,.code-drop-body p,.ref-drop-body p{margin:0 0 .6rem!important;line-height:1.68!important}' +
        '.eq-drop-body p:last-child,.fig-drop-body p:last-child,.code-drop-body p:last-child,.ref-drop-body p:last-child{margin-bottom:0!important}' +
        '.eq-drop-body .eq-why,.eq-drop-body .eq-why-part{padding:9px 14px!important;margin:7px 0!important;border-radius:0 10px 10px 0!important;border-left:3px solid #64748B!important;background:rgba(148,163,184,.08)!important;line-height:1.68!important}' +
        '.eq-drop-body .eq-why-part[data-part="intuition"]{border-left-color:#3B82F6!important}' +
        '.eq-drop-body .eq-why-part[data-part="mathematics"]{border-left-color:#7C3AED!important}' +
        '.eq-drop-body .eq-why-part[data-part="example"]{border-left-color:#059669!important}' +
        '.eq-drop-body .eq-why-part[data-need-badge="1"]::before{display:block;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px}' +
        '.eq-drop-body .eq-why-part[data-need-badge="1"][data-part="intuition"]::before{content:"Intuition";color:#1D4E89}' +
        '.eq-drop-body .eq-why-part[data-need-badge="1"][data-part="mathematics"]::before{content:"Mathematics";color:#6D28D9}' +
        '.eq-drop-body .eq-why-part[data-need-badge="1"][data-part="example"]::before{content:"Example";color:#047857}' +
        '.fig-drop-body ol,.fig-drop-body ul,.code-drop-body ol,.code-drop-body ul,.ref-drop-body ol,.ref-drop-body ul,.eq-drop-body ol,.eq-drop-body ul{margin:.35rem 0!important;padding-left:1.35rem!important}' +
        '.fig-drop-body li,.code-drop-body li,.ref-drop-body li,.eq-drop-body li{padding-top:6px!important;padding-bottom:6px!important;border-bottom:1px solid rgba(100,116,139,.16)!important;line-height:1.65!important}' +
        '.code-drop-body ol.cs-notes{list-style:none!important;padding-left:0!important}' +
        '.code-drop-body ol.cs-notes li{position:relative!important;padding-left:2.2rem!important}' +
        '.code-drop-body ol.cs-notes li .cs-n{left:0!important;top:.45rem!important}' +
        '.fig-drop-body li:last-child,.code-drop-body li:last-child,.ref-drop-body li:last-child,.eq-drop-body li:last-child{border-bottom:0!important}' +
        '.code-drop-body ol.cs-notes li:nth-child(1)::marker{color:#2563EB;font-weight:700}' +
        '.code-drop-body ol.cs-notes li:nth-child(2)::marker{color:#D97706;font-weight:700}' +
        '.code-drop-body ol.cs-notes li:nth-child(3)::marker{color:#059669;font-weight:700}' +
        '.code-drop-body ol.cs-notes li:nth-child(4)::marker{color:#7C3AED;font-weight:700}' +
        '.code-drop-body ol.cs-notes li:nth-child(5)::marker{color:#E11D48;font-weight:700}' +
        '.eq-drop-head:hover,.fig-drop-head:hover,.code-drop-head:hover,.ref-drop-head:hover,.tbl-drop-head:hover{border-color:#60A5FA!important}' +
        'body .crumb a:hover,body .panel-social a,body .panel-social a:hover{color:#0056b3;border-color:#0056b3}' +
        'body .tab-strip .secnum{opacity:1}' +
        'var,.mvar{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-weight:400;font-size:1em;color:#1d4e89;background:#edf3fa;padding:0 .18em;border-radius:3px}' +
        'var.term{font-family:inherit;font-style:normal;font-weight:400;color:#1d4e89;background:#edf3fa;padding:0 .18em;border-radius:3px;white-space:normal}' +
        '.term-auto{font-weight:400;background:transparent}' +
        '.term-model{color:#1D4E89}.term-training{color:#92400E}.term-data{color:#0F766E}.term-math{color:#6D28D9}.term-measure{color:#BE123C}' +
        /* Important words colored not bold across ALL 208 tutorials (body-scoped,
           not <main>/<article> which 0 tutorials use; headings/buttons/nav untouched). */
        'p strong,li strong,td strong,dd strong,.lm-box strong,p b,li b,td b{font-weight:400!important;color:#1D4E89!important}' +
        'html[data-theme="dark"] p strong,html[data-theme="dark"] li strong,html[data-theme="dark"] td strong,html[data-theme="dark"] dd strong,html[data-theme="dark"] .lm-box strong,html[data-theme="dark"] p b,html[data-theme="dark"] li b,html[data-theme="dark"] td b{font-weight:400!important;color:#8FB8FF!important}' +
        'h1 strong,h2 strong,h3 strong,h4 strong,.topnav strong,button strong,.reflist strong,.brefs strong{color:inherit!important}' +
        'pre var,code var,.eq-line var{font:inherit;color:inherit;background:none;padding:0}' +
        'figure svg text,figure svg tspan{font-weight:400 !important}' +
        '.stat-svg .nhead,.stat-svg .ntitle,.stat-svg .nsub,.stat-svg .elabel,.stat-svg .bignum,.stat-svg .callnum,.loop-svg .ntitle,.loop-svg .nsub,.loop-svg .elabel{font-weight:400 !important;font-size:13px !important}' +
        'a.skip-link{position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden}' +
        'a.skip-link:focus{position:fixed;left:8px;top:8px;width:auto;height:auto;overflow:visible;z-index:10001;background:#0056b3;color:#fff;padding:.5rem .85rem;border-radius:6px;text-decoration:none;font-weight:600;outline:2px solid #fff;outline-offset:2px}';
      (document.head || document.documentElement).appendChild(stEl);
    } catch (e) {}
    try { document.querySelectorAll('button.seg-btn,button.step-btn,.demo button[data-s],.demo button[data-step]').forEach(function(b){ if ((b.textContent||'').trim().length>3) b.classList.add('wt-label-pill'); }); } catch(e) {}
    var capState = null;
    function findDropInfo(target) {
      if (!target || !target.closest) return null;
      var eqHead = target.closest('.eq-drop-head');
      if (eqHead) {
        var eqDrop = eqHead.closest('.eq-drop');
        if (eqDrop) return { head: eqHead, drop: eqDrop, cls: 'eq-open' };
      }
      var figHead = target.closest('.fig-drop-head, .adc-drop-head, .lti-drop-head');
      if (figHead) {
        var figDrop = figHead.closest('.fig-drop, .adc-drop, .lti-drop');
        if (figDrop) return { head: figHead, drop: figDrop, cls: 'fig-open' };
      }
      var codeHead = target.closest('.code-drop-head');
      if (codeHead) {
        var codeDrop = codeHead.closest('.code-drop');
        if (codeDrop) return { head: codeHead, drop: codeDrop, cls: 'code-open' };
      }
      var refHead = target.closest('.ref-drop-head');
      if (refHead) {
        var refDrop = refHead.closest('.ref-drop');
        if (refDrop) return { head: refHead, drop: refDrop, cls: 'ref-open' };
      }
      var tblHead = target.closest('.tbl-drop-head');
      if (tblHead) {
        var tblDrop = tblHead.closest('.tbl-drop');
        if (tblDrop) return { head: tblHead, drop: tblDrop, cls: 'tbl-open' };
      }
      return null;
    }
    document.addEventListener('click', function (e) {
      var info = findDropInfo(e.target);
      if (!info) { capState = null; return; }
      var isOpen = info.drop.classList.contains(info.cls) ||
        (info.cls === 'fig-open' && (info.drop.classList.contains('eq-open') || info.drop.classList.contains('adc-open') || info.drop.classList.contains('lti-open')));
      capState = { drop: info.drop, head: info.head, cls: info.cls, wasOpen: isOpen };
    }, true);
    document.addEventListener('click', function () {
      if (!capState) return;
      var st = capState;
      capState = null;
      /* Wait one tick so any page-local click listener on document finishes first,
         then normalize to one canonical open class and record settled reader state. */
      setTimeout(function () {
        var nextOpen = !st.wasOpen;
        if (st.cls === 'fig-open') {
          st.drop.classList.remove('eq-open', 'adc-open', 'lti-open');
        }
        st.drop.classList.toggle(st.cls, nextOpen);
        st.head.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        st.drop.setAttribute('data-wt-reader', nextOpen ? 'open' : 'closed');
      }, 0);
    }, false);

    /* REF-DROP-1: Collapse References sections into a .ref-drop dropdown on ALL pages,
       and auto-open if a reader clicks an in-text citation (#ref-...) or #references link. */
    function openRefDrop(drop) {
      if (!drop) return;
      drop.classList.add('ref-open');
      var h = drop.querySelector('.ref-drop-head');
      if (h) h.setAttribute('aria-expanded', 'true');
      drop.setAttribute('data-wt-reader', 'open');
    }
    function openRefForHash(hash) {
      if (!hash || hash.length < 2) return;
      var id = hash.slice(1);
      try { id = decodeURIComponent(id); } catch (e) {}
      var target = document.getElementById(id);
      if (target) {
        var parentDrop = target.closest ? target.closest('.ref-drop') : null;
        if (parentDrop) { openRefDrop(parentDrop); return; }
        if (/^references$/i.test(id)) {
          var next = target.nextElementSibling;
          if (next && next.classList && next.classList.contains('ref-drop')) openRefDrop(next);
          else {
            var inner = target.querySelector ? target.querySelector('.ref-drop') : null;
            if (inner) openRefDrop(inner);
          }
        }
      }
    }
    function enhanceRefDrops() {
      var headings = document.querySelectorAll('h2, h3');
      for (var i = 0; i < headings.length; i++) {
        var h = headings[i];
        if (h.closest && h.closest('.ref-drop')) continue;
        var clean = (h.textContent || '').replace(/^\s*\d+(?:\.\d+)*\s*/, '').trim();
        var isRefHeading = /^references$/i.test(h.id || '') || /^(references|further reading)$/i.test(clean);
        if (!isRefHeading) continue;
        var parent = h.parentNode;
        if (!parent) continue;
        var sib = h.nextElementSibling;
        if (sib && sib.classList && sib.classList.contains('ref-drop')) continue;
        var nodes = [];
        while (sib) {
          var tag = (sib.tagName || '').toUpperCase();
          if (tag === 'H1' || tag === 'H2' || tag === 'H3' || tag === 'HR' || tag === 'NAV' || tag === 'FOOTER' || tag === 'SCRIPT' || tag === 'STYLE') break;
          if (sib.classList && (sib.classList.contains('ref-drop') || sib.classList.contains('tut-seq'))) break;
          nodes.push(sib);
          sib = sib.nextElementSibling;
        }
        if (!nodes.length) continue;
        var hasList = false;
        var liCount = 0;
        for (var n = 0; n < nodes.length; n++) {
          var nt = (nodes[n].tagName || '').toUpperCase();
          if (nt === 'OL' || nt === 'UL' || (nodes[n].querySelector && nodes[n].querySelector('ol, ul'))) hasList = true;
          if (nodes[n].querySelectorAll) liCount += nodes[n].querySelectorAll('li').length;
        }
        if (!hasList && liCount === 0) continue;
        var drop = document.createElement('div');
        drop.className = 'ref-drop wt-ui';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ref-drop-head';
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Toggle references');
        btn.textContent = liCount > 0 ? ('Show ' + liCount + (liCount === 1 ? ' reference' : ' references')) : 'Show references';
        var body = document.createElement('div');
        body.className = 'ref-drop-body';
        parent.insertBefore(drop, nodes[0]);
        for (var k = 0; k < nodes.length; k++) body.appendChild(nodes[k]);
        drop.appendChild(btn);
        drop.appendChild(body);
      }
      if (window.location && window.location.hash) openRefForHash(window.location.hash);
    }
    function enhanceDropStructure() {
      var eqParts = document.querySelectorAll('.eq-why-part[data-part]');
      for (var ep = 0; ep < eqParts.length; ep++) {
        var el = eqParts[ep];
        var txt = (el.textContent || '').trim();
        if (!/^(intuition|mathematics|math|example)\b/i.test(txt)) {
          el.setAttribute('data-need-badge', '1');
        }
      }
    }
    function enhanceTblDrops() {
      var tables = document.querySelectorAll('table');
      for (var ti = 0; ti < tables.length; ti++) {
        var tbl = tables[ti];
        if (tbl.closest('.tbl-drop, .fig-drop, .eq-drop, .code-drop, .ref-drop')) continue;
        var wrap = tbl.parentElement && tbl.parentElement.classList && /table-wrap|datatable-wrap|tbl-wrap/i.test(tbl.parentElement.className) ? tbl.parentElement : tbl;
        var nxt = wrap.nextElementSibling;
        if (!nxt || (nxt.classList && nxt.classList.contains('tbl-drop'))) continue;
        if (nxt.tagName === 'P' && (nxt.classList.contains('table-note') || nxt.classList.contains('tbl-note') || /^\s*Table\s+\d+[\.:]/i.test(nxt.textContent || ''))) {
          var drop = document.createElement('div');
          drop.className = 'tbl-drop wt-ui';
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tbl-drop-head';
          btn.setAttribute('aria-expanded', 'false');
          btn.setAttribute('aria-label', 'Toggle table notes');
          btn.textContent = 'Table notes';
          var body = document.createElement('div');
          body.className = 'tbl-drop-body';
          wrap.parentNode.insertBefore(drop, nxt);
          body.appendChild(nxt);
          drop.appendChild(btn);
          drop.appendChild(body);
        }
      }
    }

    /* FIG-CAP-DROP-1: No caption text under a figure. Move every figcaption
       and every Figure N caption into the figure dropdown, minimized at
       rest, creating the dropdown when the figure has none. Step captions
       inside .wk-panel stay visible above the figure, they caption the
       step, not the figure. Caption text is moved, never rewritten, so
       narration scripts need no splice for the move alone. */
    function figCaptionHead(capText) {
      var t = (capText || '').replace(/\s+/g, ' ').trim();
      t = t.replace(/^Figure\s+\d+[.:]?\s*/i, '');
      var clause = t.split(/[.;]/)[0].trim();
      if (clause.length > 64) clause = clause.slice(0, 64).replace(/\s+\S*$/, '').trim();
      return clause || 'How this works';
    }
    function enhanceFigCaptions() {
      var caps = document.querySelectorAll('figure figcaption, .figure figcaption, figcaption, .paper-caption, .fig-cap, p.caption, div.caption');
      for (var i = 0; i < caps.length; i++) {
        try {
          var cap = caps[i];
          if (!cap.parentNode) continue;
          if (cap.closest('.fig-drop-body, .wk-panel, .eq-drop-body, .code-drop-body, .ref-drop-body, .tbl-drop-body')) continue;
          var isFigcaption = (cap.tagName || '').toUpperCase() === 'FIGCAPTION';
          var isPaperOrFig = cap.classList && (cap.classList.contains('paper-caption') || cap.classList.contains('fig-cap'));
          var capText = (cap.textContent || '').replace(/\s+/g, ' ').trim();
          if (!capText) { cap.parentNode.removeChild(cap); continue; }
          var prevEl = cap.previousElementSibling;
          var isTblCap = (prevEl && prevEl.tagName === 'TABLE') || /^Table\s+\d+/i.test(capText) || /^(?:Rates,\s*state|Values\s+rounded)/i.test(capText);
          if (isTblCap) continue;
          var inFigCtx = !!cap.closest('figure, .figure, .diagram, .demo, .gv-case');
          if (!isFigcaption && !isPaperOrFig && !/^Figure\s+\d+/i.test(capText) && !inFigCtx) continue;
          var fig = cap.closest('figure, .figure');
          var drop = null;
          if (fig) drop = fig.querySelector(':scope > .fig-drop, :scope .fig-drop');
          if (!drop) {
            var sib = cap.nextElementSibling;
            if (sib && sib.classList && sib.classList.contains('fig-drop')) drop = sib;
          }
          if (!drop && fig && fig.nextElementSibling && fig.nextElementSibling.classList && fig.nextElementSibling.classList.contains('fig-drop')) {
            drop = fig.nextElementSibling;
          }
          if (!drop) {
            drop = document.createElement('div');
            drop.className = 'fig-drop wt-ui';
            if (fig && fig.id) drop.id = fig.id + '-drop';
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'fig-drop-head';
            btn.setAttribute('aria-expanded', 'false');
            btn.textContent = figCaptionHead(capText);
            var newBody = document.createElement('div');
            newBody.className = 'fig-drop-body';
            drop.appendChild(btn);
            drop.appendChild(newBody);
            if (fig) fig.appendChild(drop);
            else cap.parentNode.insertBefore(drop, cap.nextSibling);
          }
          var body = drop.querySelector('.fig-drop-body');
          if (!body) {
            body = document.createElement('div');
            body.className = 'fig-drop-body';
            drop.appendChild(body);
          }
          var bodyText = (body.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
          var plain = capText.replace(/^Figure\s+\d+[.:]?\s*/i, '').trim().toLowerCase();
          var alreadyThere = plain.length > 24 && bodyText.indexOf(plain.slice(0, Math.min(plain.length, 80))) >= 0;
          if (!alreadyThere) {
            var note = document.createElement('p');
            note.className = 'fig-caption-note';
            note.innerHTML = cap.innerHTML;
            body.insertBefore(note, body.firstChild);
          }
          drop.classList.remove('fig-open', 'eq-open', 'adc-open', 'lti-open');
          var head = drop.querySelector('.fig-drop-head');
          if (head) head.setAttribute('aria-expanded', 'false');
          cap.parentNode.removeChild(cap);
        } catch (e) { /* one bad caption never blocks the rest */ }
      }
    }

    /* TOOL-3: Every stepped panel title carries its Step N prefix in plain
       words. Panels that already say Step N are left alone. */
    function enhanceStepTitles() {
      var panels = document.querySelectorAll('.wk-panel');
      var groups = {};
      for (var i = 0; i < panels.length; i++) {
        var parent = panels[i].parentNode;
        var key = parent ? (parent.id || parent.className || 'root') : 'root';
        groups[key] = groups[key] || [];
        groups[key].push(panels[i]);
      }
      Object.keys(groups).forEach(function (key) {
        groups[key].forEach(function (panel, idx) {
          var title = panel.querySelector('.wk-step-title');
          if (!title) return;
          var t = (title.textContent || '').trim();
          if (/^Step\s+\d+\s*:/i.test(t)) return;
          title.textContent = 'Step ' + (idx + 1) + ': ' + t;
        });
      });
    }
    function runDropEnhancers() {
      enhanceStepTitles();
      enhanceFigCaptions();
      enhanceRefDrops();
      enhanceTblDrops();
      enhanceDropStructure();
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runDropEnhancers);
    } else {
      runDropEnhancers();
    }
    window.addEventListener('hashchange', function () { openRefForHash(window.location.hash); });
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
      if (a) openRefForHash(a.getAttribute('href'));
    });
  })();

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

  function fileOf(href) {
    var h = String(href || '').split('#')[0].split('?')[0];
    if (h.length > 1 && h.charAt(h.length - 1) === '/') h = h.slice(0, -1);
    var seg = h.split('/').pop().toLowerCase();
    if (seg && seg.indexOf('.') < 0) seg += '.html';
    return seg;
  }

  function fallbackTitle(full) {
    var t = String(full || '').split(/[:(]/)[0].replace(/\s+/g, ' ').trim();
    if (t.length <= 22) return t;
    var cut = t.slice(0, 23);
    var sp = cut.lastIndexOf(' ');
    return (sp > 0 ? cut.slice(0, sp) : t.slice(0, 22)).trim();
  }

  function shortOf(entry) {
    return TITLES[entry[0]] || entry[1] || fallbackTitle(entry[2]);
  }

  function href(file) {
    try { return new URL(file, BASE).href; } catch (e) { return file; }
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function hidden(text) {
    var s = el('span', null, text);
    s.setAttribute('aria-hidden', 'true');
    return s;
  }

  var SEQ_PREV_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
  var SEQ_NEXT_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
  var SEQ_ALL_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/></svg>';

  function sideLink(kind, entry, here) {
    var prev = kind === 'prev';
    var a = el('a', prev ? 'seq-prev' : 'seq-next');
    a.setAttribute('rel', prev ? 'prev' : 'next');
    a.setAttribute('href', href(entry[0]));
    var tip = entry[2] + (prev ? ', previous tutorial' : ', next tutorial');
    if (here && entry[3] && here[3] && entry[3] !== here[3]) {
      tip += (prev ? ', last in ' : ', first in ') + entry[3];
    }
    a.setAttribute('title', tip);
    a.setAttribute('aria-label', (prev ? 'Previous tutorial: ' : 'Next tutorial: ') + entry[2]);
    var w = el('span', 'seq-w');
    w.setAttribute('aria-hidden', 'true');
    w.innerHTML = prev ? SEQ_PREV_SVG : SEQ_NEXT_SVG;
    if (prev) {
      a.appendChild(w);
      a.appendChild(el('span', 'seq-t', shortOf(entry)));
    } else {
      a.appendChild(el('span', 'seq-t', shortOf(entry)));
      a.appendChild(w);
    }
    return a;
  }

  function disabledSide(kind) {
    var prev = kind === 'prev';
    var d = el('span', (prev ? 'seq-prev' : 'seq-next') + ' seq-disabled');
    d.setAttribute('aria-disabled', 'true');
    d.setAttribute('aria-label', prev ? 'No previous tutorial' : 'No next tutorial');
    var w = el('span', 'seq-w');
    w.setAttribute('aria-hidden', 'true');
    w.innerHTML = prev ? SEQ_PREV_SVG : SEQ_NEXT_SVG;
    d.appendChild(w);
    return d;
  }

  function buildBottomRow(list, page) {
    var nav = el('nav', 'tut-seq tut-seq-bottom');
    nav.setAttribute('aria-label', 'Previous and next tutorial at the bottom');
    var i = -1;
    for (var k = 0; k < list.length; k++) { if (list[k][0] === page) { i = k; break; } }
    if (i < 0) return nav;
    nav.appendChild(i > 0 ? sideLink('prev', list[i - 1], list[i]) : disabledSide('prev'));
    nav.appendChild(i < list.length - 1 ? sideLink('next', list[i + 1], list[i]) : disabledSide('next'));
    return nav;
  }

  function placeBottomRow(row) {
    var ref = document.getElementById('references');
    if (!ref || !ref.parentNode) return false;
    var parent = ref.parentNode;
    var node = ref.nextElementSibling;
    var anchor = null;
    while (node) {
      var tag = String(node.tagName).toLowerCase();
      if (tag === 'footer') { anchor = node; break; }
      node = node.nextElementSibling;
    }
    if (!anchor) {
      var foot = parent.getElementsByTagName('footer');
      if (foot.length) anchor = foot[0];
    }
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(row, anchor);
    else parent.appendChild(row);
    return true;
  }

  function buildRow(list, page) {
    /* Previous and Next sit on top and bottom. All tutorials stays
       at the top only. At phone width the top row is one compact
       line (All tutorials, Previous, Next) with titles hidden
       visually; the bottom row keeps the named titles. */
    var nav = el('nav', 'tut-seq');
    nav.setAttribute('aria-label', 'All tutorials, previous and next tutorial at the top');
    var allA = el('a', 'seq-all');
    allA.setAttribute('href', href('tutorial.html'));
    allA.setAttribute('aria-label', 'All tutorials');
    allA.setAttribute('title', 'All tutorials');
    allA.innerHTML = SEQ_ALL_SVG + '<span>Tutorials</span>';
    nav.appendChild(allA);
    var i = -1;
    for (var k = 0; k < list.length; k++) { if (list[k][0] === page) { i = k; break; } }
    if (i >= 0) {
      nav.appendChild(i > 0 ? sideLink('prev', list[i - 1], list[i]) : disabledSide('prev'));
      nav.appendChild(i < list.length - 1 ? sideLink('next', list[i + 1], list[i]) : disabledSide('next'));
    }
    return nav;
  }

  function parseCatalog(text) {
    var doc = new DOMParser().parseFromString(text, 'text/html');
    var out = [];
    var secs = doc.getElementsByTagName('section');
    for (var s = 0; s < secs.length; s++) {
      var sec = secs[s];
      if ((' ' + (sec.getAttribute('class') || '') + ' ').indexOf(' cat ') < 0) continue;
      var cat = '';
      var all = sec.getElementsByTagName('*');
      for (var c = 0; c < all.length; c++) {
        if ((' ' + (all[c].getAttribute('class') || '') + ' ').indexOf(' cat-name ') >= 0) {
          cat = all[c].textContent.replace(/\s+/g, ' ').trim();
          break;
        }
      }
      var h2s = sec.getElementsByTagName('h2');
      for (var h = 0; h < h2s.length; h++) {
        var as = h2s[h].getElementsByTagName('a');
        if (!as.length || !as[0].getAttribute('href')) continue;
        var f = fileOf(as[0].getAttribute('href'));
        var full = as[0].textContent.replace(/\s+/g, ' ').trim();
        out.push([f, TITLES[f] || fallbackTitle(full), full, cat]);
      }
    }
    return out;
  }

  function sameList(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (a[i][0] !== b[i][0] || a[i][2] !== b[i][2] || a[i][3] !== b[i][3]) return false;
    }
    return true;
  }

  function start() {
    if (!ENABLED || !SELF || !BASE) return;
    var crumb = SELF.previousElementSibling;
    if (!crumb || String(crumb.tagName).toLowerCase() !== 'p' ||
        (' ' + (crumb.getAttribute('class') || '') + ' ').indexOf(' crumb ') < 0) return;
    var page = pageName(location.pathname);
    if (!page) return;
    var row;
    var bottomRow = null;
    try {
      row = buildRow(ORDER, page);
      crumb.parentNode.replaceChild(row, crumb);
      bottomRow = buildBottomRow(ORDER, page);
      var tries = 0;
      var place = function () {
        if (bottomRow && bottomRow.parentNode) return;
        if (!placeBottomRow(bottomRow) && tries++ < 20) setTimeout(place, 250);
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place);
      else place();
      setTimeout(place, 1000);
    } catch (e) { return; }
    var proto = String(location.protocol);
    if ((proto !== 'http:' && proto !== 'https:') || typeof fetch !== 'function' ||
        typeof DOMParser === 'undefined') return;
    fetch(href('tutorial.html')).then(function (r) {
      if (!r.ok) throw new Error('status ' + r.status);
      return r.text();
    }).then(function (text) {
      var list = parseCatalog(text);
      if (list.length < 50 || sameList(list, ORDER)) return;
      ORDER = list;
      var fresh = buildRow(ORDER, page);
      if (row.parentNode) { row.parentNode.replaceChild(fresh, row); row = fresh; }
      var freshBottom = buildBottomRow(ORDER, page);
      if (bottomRow && bottomRow.parentNode) { bottomRow.parentNode.replaceChild(freshBottom, bottomRow); bottomRow = freshBottom; }
    })['catch'](function () { /* keep the embedded list */ });
  }

  start();

  /* Page chrome dropdowns, Ramin 2026-11-27 (website session, separate from
     the prev-next lane above; ORDER and TITLES above are untouched):
     "Before you start" and the sub-section navigation are dropdowns that
     both default to minimized on every page, Ramin 2026-12-23. The user
     clicks to see the items. The series map row is hidden by site.css. The toggle
     buttons are built here. Without JS the pills and tabs stay visible, so
     nothing is lost. The html.js class is added at parse time, before the
     prereq and tab-strip render, so the collapsed pills never flash. */
  document.documentElement.classList.add('js');

  /* Unified Dark-Default Editorial Theme + Matching Per-Category Dynamic Hue across all 209 tutorial pages */
  var CAT_NAME_TO_ID = {
    'AI Agents': 'agents',
    'Audio & Signals': 'audio',
    'Classical Machine Learning': 'classical',
    'Deep Learning Fundamentals': 'deep-learning',
    'Generative Models': 'generative',
    'LLMs': 'llms',
    'Math Foundations': 'foundations',
    'Model Efficiency': 'efficiency',
    'Multitask Learning': 'multitask',
    'Reinforcement Learning': 'rl',
    'Self-Supervised Learning': 'self-supervised',
    'Transformers': 'transformers'
  };
  (function initSiteTheme() {
    try {
      var q = new URLSearchParams(location.search).get('theme');
      var t = (q === 'light' || q === 'dark') ? q : (localStorage.getItem('site-theme') || 'dark');
      document.documentElement.setAttribute('data-theme', t);
      var pg = pageName(location.pathname);
      if (pg) {
        for (var ci = 0; ci < ORDER.length; ci++) {
          if (ORDER[ci][0] === pg) {
            var cid = CAT_NAME_TO_ID[ORDER[ci][3]];
            if (cid) document.documentElement.setAttribute('data-cat', cid);
            break;
          }
        }
      }
    } catch (e) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    if (document.head && !document.querySelector('link[href*="Work+Sans"]')) {
      var fl = document.createElement('link');
      fl.rel = 'stylesheet';
      fl.href = 'https://fonts.googleapis.com/css2?family=Work+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap';
      document.head.appendChild(fl);
    }
  })();

  /* The toggle and contrast rules live in site.css, but most tutorial
     pages do not link site.css, so the buttons built below flipped aria
     state with no visible change and the active chip stayed at 3.98 to 1.
     Inject the same rules here, where the buttons are built, so every page
     that loads this script gets working chrome. Values match site.css,
     with the tab-chip selector site.css was missing. Specificity beats
     each page inline chrome rules at every width. */
  var chromeStyle = document.createElement('style');
  chromeStyle.setAttribute('data-chrome-css', 'tutorial-nav');
  chromeStyle.textContent =
    'html.js nav.prereq:not(.open)>*:not(button.chrome-toggle){display:none!important}' +
    'html.js .tab-strip:not(.chrome-open){display:none!important}' +
    'div.tab-strip.collapsed,nav.tab-strip.collapsed{display:none!important}' +
    'button.chrome-toggle{display:inline-flex;align-items:center;gap:.35em;background:none;border:0;padding:.15rem .2rem;margin:0;font:inherit;font-size:.82rem;font-weight:600;color:#595959;cursor:pointer;text-align:left}' +
    'button.chrome-toggle:hover,button.chrome-toggle:focus-visible{color:#0056b3;outline:2px solid #0056b3;outline-offset:1px}' +
    'button.chrome-toggle .caret{display:inline-block;transition:transform .15s ease}' +
    'button.chrome-toggle[aria-expanded="true"] .caret{transform:rotate(180deg)}' +
    'body .tab-strip a.tab-chip.active,body .tab-strip a.tab-link.active{background:#0056b3;color:#ffffff}' +
    'body .tab-strip a.tab-chip:hover,body .tab-strip a.tab-link:hover{color:#0056b3}' +
    'body .nav-links a.active,body .nav-links a:hover{color:#0056b3}' +
    'body .nav-panel a.panel-link.active,body .nav-panel a.panel-link:hover{color:#0056b3}' +
    '.tut-theme-btn{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;padding:0;border-radius:999px;border:1px solid #cbd5e1;background:#f1f5f9;color:#334155;cursor:pointer;margin-left:6px;flex:0 0 auto}' +
    '.tut-theme-btn svg{width:15px;height:15px;display:block}' +
    /* Unified 12-Category Dynamic Subtle Page Background (matches tutorial.html gallery & card colors) */
    '@keyframes wtCatAuraShift{0%{filter:hue-rotate(-13deg)}50%{filter:hue-rotate(13deg)}100%{filter:hue-rotate(-13deg)}}' +
    'html[data-cat="agents"]{--cat-h:28;--cat-accent:#C2410C;--cat-accent-dark:#FB923C}' +
    'html[data-cat="audio"]{--cat-h:52;--cat-accent:#A16207;--cat-accent-dark:#FACC15}' +
    'html[data-cat="classical"]{--cat-h:172;--cat-accent:#0F766E;--cat-accent-dark:#2DD4BF}' +
    'html[data-cat="deep-learning"]{--cat-h:234;--cat-accent:#4338CA;--cat-accent-dark:#818CF8}' +
    'html[data-cat="generative"]{--cat-h:326;--cat-accent:#BE185D;--cat-accent-dark:#F472B6}' +
    'html[data-cat="llms"]{--cat-h:278;--cat-accent:#7E22CE;--cat-accent-dark:#C084FC}' +
    'html[data-cat="foundations"]{--cat-h:215;--cat-accent:#1D4ED8;--cat-accent-dark:#60A5FA}' +
    'html[data-cat="efficiency"]{--cat-h:190;--cat-accent:#0E7490;--cat-accent-dark:#22D3EE}' +
    'html[data-cat="multitask"]{--cat-h:348;--cat-accent:#BE123C;--cat-accent-dark:#FB7185}' +
    'html[data-cat="rl"]{--cat-h:152;--cat-accent:#047857;--cat-accent-dark:#34D399}' +
    'html[data-cat="self-supervised"]{--cat-h:258;--cat-accent:#6D28D9;--cat-accent-dark:#A78BFA}' +
    'html[data-cat="transformers"]{--cat-h:202;--cat-accent:#0369A1;--cat-accent-dark:#38BDF8}' +
    'html[data-cat] body{position:relative;z-index:0}' +
    'html[data-cat] body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;animation:wtCatAuraShift 20s ease-in-out infinite}' +
    'html[data-theme="dark"][data-cat] body::before{background:radial-gradient(ellipse 85% 48% at 50% 0%,hsla(var(--cat-h),72%,44%,0.15) 0%,hsla(calc(var(--cat-h) + 14),66%,40%,0.06) 44%,transparent 76%),radial-gradient(ellipse 52% 42% at 92% 96%,hsla(calc(var(--cat-h) - 12),68%,42%,0.10) 0%,transparent 70%)}' +
    'html[data-theme="light"][data-cat] body::before{background:radial-gradient(ellipse 85% 48% at 50% 0%,hsla(var(--cat-h),74%,56%,0.09) 0%,hsla(calc(var(--cat-h) + 14),68%,54%,0.04) 44%,transparent 76%),radial-gradient(ellipse 52% 42% at 92% 96%,hsla(calc(var(--cat-h) - 12),70%,56%,0.06) 0%,transparent 70%)}' +
    '@media (prefers-reduced-motion:reduce){html[data-cat] body::before{animation:none!important}}' +
    'html[data-cat] h1{border-bottom-color:hsla(var(--cat-h),55%,52%,0.42)!important}' +
    'body{font-family:"Work Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif!important}' +
    '.topnav{top:12px!important;left:50%!important;transform:translateX(-50%)!important;width:min(1020px,calc(100vw - 24px))!important;border-radius:999px!important;border:1px solid rgba(203,213,225,.75)!important;box-shadow:0 14px 36px -18px rgba(15,23,42,.22)!important}' +
    '.topnav .nav-inner{height:54px!important;padding:0 14px 0 20px!important;max-width:none!important}' +
    /* Global colored-font variables (NO highlight boxes in either light or dark mode) */
    'var,.mvar,var.num,var.term{background:transparent!important;border:0!important;padding:0!important;border-radius:0!important}' +
    /* Generous pill padding on Prev/Next & ALL boxed tutorial buttons/chips so text is always comfortably away from box edges */
    /* Generic page chrome defaults at zero specificity. Pages with
       their own h1, dek, prereq, tab-strip, or secnum rules keep them.
       Pages missing the whole chrome block, Spark and Glimmer 1.5 in
       the 2026-12-28 census, get separated headings, contents chips,
       and section numbers instead of one run together string. */
    ':where(body){overflow-x:clip}' +
    ':where(img,svg){max-width:100%}' +
    ':where(h1){font-size:2rem;line-height:1.2;margin:.4em 0 .5em;overflow-wrap:break-word}' +
    ':where(h2){font-size:1.45rem;line-height:1.3;margin:1.6em 0 .6em;scroll-margin-top:84px;overflow-wrap:break-word}' +
    ':where(h3){font-size:1.15rem;line-height:1.35;margin:1.3em 0 .5em;scroll-margin-top:84px;overflow-wrap:break-word}' +
    ':where(.dek){font-size:1.05rem;line-height:1.6;margin:.4rem 0 1rem}' +
    ':where(.crumb){font-size:.85rem;margin:.4rem 0}' +
    ':where(.prereq){display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;margin:1rem 0}' +
    ':where(.prereq-label){font-size:.88rem}' +
    ':where(.prereq-chip){display:inline-flex;align-items:center;gap:.3em;max-width:100%;box-sizing:border-box;padding:.34rem .62rem;border:1px solid var(--fig-border,#cbd5e1);border-radius:999px;background:#f1f5f9;color:#0f172a;text-decoration:none;font-size:.86rem}' +
    ':where(nav.tut-seq a){background:#f1f5f9;border:1px solid #cbd5e1;color:#0f172a}' +
    ':where(.tab-strip){display:flex;flex-wrap:wrap;gap:.45rem;align-items:center;padding:.45rem 0;margin:.6rem 0 1.2rem}' +
    ':where(.tab-strip>span){flex:0 0 auto}' +
    ':where(.tab-strip a){display:inline-flex;align-items:center;gap:.3em;max-width:100%;box-sizing:border-box;padding:.34rem .62rem;border:1px solid var(--fig-border,#cbd5e1);border-radius:999px;text-decoration:none;font-size:.86rem}' +
    ':where(.secnum){margin-right:.45em;font-variant-numeric:tabular-nums}' +
    ':where(.tab-strip .secnum){margin-right:.3em;opacity:.75}' +
    'nav.tut-seq{display:flex!important;gap:12px!important;flex-wrap:wrap!important;align-items:center!important;margin:12px 0 18px!important;font-size:.85rem!important;min-width:0!important;max-width:100%!important;box-sizing:border-box!important}' +
    'nav.tut-seq a{flex:0 1 auto!important;min-width:0!important;max-width:100%!important}' +
    'nav.tut-seq .seq-w{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:none!important}' +
    'nav.tut-seq svg{display:block;flex:none}' +
    'nav.tut-seq .seq-t{min-width:0!important;overflow-wrap:break-word!important}' +
    '@media (max-width:575px){nav.tut-seq:not(.tut-seq-bottom){flex-wrap:nowrap!important;gap:8px!important;align-items:center!important}nav.tut-seq:not(.tut-seq-bottom) .seq-all{margin-right:auto!important;flex:0 1 auto!important;padding:8px 14px!important;min-height:38px!important;white-space:nowrap!important}nav.tut-seq:not(.tut-seq-bottom) .seq-prev,nav.tut-seq:not(.tut-seq-bottom) .seq-next{flex:0 0 38px!important;width:38px!important;height:38px!important;min-width:38px!important;min-height:38px!important;padding:0!important;margin-left:0!important;border-radius:50%!important;white-space:nowrap!important}nav.tut-seq:not(.tut-seq-bottom) .seq-t{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important}}' +
    'nav.tut-seq-bottom{justify-content:space-between!important;margin:28px 0 18px!important;padding-top:18px!important;border-top:1px solid #334054!important}' +
    'nav.tut-seq-bottom a,nav.tut-seq-bottom .seq-disabled{flex:1 1 140px!important;flex-direction:row!important;justify-content:center!important;gap:8px!important;padding:10px 14px!important;text-align:center!important;line-height:1.3!important}' +
    'nav.tut-seq-bottom .seq-t{display:inline!important;position:static!important;width:auto!important;height:auto!important;overflow:visible!important;clip:auto!important;white-space:normal!important}' +
    'html:not([data-theme="dark"]) nav.tut-seq-bottom a,html:not([data-theme="dark"]) nav.tut-seq-bottom .seq-disabled{background:#F1F5F9!important;border:1px solid #CBD5E1!important;color:#0F172A!important}' +
    'nav.tut-seq .seq-disabled{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;box-sizing:border-box!important;min-height:44px!important;line-height:1.4!important;padding:11px 22px!important;border:1px solid currentColor!important;border-radius:999px!important;opacity:.45!important;cursor:not-allowed!important}' +
    'nav.tut-seq a{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;box-sizing:border-box!important;height:auto!important;min-height:44px!important;line-height:1.4!important;padding:11px 22px!important;overflow:visible!important;text-overflow:clip!important;white-space:normal!important;border-radius:999px!important;text-decoration:none!important}' +
    '.tbtn,.seg button,.demo-btn,.demo-buttons button,.attn-toggle button,.tab-strip a.tab-chip,.tab-strip a.tab-link,.prereq-chip,.crumb a{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;box-sizing:border-box!important;height:auto!important;min-height:40px!important;line-height:1.4!important;padding:10px 18px!important;border-radius:999px!important}' +
    '.eq-drop-head,.fig-drop-head,.code-drop-head,.ref-drop-head,.tbl-drop-head{box-sizing:border-box!important;padding:10px 16px!important;min-height:40px!important;line-height:1.4!important;border-radius:12px!important}' +
    /* Explicit Light Mode canvas override so OS dark mode (<meta name="color-scheme" content="dark light">) never leaves a dark canvas under dark text */
    'html[data-theme="light"],html[data-theme="light"] body{color-scheme:light!important;background:#FFFFFF!important;color:#1E293B!important}' +
    'html[data-theme="dark"]{color-scheme:dark!important;background:#08090C!important}' +
    /* Comprehensive Dark-Default Editorial Theme across ALL 208 tutorials */
    'html[data-theme="dark"] body{background:#08090C!important;color:#E6ECF4!important}' +
    'html[data-theme="dark"] h1,html[data-theme="dark"] h2,html[data-theme="dark"] h3,html[data-theme="dark"] h4{color:#FFFFFF!important}' +
    'html[data-theme="dark"] p,html[data-theme="dark"] li,html[data-theme="dark"] dd,html[data-theme="dark"] dt,html[data-theme="dark"] .reflist,html[data-theme="dark"] .reflist li,html[data-theme="dark"] .worked-example,html[data-theme="dark"] .worked-example li,html[data-theme="dark"] .howto,html[data-theme="dark"] .warning,html[data-theme="dark"] .cap-card,html[data-theme="dark"] .capcard,html[data-theme="dark"] .demo-stats,html[data-theme="dark"] .demo-controls label,html[data-theme="dark"] .map-key,html[data-theme="dark"] .eq-what,html[data-theme="dark"] .eq-why,html[data-theme="dark"] .eq-legend,html[data-theme="dark"] .eq-val,html[data-theme="dark"] .stat-num,html[data-theme="dark"] .stat-label,html[data-theme="dark"] .stat-unit,html[data-theme="dark"] .stat-vs,html[data-theme="dark"] nav.prereq .prereq-takeaway,html[data-theme="dark"] nav.prereq-sec p,html[data-theme="dark"] label,html[data-theme="dark"] caption,html[data-theme="dark"] .readout,html[data-theme="dark"] .bp-hint,html[data-theme="dark"] .hint,html[data-theme="dark"] .eq-ln,html[data-theme="dark"] .eq-n,html[data-theme="dark"] .secnum,html[data-theme="dark"] .fignum,html[data-theme="dark"] .adc-drop-head,html[data-theme="dark"] .lti-drop-head,html[data-theme="dark"] .mask-lab,html[data-theme="dark"] .sl-end,html[data-theme="dark"] .walk-lbl,html[data-theme="dark"] .fam-what,html[data-theme="dark"] .t2-gauge .lab,html[data-theme="dark"] #t2KVal{color:#E6ECF4!important}' +
    'html[data-theme="dark"] .dek,html[data-theme="dark"] .caption,html[data-theme="dark"] figcaption,html[data-theme="dark"] .code-lead,html[data-theme="dark"] .playhint,html[data-theme="dark"] .viz-legend,html[data-theme="dark"] .sw-legend,html[data-theme="dark"] .sw-bench-note,html[data-theme="dark"] .fig-cite,html[data-theme="dark"] .tabs-label,html[data-theme="dark"] .prereq-label,html[data-theme="dark"] .datatable caption,html[data-theme="dark"] .stat-note,html[data-theme="dark"] .step-ind,html[data-theme="dark"] .t2-key{color:#B8C4D4!important}' +
    'html[data-theme="dark"] h1{border-bottom-color:#334054!important}' +
    'html[data-theme="dark"] h2{border-bottom-color:#263041!important}' +
    'html[data-theme="dark"] a{color:#A9B8FF}' +
    'html[data-theme="dark"] a:hover{color:#D0DAFF}' +
    'html[data-theme="dark"] var,html[data-theme="dark"] .mvar,html[data-theme="dark"] var.num{color:#EAF2FF!important;background:transparent!important}' +
    'html[data-theme="dark"] var.term,html[data-theme="dark"] var.term .katex{color:#8FB8FF!important;background:transparent!important}' +
    'html[data-theme="dark"] .term-model{color:#8FB8FF!important}html[data-theme="dark"] .term-training{color:#FBBF24!important}html[data-theme="dark"] .term-data{color:#5EEAD4!important}html[data-theme="dark"] .term-math{color:#C4B5FD!important}html[data-theme="dark"] .term-measure{color:#FDA4AF!important}' +
    'html[data-theme="dark"] var .katex,html[data-theme="dark"] .mvar .katex,html[data-theme="dark"] var.num .katex{color:#EAF2FF!important}' +
    'html[data-theme="dark"] :not(pre)>code{background:transparent!important;border:0!important;padding:0 2px!important;color:#7FE3D0!important}' +
    'html[data-theme="dark"] .topnav{background:rgba(14,18,27,.86)!important;border:1px solid rgba(58,73,96,.85)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 16px 40px -18px rgba(0,0,0,.72)!important}' +
    'html[data-theme="dark"] .topnav.scrolled{background:rgba(12,15,22,.95)!important;border-color:#334054!important}' +
    'html[data-theme="dark"] .wordmark,html[data-theme="dark"] .topnav.scrolled .wordmark{color:#FFFFFF!important;opacity:1!important}' +
    'html[data-theme="dark"] .nav-links a{color:#E6ECF4!important}' +
    'html[data-theme="dark"] .nav-links a:hover,html[data-theme="dark"] .nav-links a.active{color:#A9B8FF!important;background:#1E2633!important}' +
    'html[data-theme="dark"] .nav-toggle{color:#FFFFFF!important;background:transparent!important;border-color:transparent!important}' +
    'html[data-theme="dark"] .nav-toggle span{background:#FFFFFF!important;opacity:1!important}' +
    'html[data-theme="dark"] .nav-panel-body{background:#141922!important;border-bottom-color:#334054!important}' +
    'html[data-theme="dark"] .nav-panel a.panel-link{color:#E6ECF4!important}' +
    'html[data-theme="dark"] .nav-panel a.panel-link.active,html[data-theme="dark"] .nav-panel a.panel-link:hover{background:#1E2633!important;color:#A9B8FF!important}' +
    'html[data-theme="dark"] .tut-theme-btn{background:#1E2633;border-color:#334054;color:#E6ECF4}' +
    'html[data-theme="dark"] .tut-theme-btn:hover{border-color:#A9B8FF;color:#FFFFFF}' +
    'html[data-theme="dark"] button.chrome-toggle{color:#C8D3E3!important}' +
    'html[data-theme="dark"] button.chrome-toggle:hover{color:#FFFFFF!important}' +
    'html[data-theme="dark"] .tut-seq,html[data-theme="dark"] .prereq,html[data-theme="dark"] .tab-strip{border-color:#263041!important}' +
    'html[data-theme="dark"] .tut-seq a,html[data-theme="dark"] .tut-seq .seq-disabled,html[data-theme="dark"] .crumb a,html[data-theme="dark"] .prereq-chip,html[data-theme="dark"] .tab-strip a.tab-chip,html[data-theme="dark"] .tab-strip a.tab-link{background:#141922!important;border:1px solid #334054!important;color:#E6ECF4!important}' +
    'html[data-theme="dark"] .tab-strip a.tab-chip.active,html[data-theme="dark"] .tab-strip a.tab-link.active{background:#455CE9!important;border-color:#7D91FF!important;color:#FFFFFF!important}' +
    'html[data-theme="dark"] .tab-strip a.tab-chip.active var,html[data-theme="dark"] .tab-strip a.tab-link.active var{color:#FFFFFF!important}' +
    'html[data-theme="dark"] .tut-seq a:hover,html[data-theme="dark"] .crumb a:hover,html[data-theme="dark"] .prereq-chip:hover{border-color:#A9B8FF!important;color:#FFFFFF!important;background:#1E2633!important}' +
    'html[data-theme="dark"] figure,html[data-theme="dark"] .figure,html[data-theme="dark"] .eq-card,html[data-theme="dark"] .eq-part,html[data-theme="dark"] .demo,html[data-theme="dark"] .diagram,html[data-theme="dark"] .stat-card,html[data-theme="dark"] .howto,html[data-theme="dark"] .callout,html[data-theme="dark"] .note-box,html[data-theme="dark"] .fig-drop,html[data-theme="dark"] .code-drop,html[data-theme="dark"] .ref-drop,html[data-theme="dark"] .cap-card,html[data-theme="dark"] .capcard,html[data-theme="dark"] .info-box,html[data-theme="dark"] .warn-box,html[data-theme="dark"] .tip-box,html[data-theme="dark"] blockquote{background:#141922!important;border-color:#334054!important;color:#E6ECF4!important;border-radius:16px!important}' +
    'html[data-theme="dark"] input[type=range]{background:transparent!important;accent-color:#7D91FF!important}' +
    'html[data-theme="dark"] tr{background:#11161F!important}' +
    'html[data-theme="dark"] .sq-banner.soft{background:#12283A!important;color:#8FB8FF!important;border-color:#2C4A66!important}html[data-theme="dark"] .sq-banner.sig{background:#10261C!important;color:#7FE3D0!important;border-color:#264638!important}' +
    'html[data-theme="dark"] .warning{background:#241D11!important;border-color:#5A4520!important;border-left:4px solid #F0C979!important;color:#F5E6C8!important;border-radius:14px!important}' +
    'html[data-theme="dark"] .worked-example{background:#111F19!important;border-color:#264638!important;border-left:4px solid #7FE3D0!important;color:#E6ECF4!important;border-radius:14px!important}' +
    'html[data-theme="dark"] .eq-drop,html[data-theme="dark"] .eq-drop-body,html[data-theme="dark"] .fig-drop-body,html[data-theme="dark"] .code-drop-body,html[data-theme="dark"] .ref-drop-body{background:#141922!important;border-color:#2B3648!important;color:#E6ECF4!important}' +
    'html[data-theme="dark"] .fig-drop-body,html[data-theme="dark"] .adc-drop-body,html[data-theme="dark"] .lti-drop-body{border-left-color:#60A5FA!important;background:rgba(24,32,46,.82)!important;color:#E6ECF4!important}' +
    'html[data-theme="dark"] .code-drop-body{border-left-color:#7FE3D0!important;background:rgba(20,30,38,.82)!important;color:#E6ECF4!important}' +
    'html[data-theme="dark"] .ref-drop-body{border-left-color:#A9B8FF!important;background:rgba(22,27,42,.82)!important;color:#E6ECF4!important}' +
    'html[data-theme="dark"] .eq-drop-body .eq-why,html[data-theme="dark"] .eq-drop-body .eq-why-part{background:rgba(30,38,51,.72)!important;color:#E6ECF4!important}' +
    'html[data-theme="dark"] .eq-drop-body .eq-why-part[data-part="intuition"]{border-left-color:#60A5FA!important}' +
    'html[data-theme="dark"] .eq-drop-body .eq-why-part[data-part="mathematics"]{border-left-color:#A78BFA!important}' +
    'html[data-theme="dark"] .eq-drop-body .eq-why-part[data-part="example"]{border-left-color:#34D399!important}' +
    'html[data-theme="dark"] .eq-drop-body .eq-why-part[data-need-badge="1"][data-part="intuition"]::before{color:#8FB8FF!important}' +
    'html[data-theme="dark"] .eq-drop-body .eq-why-part[data-need-badge="1"][data-part="mathematics"]::before{color:#C4B5FD!important}' +
    'html[data-theme="dark"] .eq-drop-body .eq-why-part[data-need-badge="1"][data-part="example"]::before{color:#7FE3D0!important}' +
    'html[data-theme="dark"] .eq-drop-body strong,html[data-theme="dark"] .fig-drop-body strong,html[data-theme="dark"] .code-drop-body strong,html[data-theme="dark"] .ref-drop-body strong{color:#8FB8FF!important;font-weight:400!important}' +
    'html[data-theme="dark"] .tbl-drop,html[data-theme="dark"] .tbl-drop-body{background:#141922!important;border-color:#334054!important;color:#E6ECF4!important}' +
    'html[data-theme="dark"] .tbl-drop-head{background:#1E2633!important;border:1px solid #3A4960!important;color:#E6ECF4!important}' +
    'html[data-theme="dark"] .fig-drop-body li::marker,html[data-theme="dark"] .eq-drop-body li::marker{color:#8FB8FF!important;font-weight:700}' +
    'html[data-theme="dark"] .ref-drop-body li::marker{color:#A9B8FF!important;font-weight:700}' +
    'html[data-theme="dark"] .code-drop-body ol.cs-notes li:nth-child(1) .cs-n{background:#2563EB!important;color:#FFFFFF!important}' +
    'html[data-theme="dark"] .code-drop-body ol.cs-notes li:nth-child(2) .cs-n{background:#B45309!important;color:#FFFFFF!important}' +
    'html[data-theme="dark"] .code-drop-body ol.cs-notes li:nth-child(3) .cs-n{background:#047857!important;color:#FFFFFF!important}' +
    'html[data-theme="dark"] .code-drop-body ol.cs-notes li:nth-child(4) .cs-n{background:#7C3AED!important;color:#FFFFFF!important}' +
    'html[data-theme="dark"] .code-drop-body ol.cs-notes li:nth-child(5) .cs-n{background:#E11D48!important;color:#FFFFFF!important}' +
    'html[data-theme="dark"] .code-drop-body ol.cs-notes li:nth-child(1)::marker{color:#60A5FA!important}' +
    'html[data-theme="dark"] .code-drop-body ol.cs-notes li:nth-child(2)::marker{color:#FBBF24!important}' +
    'html[data-theme="dark"] .code-drop-body ol.cs-notes li:nth-child(3)::marker{color:#34D399!important}' +
    'html[data-theme="dark"] .code-drop-body ol.cs-notes li:nth-child(4)::marker{color:#C084FC!important}' +
    'html[data-theme="dark"] .code-drop-body ol.cs-notes li:nth-child(5)::marker{color:#FB7185!important}' +
    'html[data-theme="dark"] .eq-drop-head:hover,html[data-theme="dark"] .fig-drop-head:hover,html[data-theme="dark"] .code-drop-head:hover,html[data-theme="dark"] .ref-drop-head:hover{background:#253042!important;border-color:#7D91FF!important;color:#FFFFFF!important}' +
    'html[data-theme="dark"] .eq-drop-head,html[data-theme="dark"] .fig-drop-head,html[data-theme="dark"] .code-drop-head,html[data-theme="dark"] .ref-drop-head,html[data-theme="dark"] .play-btn,html[data-theme="dark"] .wt-stepdot,html[data-theme="dark"] .demo-btn,html[data-theme="dark"] .demo-buttons button,html[data-theme="dark"] .attn-toggle button,html[data-theme="dark"] .sw-dot,html[data-theme="dark"] .tbtn,html[data-theme="dark"] .seg button{background:#1E2633!important;border:1px solid #3A4960!important;color:#E6ECF4!important}' +
    'html[data-theme="dark"] .tbtn:disabled{background:#121721!important;color:#9FB0C3!important;border-color:#263041!important}' +
    'html[data-theme="dark"] .demo-btn-play,html[data-theme="dark"] .demo-btn.active,html[data-theme="dark"] .attn-toggle button.active,html[data-theme="dark"] .sw-dot[aria-current="true"],html[data-theme="dark"] .seg button[aria-pressed="true"],html[data-theme="dark"] .seg button.active{background:#455CE9!important;border-color:#7D91FF!important;color:#FFFFFF!important}' +
    'html[data-theme="dark"] .eq-card.eq-stepped .eq-line.eq-active{background:#1B2435!important;border-left-color:#A9B8FF!important}' +
    'html[data-theme="dark"] .eqt.eqt-active{background:rgba(169,184,255,.22)!important;color:#FFFFFF!important;border-radius:4px}' +
    'html .eqt.eqt-active{box-shadow:none!important;outline:none!important;border:0!important;padding:0 2px!important;border-radius:3px!important}' +
    'html[data-theme="dark"] .t2-gauge .bar{background:#1E2633!important;border-color:#334054!important}' +
    'html[data-theme="dark"] .eq-line,html[data-theme="dark"] .katex,html[data-theme="dark"] .katex-display{color:#F2F4F7!important}' +
    'html[data-theme="dark"] .eq-line .eq-ln{color:#98A4B3!important}' +
    /* Inline variables colored, Ramin 2026-12-25 simclr N M D z h and
       rl-policy-gradients b J screenshots: plain var/.mvar math and prose
       inline KaTeX take the math violet term color in both themes, weight
       400, no highlight box. Styled equation terms keep their own inline
       htmlStyle colors, var.term keeps category colors, display equation
       lines keep the rule above. Census 10207 plain math var, 1657 var.num,
       3008 styled var, about 731 inline math outside var. */
    'html:not([data-theme="dark"]) var:not(.term),html:not([data-theme="dark"]) .mvar,html:not([data-theme="dark"]) var:not(.term) .katex,html:not([data-theme="dark"]) .mvar .katex,html:not([data-theme="dark"]) p .katex,html:not([data-theme="dark"]) li .katex,html:not([data-theme="dark"]) td .katex,html:not([data-theme="dark"]) th .katex,html:not([data-theme="dark"]) dd .katex,html:not([data-theme="dark"]) dt .katex,html:not([data-theme="dark"]) figcaption .katex,html:not([data-theme="dark"]) caption .katex,html:not([data-theme="dark"]) .eq-why .katex,html:not([data-theme="dark"]) .eq-what .katex,html:not([data-theme="dark"]) .caption .katex{color:#6D28D9!important;font-weight:400!important}' +
    'html[data-theme="dark"] var:not(.term),html[data-theme="dark"] .mvar,html[data-theme="dark"] var:not(.term) .katex,html[data-theme="dark"] .mvar .katex,html[data-theme="dark"] p .katex,html[data-theme="dark"] li .katex,html[data-theme="dark"] td .katex,html[data-theme="dark"] th .katex,html[data-theme="dark"] dd .katex,html[data-theme="dark"] dt .katex,html[data-theme="dark"] figcaption .katex,html[data-theme="dark"] caption .katex,html[data-theme="dark"] .eq-why .katex,html[data-theme="dark"] .eq-what .katex,html[data-theme="dark"] .caption .katex{color:#C4B5FD!important;font-weight:400!important}' +
    'html[data-theme="dark"] .eq-line .katex,html[data-theme="dark"] .katex-display{color:#F2F4F7!important}' +
    'pre var,code var,.eq-line var{color:inherit!important}' +
    'figure svg text,.demo svg text,.diagram svg text{font-weight:400!important}' +
    '.demo strong,.demo b,figure strong,figure b,.rm-rank-card.rm-best,.rm-knob-label,.rm-reply-tag,.rm-outcome,.rm-size-label,.rm-size-btn,.it-tag,.demo-controls label{font-weight:400!important}' +
    'svg:not([data-theme-svg="adaptive"]) .nsub{fill:#3F4C5C!important}' +
    'html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) .nsub{fill:#2C3E50!important}' +
    'html[data-theme="dark"] .eq-line,html[data-theme="dark"] .dc-quote,html[data-theme="dark"] .dc-quotes .dc-quote,html[data-theme="dark"] .code-band{background:#141922!important;color:#E6ECF4!important;border-color:#334054!important}' +
    'html[data-theme="dark"] .code-band .code-head{color:#8FB8FF!important}' +
    'html[data-theme="dark"] figure img[src$=".png"]:not([data-theme-img="photo"]),html[data-theme="dark"] .demo img[src$=".png"]:not([data-theme-img="photo"]),html[data-theme="dark"] .diagram img[src$=".png"]:not([data-theme-img="photo"]){filter:invert(.91) hue-rotate(180deg) brightness(1.04) contrast(.96);border-radius:10px}' +
    '@media (max-width:480px){figure svg:not([style*="max-width"]),.figure svg:not([style*="max-width"]){max-width:100%!important;height:auto!important;margin-left:auto!important;margin-right:auto!important;box-sizing:border-box!important}}' +
    '.katex svg,figure .katex svg,.figure .katex svg{max-width:none!important;height:inherit!important;margin-left:0!important;margin-right:0!important}' +
    'html[data-theme="dark"] .bar-track,html[data-theme="dark"] .step-bar-track,html[data-theme="dark"] .mask-cell:not(.lit){background:#1E2633!important;border-color:#334054!important}' +
    'html[data-theme="dark"] a.xref{background:#2A2410!important;border-color:#8A6D00!important;color:#F0C979!important}html[data-theme="dark"] a.xref:visited{color:#F0C979!important}html[data-theme="dark"] a.xref:hover,html[data-theme="dark"] a.xref:focus-visible{background:#3A3012!important;outline-color:#F0C979!important}' +
    'html[data-theme="dark"] .dc-quote .dc-qhead{color:#FFFFFF!important}' +
    'html[data-theme="dark"] .dc-quote .dc-loop{background:rgba(251,191,36,.28)!important;color:#FFE9B0!important}' +
    'html[data-theme="dark"] pre,html[data-theme="dark"] pre code{background:#0E131B!important;color:#B8C4D4!important;border-color:#2B3648!important;border-radius:12px!important}' +
    'pre{padding:14px 16px!important;box-sizing:border-box!important}' +
    'pre.cs{overflow-x:auto!important;-webkit-overflow-scrolling:touch;line-height:1.65!important;padding:14px 16px 14px 42px!important;box-sizing:border-box!important}' +
    'pre.cs .cs-g{left:6px!important;width:16px!important}' +
    '@media (max-width:480px){pre{padding:12px 14px!important}pre.cs{padding:12px 14px 12px 38px!important}}' +
    /* One line rule, Ramin 2026-12-25: code and equations meant to be one
       line stay one line everywhere, never split or wrapped for phone.
       Long lines scroll inside their own block, page never overflows. */
    'pre{overflow-x:auto!important;-webkit-overflow-scrolling:touch}pre code{white-space:pre!important}' +
    '.eq-line{white-space:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;-webkit-overflow-scrolling:touch}' +
    '.eq-line .katex{white-space:nowrap!important}' +
    /* EQ-VIS-1: Stepped walkthrough cards never hide equations behind empty gaps */
    'html .eq-card .eq-line,html .eq-card.eq-stepped .eq-line,html .eq-drop>.eq-line{display:block!important;opacity:1!important;visibility:visible!important;min-height:0!important;margin:6px 0!important}' +
    /* TOOL-STYLE-1: Delicate, compact, non-bold tool controls and circular 26px step dots */
    '.demo .play-btn,.demo .qw-btn,.demo .demo-btn,.demo .demo-buttons button{font-size:12px!important;font-weight:400!important;padding:5px 11px!important;min-height:32px!important;line-height:1.2!important}' +
    '.wt-stepdots,.step-dots,.walk-dots,.dt-dots,.nas-dots{display:inline-flex!important;flex-wrap:wrap!important;gap:4px!important;align-items:center!important}' +
    'button.wt-stepdot,button.step-dot,button.dt-dot,button.nas-dot,button.ps-dot,button.walk-dot,button.cg-stepdot,button.step-btn,button.seg-btn,.seg button.step-dot,.wt-stepdot,.step-dot,.dt-dot,.nas-dot,.ps-dot,.walk-dot,.cg-stepdot,.step-btn,.seg-btn,#mrK1,#mrK2,.demo button[data-s],.demo button.duel-kbtn[data-a="1"],.walk-dots button,.dt-dots button,.nas-dots button,.demo button[data-step],.demo [class*="-dots"] button{box-sizing:border-box!important;flex:0 0 26px!important;width:26px!important;height:26px!important;min-width:26px!important;min-height:26px!important;padding:0!important;border-radius:50%!important;font-size:11px!important;font-weight:400!important;line-height:1!important;display:inline-flex!important;align-items:center!important;justify-content:center!important}' +
    /* FIG-CAP-1: Captions and readouts under diagrams stay delicate and smaller than the plot */
    'figcaption,.caption,.demo-read,.step-outcome,.walk-outcome,.rl-out,.eq-note{font-size:12.5px!important;font-weight:400!important;line-height:1.45!important;margin:6px 0 8px!important}' +
    '.fignum,.wk-step-title,figcaption strong,figcaption b,.caption strong,.caption b{font-weight:400!important}' +
    /* TOOL-SPACE-1: Clear spacing between label and value inside tool/diagram boxes */
    '.demo strong+span,.figure strong+span,.diagram strong+span,.demo b+span,.figure b+span{margin-left:6px!important}' +
    'html[data-theme="dark"] table,html[data-theme="dark"] .datatable{border-color:#334054!important}' +
    'html[data-theme="dark"] th,html[data-theme="dark"] .datatable th{background:#1B2230!important;color:#FFFFFF!important;border-color:#334054!important}' +
    'html[data-theme="dark"] td,html[data-theme="dark"] .datatable td{background:#11161F!important;color:#E6ECF4!important;border-color:#2B3648!important}' +
    /* Table label contrast, Ramin 2026-12-24 rl-alignment Table 1 labels
       Learns from etc dark unreadable: td data-label pseudo labels carry
       their own dim color the text contrast fixer cannot see. Census 633
       data-label cells on 39 pages. */
    'td[data-label]::before{color:#3F4C5C!important}' +
    'html[data-theme="dark"] td[data-label]::before{color:#B8C4D4!important}' +
    'html[data-theme="dark"] caption,html[data-theme="dark"] .datatable caption{color:#B8C4D4!important}' +
    'html[data-theme="dark"] .datatable tr:nth-child(even) td{background:#171D28!important}' +
    /* Dark-native adaptive SVG tokens (--fig-*): unified with tutorial-base.css & diagram-contract.md */
    ':root{--fig-bg:#F8FAFC;--fig-panel:#FFFFFF;--fig-border:#CBD5E1;--fig-grid:#E2E8F0;--fig-ink:#1E293B;--fig-muted:#64748B;--fig-blue:#2563EB;--fig-blue-fill:#EFF6FF;--fig-amber:#B45309;--fig-amber-fill:#FFFBEB;--fig-teal:#0F766E;--fig-teal-fill:#F0FDFA;--fig-violet:#6D28D9;--fig-violet-fill:#F5F3FF;--fig-rose:#BE123C;--fig-rose-fill:#FFF1F2}' +
    'html[data-theme="dark"]{--fig-bg:#0F141D;--fig-panel:#161D29;--fig-border:#2C3748;--fig-grid:#222B3A;--fig-ink:#E6EAF0;--fig-muted:#98A4B3;--fig-blue:#60A5FA;--fig-blue-fill:rgba(96,165,250,0.14);--fig-amber:#FBBF24;--fig-amber-fill:rgba(251,191,36,0.14);--fig-teal:#2DD4BF;--fig-teal-fill:rgba(45,212,191,0.14);--fig-violet:#A78BFA;--fig-violet-fill:rgba(167,139,250,0.14);--fig-rose:#FB7185;--fig-rose-fill:rgba(251,113,133,0.14)}' +
    /* Non-adaptive svg/canvas invert below, so they must carry no dark mat,
       border, padding, or shadow of their own: the invert filter would turn
       that dark mat light gray and pad legend glyphs into light pills. The
       dark surface comes from the parent panel, darkened by the fixer. */
    'html[data-theme="dark"] figure svg:not([data-theme-svg="adaptive"]),html[data-theme="dark"] .diagram svg:not([data-theme-svg="adaptive"]),html[data-theme="dark"] .demo svg:not([data-theme-svg="adaptive"]),html[data-theme="dark"] figure canvas:not([data-theme-canvas="adaptive"]),html[data-theme="dark"] .demo canvas:not([data-theme-canvas="adaptive"]),html[data-theme="dark"] .diagram canvas:not([data-theme-canvas="adaptive"]){background:transparent!important;border:0!important;padding:0!important;box-shadow:none!important}' +
    'html[data-theme="dark"] .canvas-wrap:not(:has(svg[data-theme-svg="adaptive"])):not([data-theme-canvas="adaptive"]){background:#0F141D!important;border-radius:14px!important;padding:10px;border:1px solid #334054!important;box-shadow:0 12px 32px -12px rgba(0,0,0,.75)}' +
    'html[data-theme="dark"] figure [class*="legend"],html[data-theme="dark"] .demo [class*="legend"],html[data-theme="dark"] .diagram [class*="legend"]{color:#B8C4D4!important}' +
    'html[data-theme="dark"] .canvas-wrap:has(svg[data-theme-svg="adaptive"]){background:transparent!important;border:0!important;padding:0!important;box-shadow:none!important}' +
    'html[data-theme="dark"] figure svg[data-theme-svg="adaptive"],html[data-theme="dark"] .diagram svg[data-theme-svg="adaptive"],html[data-theme="dark"] .demo svg[data-theme-svg="adaptive"]{background:var(--fig-bg)!important;border-radius:14px!important;border:1px solid var(--fig-border)!important;padding:6px;box-sizing:border-box!important;max-width:100%!important;box-shadow:0 12px 32px -14px rgba(0,0,0,.65)}' +
    'svg[data-theme-svg="adaptive"] text,svg[data-theme-svg="adaptive"] tspan{fill:var(--fig-ink)}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] text,html[data-theme="dark"] svg[data-theme-svg="adaptive"] tspan{stroke:none!important;stroke-width:0!important;paint-order:stroke fill!important}' +
    /* High-specificity (non-!important) dark overrides for legacy .mtd-* SVG classes in page.css so inline style="fill:var(--fig-...)" still wins */
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-box,html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-pic,html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-ring,html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-cart,html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-read,html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-crossbg,html[data-theme="dark"] svg[data-theme-svg="adaptive"] .t1f-box{fill:var(--fig-panel);stroke:var(--fig-border)}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-crossbg{stroke:none}' +
    'html[data-theme="dark"] .sam-op,html[data-theme="dark"] .nas-loop-box,html[data-theme="dark"] .super-op{background:var(--fig-panel)!important;border-color:var(--fig-border)!important;color:var(--fig-ink)!important}' +
    'html[data-theme="dark"] .q-fade::before{background:linear-gradient(to right,var(--fig-bg,#0F141D),rgba(15,20,29,0))!important}' +
    'html[data-theme="dark"] .q-fade::after{background:linear-gradient(to left,var(--fig-bg,#0F141D) 10%,rgba(15,20,29,0))!important}' +
    'html[data-theme="dark"]{color-scheme:dark}' +
    'html[data-theme="dark"] table:has(td code){background:none!important}' +
    '@media (max-width:480px){h1{font-size:clamp(1.35rem,6.5vw,1.75rem)!important;overflow-wrap:break-word!important}}' +
    '@media (max-width:400px){.figure svg:not([width="0"]):not([aria-hidden="true"]),figure svg:not([width="0"]):not([aria-hidden="true"]){width:100%!important;max-width:100%!important;margin-left:auto!important;margin-right:auto!important}}' +
    '.mt-legend svg,[class*="legend"] svg{width:52px!important;max-width:52px!important;height:auto!important;margin:0!important}' +
    'html[data-theme="dark"] .fsvg .bdg circle{stroke:var(--fig-bg,#0F141D)!important}' +
    'html[data-theme="dark"] .fsvg .bdg text{fill:var(--fig-bg,#0F141D)!important}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .t1f-hi{fill:var(--fig-blue-fill);stroke:var(--fig-blue)}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-barbg,html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-note{fill:var(--fig-grid);stroke:var(--fig-border)}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-sub{fill:var(--fig-muted)}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-t1{fill:var(--fig-blue)}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-t2{fill:var(--fig-amber)}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-red{fill:var(--fig-rose)}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-pu{fill:var(--fig-violet)}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-cg{stroke:var(--fig-muted);fill:var(--fig-muted)}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-cr{stroke:var(--fig-rose);fill:var(--fig-rose)}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-c1{stroke:var(--fig-blue);fill:var(--fig-blue)}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-s{fill:none}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .mtd-f{stroke:none}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .nm-box{fill:var(--fig-panel)!important;stroke:var(--fig-border)!important}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .nm-boxg{fill:var(--fig-amber-fill)!important;stroke:var(--fig-amber)!important}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .nm-boxok{fill:var(--fig-teal-fill)!important;stroke:var(--fig-teal)!important}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .nm-arrow{stroke:var(--fig-muted)!important}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .nm-head{fill:var(--fig-muted)!important}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .nm-c1t{fill:var(--fig-blue)!important}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .nm-c2t{fill:var(--fig-rose)!important}' +
    'html[data-theme="dark"] svg[data-theme-svg="adaptive"] .nm-sd{fill:var(--fig-muted)!important}' +
    'html[data-theme="dark"] .demo{color:var(--fig-ink,#E6EAF0)}' +
    'html[data-theme="dark"] .canvas-wrap canvas{padding:0!important;border:0!important;box-shadow:none!important}' +
    /* Dark readability floor: non-adaptive light-designed svg, canvas, and paper
       diagram images invert in dark theme only, so no white panel survives and
       dark labels turn light. Adaptive surfaces and light theme are untouched.
       Each figure leaves this rule when its redo lands data-theme-svg adaptive.
       Paper photo jpgs are excluded, paper diagram pngs invert. */
    'html[data-theme="dark"] figure svg:not([data-theme-svg="adaptive"]),html[data-theme="dark"] .diagram svg:not([data-theme-svg="adaptive"]),html[data-theme="dark"] .demo svg:not([data-theme-svg="adaptive"]),html[data-theme="dark"] figure canvas:not([data-theme-canvas="adaptive"]),html[data-theme="dark"] .demo canvas:not([data-theme-canvas="adaptive"]),html[data-theme="dark"] .diagram canvas:not([data-theme-canvas="adaptive"]){filter:invert(0.92) hue-rotate(180deg)}' +
    'html[data-theme="dark"] .katex svg{filter:none!important}' +
    /* Dim gray tool text floor, Ramin 2026-12-24 multi-agent screenshot:
       mid gray subtitle fills stay mid gray under the dark invert and are
       under 4.5 to 1 on white in light. Darken them in light, and in dark
       set a dark slate that inverts to a light readable slate. Inactive
       dim groups keep a readable opacity floor in both themes. */
    'svg:not([data-theme-svg="adaptive"]) text[fill="#7f8c8d" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#7f8c8d" i],svg:not([data-theme-svg="adaptive"]) text[fill="#5d6d7e" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#5d6d7e" i],svg:not([data-theme-svg="adaptive"]) text[fill="#64748b" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#64748b" i],svg:not([data-theme-svg="adaptive"]) text[fill="#85929e" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#85929e" i],svg:not([data-theme-svg="adaptive"]) text[fill="#95a5a6" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#95a5a6" i],svg:not([data-theme-svg="adaptive"]) text[fill="#6b7280" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#6b7280" i],svg:not([data-theme-svg="adaptive"]) text[fill="#808b96" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#808b96" i],svg:not([data-theme-svg="adaptive"]) text[fill="#909497" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#909497" i],svg:not([data-theme-svg="adaptive"]) text[fill="#7b7d7d" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#7b7d7d" i],svg:not([data-theme-svg="adaptive"]) text[fill="#797d7f" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#797d7f" i],svg:not([data-theme-svg="adaptive"]) text[fill="#808080" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#808080" i],svg:not([data-theme-svg="adaptive"]) text[fill="#888888" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#888888" i],svg:not([data-theme-svg="adaptive"]) text[fill="#888" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#888" i],svg:not([data-theme-svg="adaptive"]) text[fill="#999999" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#999999" i],svg:not([data-theme-svg="adaptive"]) text[fill="#999" i],svg:not([data-theme-svg="adaptive"]) tspan[fill="#999" i]{fill:#3F4C5C!important}' +
    'html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#7f8c8d" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#7f8c8d" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#5d6d7e" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#5d6d7e" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#64748b" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#64748b" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#85929e" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#85929e" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#95a5a6" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#95a5a6" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#6b7280" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#6b7280" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#808b96" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#808b96" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#909497" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#909497" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#7b7d7d" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#7b7d7d" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#797d7f" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#797d7f" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#808080" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#808080" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#888888" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#888888" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#888" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#888" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#999999" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#999999" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) text[fill="#999" i],html[data-theme="dark"] svg:not([data-theme-svg="adaptive"]) tspan[fill="#999" i]{fill:#2C3E50!important}' +
    '.eq-dim,svg .dim,.demo .dim{opacity:.8!important}' +
    /* Dark-mode Walkthrough & Podcast Play Bar, Play Options, Chapters Sheet & Transcript Panel */
    'html[data-theme="dark"] .pc-row{color-scheme:dark!important;background:#141922!important;border-color:#334054!important;color:#E6ECF4!important;border-radius:14px!important;padding:10px 14px!important;gap:8px 10px!important}' +
    'html[data-theme="dark"] .pc-btn,html[data-theme="dark"] .wt-music-mute{background:#1E2633!important;border-color:#3A4960!important;color:#E6ECF4!important;border-radius:999px!important;padding:8px 16px!important;min-height:36px!important}' +
    'html[data-theme="dark"] .pc-btn:hover,html[data-theme="dark"] .wt-music-mute:hover{background:#273244!important;border-color:#A9B8FF!important;color:#FFFFFF!important}' +
    'html[data-theme="dark"] .pc-nb{color:#A9B8FF!important}' +
    'html[data-theme="dark"] .pc-msg,html[data-theme="dark"] [data-wt-span="notebooklm"] .pc-msg,html[data-theme="dark"] .wt-part-cover{color:#B8C4D4!important}' +
    'html[data-theme="dark"] .wt-music label,html[data-theme="dark"] .wt-saved{color:#CBD5E1!important}' +
    'html[data-theme="dark"] .wt-music select{color-scheme:dark!important;background:#1E2633!important;border-color:#3A4960!important;color:#E6ECF4!important;border-radius:999px!important;padding:6px 14px!important;min-height:36px!important}' +
    'html[data-theme="dark"] .wt-music input[type=range]{accent-color:#7D91FF!important}' +
    'html[data-theme="dark"] .wt-bar{color-scheme:dark!important;background:rgba(16,21,31,.96)!important;backdrop-filter:blur(14px)!important;color:#E6ECF4!important;border-top-color:#334054!important;box-shadow:0 -12px 32px rgba(0,0,0,.55)!important}' +
    'html[data-theme="dark"] .wt-bar button,html[data-theme="dark"] .wt-bar-speed{color-scheme:dark!important;background:#1E2633!important;color:#E6ECF4!important;border-color:#3A4960!important;border-radius:999px!important;padding:8px 16px!important;min-height:38px!important}' +
    'html[data-theme="dark"] .wt-bar button:hover,html[data-theme="dark"] .wt-bar-speed:hover{background:#273244!important;border-color:#A9B8FF!important;color:#FFFFFF!important}' +
    'html[data-theme="dark"] .wt-bar-track::before{background:#2C3748!important}' +
    'html[data-theme="dark"] .wt-bar-trackfill{background:#7D91FF!important}' +
    'html[data-theme="dark"] .wt-bar-scrubtime,html[data-theme="dark"] .wt-bar-save,html[data-theme="dark"] .wt-bar-elem{color:#B8C4D4!important}' +
    'html[data-theme="dark"] .wt-sheet,html[data-theme="dark"] .wt-panel{color-scheme:dark!important;background:#141922!important;color:#E6ECF4!important;border-color:#334054!important}' +
    'html[data-theme="dark"] .wt-sheet button{color:#A9B8FF!important}' +
    'html[data-theme="dark"] .wt-sheet li.wt-chapter-current{background:#1E2633!important;border-left-color:#7D91FF!important}' +
    'html[data-theme="dark"] .wt-sheet li.wt-chapter-current>button,html[data-theme="dark"] .wt-sheet .wt-now{color:#FFFFFF!important}' +
    'html[data-theme="dark"] .wt-tr-expl{color:#B8C4D4!important}' +
    'html[data-theme="dark"] .wt-tr-tag{color:#7FE3D0!important}' +
    'html[data-theme="dark"] .eq-line.wt-term-line{background:rgba(125,145,255,.16)!important}' +
    'html[data-theme="dark"] footer{border-top-color:#263041!important;color:#B8C4D4!important}' +
    /* Readable modern code font everywhere, inline and blocks. The old
       page rules fell back to Courier at a tiny size on phones. */
    'code,pre code,kbd,samp{font-family:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace!important;letter-spacing:0!important}' +
    ':not(pre)>code{font-size:.92em!important;font-weight:500!important;color:#0F766E!important;background:transparent!important;border:0!important;padding:0 1px!important}' +
    'html[data-theme="dark"] :not(pre)>code{color:#7FE3D0!important}' +
    'pre code{font-size:13px!important;font-weight:400!important;line-height:1.55!important}' +
    'pre code.hljs,pre.cs code{padding:0!important;box-sizing:border-box!important}' +
    '@media (max-width:480px){pre code{font-size:11px!important}}' +
    '.demo-btnrow{flex-wrap:wrap!important;max-width:100%!important}' +
    /* Figure text inset, Ramin 2026-12-25 rl-policy-gradients screenshot:
       legend and caption text sat on the figure boundary and clipped at
       the right edge. Every figure, tool, and diagram text block keeps
       16px clear of both boundaries and wraps inside its panel. */
    'html{scroll-padding-top:84px!important}' +
    '.topnav{transition:transform .22s ease,opacity .18s ease!important}' +
    /* Keep translateX(-50%) while minimized, Ramin 2026-12-27 22:53: the
       old minimize transform replaced the centering transform, so the
       bar slid half a width right as it hid and sat over prose on the
       way back. The Menu pill is compact and fades when idle so it
       covers as little of the box under it as a fixed restore control
       can; it returns to full strength on scroll up, hover, or focus.
       Ramin 2026-12-29 seed 16095 and 2026-12-30 retest: even faded
       to 38 percent the pill sat over prose, diagrams, and headings
       at the top right on folded and unfolded screens, text under it
       in 17 of 78 measured page width theme combos. A faded pill
       still covers the words under it, so idle now means gone. The
       pill shows when the bar minimizes, on a 24px scroll up, and on
       a tap near the top edge, then fades out completely while
       reading. Scroll up brings back only the pill, never the full
       bar over a heading, seed 16080. Census 2026-12-30 found 14
       agents pages overriding idle opacity to .75 in page.css, so
       the shared idle rule carries html.wt-nav-min button to win
       everywhere without editing those pages. */
    'html.wt-nav-min .topnav{transform:translateX(-50%) translateY(calc(-100% - 24px))!important;opacity:0!important;pointer-events:none!important}' +
    '.wt-nav-restore{display:none;position:fixed;top:6px;right:10px;z-index:1001;align-items:center;justify-content:center;width:34px;height:34px;padding:0;border-radius:50%;border:1px solid rgba(148,163,184,0.38);background:rgba(15,20,29,0.86);color:#e2e8f0;cursor:pointer;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:opacity .3s ease}' +
    '.wt-nav-restore svg{width:16px;height:16px;display:block}' +
    'html body button.wt-icon-btn,button.wt-icon-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;max-width:34px!important;max-height:34px!important;padding:0!important;border-radius:50%!important;flex:0 0 34px!important;line-height:1!important}' +
    'button.wt-icon-btn svg{width:15px!important;height:15px!important;display:block!important;pointer-events:none!important}' +
    '.wt-bar .wt-bar-step{width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important;padding:0!important;border-radius:50%!important;display:inline-flex!important;align-items:center!important;justify-content:center!important}' +
    '.wt-bar .wt-bar-step .wt-full{display:none!important}' +
    '.wt-bar .wt-bar-step .wt-short{display:inline!important;font-size:18px!important;line-height:1!important}' +
    'html.wt-nav-min button.wt-nav-restore.wt-pill-idle{opacity:0!important;pointer-events:none!important}' +
    'html.wt-nav-min button.wt-nav-restore:hover,html.wt-nav-min button.wt-nav-restore:focus-visible{opacity:1!important;pointer-events:auto!important}' +
    'html:not([data-theme="dark"]) .wt-nav-restore{background:rgba(255,255,255,0.88);color:#1e293b;border-color:rgba(100,116,139,0.35)}' +
    'html.wt-nav-min .wt-nav-restore{display:inline-flex!important}' +
    'figure,.figure,.diagram,.demo{box-sizing:border-box!important;max-width:100%!important;margin-left:0!important;margin-right:0!important}' +
    'figure,.figure{width:100%!important;margin-left:0!important;margin-right:0!important}' +
    'figure>svg,figure>img,.figure>svg,.figure>img,figure .mtd-svg,.figure .mtd-svg{max-width:100%;height:auto!important;margin-left:auto!important;margin-right:auto!important}' +
    /* Unfolded width, Ramin 2026-12-29 seed 16080: the 440px cap left
       every tool a narrow column centred in a wide prose page, empty
       space everywhere. Tools and figures now use 640px of the prose
       column at unfolded width, svg and canvas height still capped at
       480px so plots cannot grow huge, folded width unchanged. */
    '@media (min-width:641px){figure,.figure,.diagram,.demo{max-width:640px!important;margin-left:auto!important;margin-right:auto!important;width:100%!important}figure svg,.figure svg,.demo svg,.diagram svg,figure canvas,.demo canvas{max-width:100%!important;max-height:480px!important}}' +
    '@media(max-width:480px){.dt-dot,.wk-dot{width:20px!important;height:20px!important;min-width:20px!important;font-size:11px!important;font-weight:400!important;line-height:1!important}.dt-dots,.wk-dots{gap:4px!important;flex-wrap:wrap!important;justify-content:center!important;max-width:100%!important}.dt-ctrls,.wk-ctrls,.demo-ctrls,.ctrl-row{flex-wrap:wrap!important;justify-content:center!important;max-width:100%!important;gap:6px!important}}' +
    /* Generic overflow guard, root cause 2026-12-28. The rendered gate
       measured scrollWidth at 390 only, and body overflow-x clip masks
       that measurement, so clipped content passed every gate. Census of
       all 197 tutorials at 390 and 820, element rects against the
       viewport, found raw TeX slider labels widening the page on
       class-imbalance, data-augmentation, dropout, and
       l1-l2-regularization when KaTeX is slow or blocked, because flex
       children keep min-width auto and labels have no max-width. The
       guards below are shared, so every tutorial gets them: body
       border-box so max-width plus padding never exceeds the viewport
       and centers with both edges cut, every wide block capped at the
       column, flex and grid children allowed to shrink, and prose and
       labels wrapping instead of widening the page. Step dot circles
       keep their important fixed size from the shared rule above. */
    'html,body{overflow-x:clip!important}' +
    'body{box-sizing:border-box!important}' +
    '.eq-card,pre,table,img,svg,canvas,video{box-sizing:border-box!important;max-width:100%!important}' +
    'img,svg,canvas,video{height:auto!important}' +
    'figure,.figure,.diagram,.demo,.eq-card{min-width:0!important}' +
    '.demo *,.figure *,.diagram *{min-width:0}' +
    'p,li,h1,h2,h3,h4,figcaption,td,th,label{overflow-wrap:break-word}' +
    'label{max-width:100%}' +
    'var{white-space:normal!important;overflow-wrap:anywhere}' +
    '.eq-line var{white-space:nowrap!important;overflow-wrap:normal}' +
    '.fig-caption-note{font-weight:400!important}' +
    'figure figcaption,figure .caption,.figure figcaption,.figure .caption,figure [class*="legend"],.figure [class*="legend"],.demo [class*="legend"],.diagram [class*="legend"],.demo .demo-stats,.demo .readout,.demo .hint,.demo .playhint,.eq-legend,table caption{box-sizing:border-box!important;max-width:100%!important;padding-left:16px!important;padding-right:16px!important;overflow-wrap:break-word!important}' +
    'html:not([data-theme="dark"]) .katex [style*="#1e8449" i],html:not([data-theme="dark"]) .katex [style*="rgb(30, 132, 73)"]{color:#0F766E!important}' +
    'html:not([data-theme="dark"]) pre,html:not([data-theme="dark"]) pre code{background:#F6F8FA!important;color:#24292F!important;border-color:#D0D7DE!important}' +
    /* Python syntax colors, light theme. Local highlight.min.js below
       emits these hljs classes; no CDN is involved. */
    'pre code .hljs-keyword,pre code .hljs-doctag,pre code .hljs-meta .hljs-keyword,pre code .hljs-template-tag,pre code .hljs-type,pre code .hljs-variable.language_{color:#CF222E!important}' +
    'pre code .hljs-title,pre code .hljs-title.class_,pre code .hljs-title.function_{color:#8250DF!important}' +
    'pre code .hljs-string,pre code .hljs-regexp{color:#0A3069!important}' +
    'pre code .hljs-number,pre code .hljs-literal{color:#0550AE!important}' +
    'pre code .hljs-comment,pre code .hljs-quote{color:#6A737D!important;font-style:italic}' +
    'pre code .hljs-built_in,pre code .hljs-symbol{color:#953800!important}' +
    'pre code .hljs-attr,pre code .hljs-attribute,pre code .hljs-variable,pre code .hljs-template-variable{color:#953800!important}' +
    'pre code .hljs-name,pre code .hljs-selector-tag{color:#116329!important}' +
    'pre code .hljs-meta{color:#0550AE!important}' +
    'pre code .py-var{color:#0B5394!important}' +
    'pre code .py-attr{color:#116329!important}' +
    'pre code .py-mod{color:#953800!important}' +
    'pre code .py-call{color:#8250DF!important}' +
    'pre code .py-class{color:#267F99!important}' +
    'pre code .py-op{color:#CF222E!important}' +
    'pre code .py-punct{color:#57606A!important}' +
    /* Python syntax colors, dark theme. */
    'html[data-theme="dark"] pre code .hljs-keyword,html[data-theme="dark"] pre code .hljs-doctag,html[data-theme="dark"] pre code .hljs-meta .hljs-keyword,html[data-theme="dark"] pre code .hljs-template-tag,html[data-theme="dark"] pre code .hljs-type,html[data-theme="dark"] pre code .hljs-variable.language_{color:#FF7B72!important}' +
    'html[data-theme="dark"] pre code .hljs-title,html[data-theme="dark"] pre code .hljs-title.class_,html[data-theme="dark"] pre code .hljs-title.function_{color:#D2A8FF!important}' +
    'html[data-theme="dark"] pre code .hljs-string,html[data-theme="dark"] pre code .hljs-regexp{color:#A5D6FF!important}' +
    'html[data-theme="dark"] pre code .hljs-number,html[data-theme="dark"] pre code .hljs-literal{color:#79C0FF!important}' +
    'html[data-theme="dark"] pre code .hljs-comment,html[data-theme="dark"] pre code .hljs-quote{color:#8B949E!important;font-style:italic}' +
    'html[data-theme="dark"] pre code .hljs-built_in,html[data-theme="dark"] pre code .hljs-symbol{color:#FFA657!important}' +
    'html[data-theme="dark"] pre code .hljs-attr,html[data-theme="dark"] pre code .hljs-attribute,html[data-theme="dark"] pre code .hljs-variable,html[data-theme="dark"] pre code .hljs-template-variable{color:#FFA657!important}' +
    'html[data-theme="dark"] pre code .hljs-name,html[data-theme="dark"] pre code .hljs-selector-tag{color:#7EE787!important}' +
    'html[data-theme="dark"] pre code .hljs-meta{color:#79C0FF!important}' +
    'html[data-theme="dark"] pre code .py-var{color:#9CDCFE!important}' +
    'html[data-theme="dark"] pre code .py-attr{color:#7EE787!important}' +
    'html[data-theme="dark"] pre code .py-mod{color:#FFA657!important}' +
    'html[data-theme="dark"] pre code .py-call{color:#D2A8FF!important}' +
    'html[data-theme="dark"] pre code .py-class{color:#4EC9B0!important}' +
    'html[data-theme="dark"] pre code .py-op{color:#FF7B72!important}' +
    'html[data-theme="dark"] pre code .py-punct{color:#8B949E!important}';
  (document.head || document.documentElement).appendChild(chromeStyle);

  /* Syntax highlighting for every tutorial code block. Root cause of the
     one-color code Ramin saw: 189 pages carried the highlight.js CDN
     link and script tags inside page.css, where the browser treats them
     as CSS text and never runs them. The vendored local copy at the
     site root is loaded here instead, once, from the same origin, so
     no CDN failure can blank the colors. Highlighting only wraps code
     text in spans; band gutters (.cs-g) live outside the code element,
     dropdowns and markers are untouched, and text is preserved. */
  (function () {

    /* hljs Python grammar leaves identifiers, attributes, calls and
       operators uncolored, so most code read white and gray (Ramin
       screenshot 2026-12-25, SimCLR). Wrap only plain text nodes left
       outside hljs spans. Text content is preserved exactly. */
    function enrichPython(block) {
      var walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, null);
      var nodes = [], n;
      while ((n = walker.nextNode())) {
        var el = n.parentElement, plain = true;
        while (el && el !== block) {
          if (/(^|\s)(hljs-|py-)/.test(el.className || '')) { plain = false; break; }
          el = el.parentElement;
        }
        if (plain && /[A-Za-z_]|[+\-*\/%=<>&|!^~@]/.test(n.nodeValue)) nodes.push(n);
      }
      nodes.forEach(function (node) {
        var text = node.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
        var re = /([A-Za-z_]\w*)|(==|!=|<=|>=|\+=|-=|\*=|\/=|%=|\*\*|\/\/|->|:=|[+\-*\/%=<>&|!^~@])|([()\[\]{},:;.])/g;
        while ((m = re.exec(text))) {
          if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
          var cls = 'py-punct';
          if (m[2]) cls = 'py-op';
          else if (m[1]) {
            var before = text.slice(0, m.index).replace(/\s+$/, '');
            var after = text.slice(m.index + m[1].length);
            var prevDot = before.slice(-1) === '.' ||
              (!before && node.previousSibling && /\.\s*$/.test(node.previousSibling.textContent || ''));
            var nextCall = /^\s*\(/.test(after) ||
              (!after.trim() && node.nextSibling && /^\s*\(/.test(node.nextSibling.textContent || ''));
            var nextDot = /^\s*\./.test(after);
            var kwarg = /^\s*=(?!=)/.test(after);
            if (/^[A-Z]/.test(m[1])) cls = 'py-class';
            else if (nextCall) cls = 'py-call';
            else if (prevDot || kwarg) cls = 'py-attr';
            else if (nextDot) cls = 'py-mod';
            else cls = 'py-var';
          }
          var span = document.createElement('span');
          span.className = cls; span.textContent = m[0];
          frag.appendChild(span);
          last = m.index + m[0].length;
        }
        if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
        node.parentNode.replaceChild(frag, node);
      });
    }
    function runHighlight() {
      var blocks = document.querySelectorAll('pre code');
      for (var i = 0; i < blocks.length; i++) {
        if (window.hljs && !blocks[i].dataset.highlighted) {
          if (!/language-/.test(blocks[i].className || '')) blocks[i].classList.add('language-python');
          try { window.hljs.highlightElement(blocks[i]); } catch (e) { /* plain code stays readable */ }
          /* Fallback when hljs emits 0 spans on short identifier/call/assignment-only blocks */
          if (!blocks[i].querySelector('[class^="hljs-"], [class*=" hljs-"]')) {
            var raw = blocks[i].textContent || '';
            var esc = raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            if (/\b[A-Za-z_]\w*\s*\(/.test(raw)) {
              blocks[i].innerHTML = esc.replace(/\b([A-Za-z_]\w*)(?=\s*\()/g, '<span class="hljs-title function_">$1</span>');
            } else if (/\b[A-Za-z_]\w*\b/.test(raw)) {
              blocks[i].innerHTML = esc.replace(/\b([A-Za-z_]\w*)\b/g, '<span class="hljs-variable">$1</span>');
            }
          }
        }
        /* Always enrich plain Python identifiers/attrs/calls/classes/ops/punct even when
           a page-inline hljs.highlightAll() already set dataset.highlighted. */
        if (blocks[i].dataset.wtPyEnriched !== '1') {
          try { enrichPython(blocks[i]); blocks[i].dataset.wtPyEnriched = '1'; } catch (e) { /* hljs colors stay */ }
        }
      }
      /* Also enrich div-based Python code lines (e.g. torl .tl-line) */
      var divLines = document.querySelectorAll('.tl-line');
      for (var j = 0; j < divLines.length; j++) {
        if (divLines[j].dataset.wtPyEnriched !== '1') {
          try { enrichPython(divLines[j]); divLines[j].dataset.wtPyEnriched = '1'; } catch (e) {}
        }
      }
    }
    function whenReady() {
      if (window.hljs) { runHighlight(); return; }
      var s = document.createElement('script');
      s.src = href('highlight.min.js?v=20261224');
      s.async = true;
      s.onload = runHighlight;
      (document.head || document.documentElement).appendChild(s);
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', whenReady);
    } else {
      whenReady();
    }
    document.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest('.demo')) {
        setTimeout(runHighlight, 60);
      }
    });
    document.addEventListener('input', function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest('.demo')) {
        setTimeout(runHighlight, 60);
      }
    });
  })();

  function upgradeTutorialTopnav() {
    var navLinks = document.querySelector('.topnav .nav-links');
    if (navLinks && !navLinks.querySelector('a[href="cv.html"]')) {
      var tutLink = navLinks.querySelector('a[href*="tutorial.html"]');
      if (tutLink) tutLink.setAttribute('href', 'tutorial.html?view=gallery');
      var resLink = document.createElement('a');
      resLink.href = 'cv.html';
      resLink.textContent = 'Resume';
      if (tutLink && tutLink.nextSibling) navLinks.insertBefore(resLink, tutLink.nextSibling);
      else navLinks.appendChild(resLink);
    }
    var panelBody = document.querySelector('.topnav .nav-panel-body');
    if (panelBody && !panelBody.querySelector('a[href="cv.html"]')) {
      var pTut = panelBody.querySelector('a[href*="tutorial.html"]');
      if (pTut) pTut.setAttribute('href', 'tutorial.html?view=gallery');
      var pRes = document.createElement('a');
      pRes.className = 'panel-link';
      pRes.href = 'cv.html';
      pRes.textContent = 'Resume';
      if (pTut && pTut.nextSibling) panelBody.insertBefore(pRes, pTut.nextSibling);
      else panelBody.appendChild(pRes);
    }
    var navInner = document.querySelector('.topnav .nav-inner');
    if (navInner && !document.getElementById('tutThemeToggle')) {
      var tb = document.createElement('button');
      tb.type = 'button';
      tb.id = 'tutThemeToggle';
      tb.className = 'tut-theme-btn';
      tb.setAttribute('aria-label', 'Switch color theme');
      var SUN_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
      var MOON_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
      function syncTb() {
        var cur = document.documentElement.getAttribute('data-theme') || 'dark';
        tb.innerHTML = cur === 'dark' ? SUN_ICO : MOON_ICO;
        tb.setAttribute('aria-label', cur === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
        tb.setAttribute('title', cur === 'dark' ? 'Light theme' : 'Dark theme');
      }
      syncTb();
      tb.addEventListener('click', function () {
        var cur = document.documentElement.getAttribute('data-theme') || 'dark';
        var next = cur === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('site-theme', next); } catch (e) {}
        syncTb();
        colorUncoloredEquations();
        fixDarkModeInlineColors();
        try { window.dispatchEvent(new CustomEvent('site-theme-change', { detail: { theme: next } })); } catch (e) {}
      });
      var toggle = navInner.querySelector('.nav-toggle');
      if (toggle) navInner.insertBefore(tb, toggle);
      else navInner.appendChild(tb);
    }
  }

  /* Remap low-luminance inline colors (e.g. KaTeX \htmlStyle{color:#2c3e50} or inline #333/#555)
     to high-contrast dark-mode equivalents, restoring originals when switched to light mode. */
  var DARK_COLOR_MAP = {
    '#2c3e50': '#E6ECF4', '#1e293b': '#F2F4F7', '#334155': '#CBD5E1', '#475569': '#B8C4D4',
    '#1f618d': '#7CC4FA', '#1f6fa8': '#7CC4FA', '#1d4e89': '#8FB8FF', '#0056b3': '#93C5FD',
    '#1a6b3c': '#6EE7B7', '#148f77': '#5EEAD4', '#0f766e': '#5EEAD4', '#0e6b59': '#5EEAD4',
    '#c0392b': '#FCA5A5', '#b91c1c': '#FCA5A5', '#991b1b': '#FCA5A5', '#a93226': '#FCA5A5',
    '#8e44ad': '#D8B4FE', '#7d3c98': '#D8B4FE', '#6c3483': '#D8B4FE',
    '#a84300': '#FDBA74', '#a04000': '#FDBA74', '#ca6f1e': '#FDBA74', '#b45309': '#FDBA74', '#a3520f': '#FDBA74',
    '#333': '#E6ECF4', '#333333': '#E6ECF4', '#555': '#B8C4D4', '#555555': '#B8C4D4', '#666': '#B8C4D4', '#000': '#FFFFFF', '#000000': '#FFFFFF'
  };
  function parseRgb(str) {
    var m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/.exec(str || '');
    return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null;
  }
  function relLum(r, g, b) {
    var f = function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }
  function svgOnBrightShape(svg, cx, cy) {
    var svgr = svg.getBoundingClientRect();
    var shapes = svg.querySelectorAll('circle, rect, ellipse, polygon');
    for (var si = shapes.length - 1; si >= 0; si--) {
      var sh = shapes[si];
      var sr = sh.getBoundingClientRect();
      if (sr.width <= 0 || sr.height <= 0) continue;
      if (cx < sr.left || cx > sr.right || cy < sr.top || cy > sr.bottom) continue;
      if (sh.tagName.toLowerCase() === 'rect' && svgr.width > 0 && svgr.height > 0 &&
          sr.width > svgr.width * 0.85 && sr.height > svgr.height * 0.85) continue;
      var scs = getComputedStyle(sh);
      if (parseFloat(scs.opacity || '1') < 0.4) continue;
      if (!scs.fill || scs.fill === 'none') continue;
      var srgb = parseRgb(scs.fill);
      if (!srgb || srgb[3] < 0.4) continue;
      return relLum(srgb[0], srgb[1], srgb[2]) >= 0.28;
    }
    return false;
  }
  function fixAdaptiveDarkBoxes(isDark) {
    var els = document.querySelectorAll('svg[data-theme-svg="adaptive"] rect, figure div, .demo div, .diagram div');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var prop = el.tagName.toLowerCase() === 'rect' ? 'fill' : 'background-color';
      if (!isDark) {
        if (el.hasAttribute('data-orig-darkbox')) {
          var ov = el.getAttribute('data-orig-darkbox') || '';
          var oprio = el.getAttribute('data-orig-darkbox-prio') || '';
          el.style.removeProperty(prop);
          if (ov) el.style.setProperty(prop, ov, oprio);
          el.removeAttribute('data-orig-darkbox');
          el.removeAttribute('data-orig-darkbox-prio');
        }
        continue;
      }
      var rr = el.getBoundingClientRect();
      if (rr.width * rr.height < 400) continue;
      var rcs = getComputedStyle(el);
      if (parseFloat(rcs.opacity || '1') < 0.4) continue;
      var col = prop === 'fill' ? rcs.fill : rcs.backgroundColor;
      var rgb = parseRgb(col);
      if (!rgb || rgb[3] < 0.5) continue;
      var lum = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
      var spread = Math.max(rgb[0], rgb[1], rgb[2]) - Math.min(rgb[0], rgb[1], rgb[2]);
      if (lum > 0.72 && spread < 75) {
        if (!el.hasAttribute('data-orig-darkbox')) {
          el.setAttribute('data-orig-darkbox', el.style.getPropertyValue(prop) || '');
          el.setAttribute('data-orig-darkbox-prio', el.style.getPropertyPriority(prop) || '');
        }
        el.style.setProperty(prop, 'var(--fig-panel)', 'important');
      }
    }
    var stexts = document.querySelectorAll('svg[data-theme-svg="adaptive"] text, svg[data-theme-svg="adaptive"] tspan');
    for (var ti = 0; ti < stexts.length; ti++) {
      var tel = stexts[ti];
      if (!isDark) {
        if (tel.hasAttribute('data-orig-darksvgtext')) {
          var tv = tel.getAttribute('data-orig-darksvgtext') || '';
          var tprio = tel.getAttribute('data-orig-darksvgtext-prio') || '';
          tel.style.removeProperty('fill');
          if (tv) tel.style.setProperty('fill', tv, tprio);
          tel.removeAttribute('data-orig-darksvgtext');
          tel.removeAttribute('data-orig-darksvgtext-prio');
        }
        continue;
      }
      var tr = tel.getBoundingClientRect();
      if (tr.width <= 0 || tr.height <= 0) continue;
      if (!(tel.textContent || '').trim()) continue;
      var tcs = getComputedStyle(tel);
      if (tcs.display === 'none' || tcs.visibility === 'hidden') continue;
      if (parseFloat(tcs.opacity || '1') < 0.4) continue;
      var trgb = parseRgb(tcs.fill);
      if (!trgb || trgb[3] < 0.4) continue;
      if (relLum(trgb[0], trgb[1], trgb[2]) >= 0.22) continue;
      var tsvg = tel.closest('svg');
      if (tsvg && svgOnBrightShape(tsvg, tr.left + tr.width / 2, tr.top + tr.height / 2)) continue;
      var lr = trgb[0], lg = trgb[1], lb = trgb[2], guard = 0;
      while (relLum(lr, lg, lb) < 0.42 && guard++ < 12) {
        lr = Math.round(lr + (255 - lr) * 0.28);
        lg = Math.round(lg + (255 - lg) * 0.28);
        lb = Math.round(lb + (255 - lb) * 0.28);
      }
      if (!tel.hasAttribute('data-orig-darksvgtext')) {
        tel.setAttribute('data-orig-darksvgtext', tel.style.getPropertyValue('fill') || '');
        tel.setAttribute('data-orig-darksvgtext-prio', tel.style.getPropertyPriority('fill') || '');
      }
      tel.style.setProperty('fill', 'rgb(' + lr + ',' + lg + ',' + lb + ')', 'important');
    }
  }
  function fixDarkModeInlineColors() {
    var isDark = (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark';
    fixAdaptiveDarkBoxes(isDark);
    var els = document.querySelectorAll('main *, article *, section *, div, p, span, button, td, th, li');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest('svg, .canvas-wrap, canvas, .cs-n, .cs-g, .topnav')) continue;
      if (el.hasAttribute('data-orig-color') || el.style.color) {
        if (!el.hasAttribute('data-orig-color')) el.setAttribute('data-orig-color', el.style.color || '');
        if (!isDark) {
          var origC = el.getAttribute('data-orig-color') || '';
          el.style.removeProperty('color');
          if (origC) el.style.color = origC;
        } else {
          var orig = (el.getAttribute('data-orig-color') || '').trim().toLowerCase();
          if (DARK_COLOR_MAP[orig]) {
            el.style.color = DARK_COLOR_MAP[orig];
          } else if (orig) {
            var rgb = parseRgb(getComputedStyle(el).color);
            if (rgb && relLum(rgb[0], rgb[1], rgb[2]) < 0.22) {
              /* Lift dark inline color to crisp readable brightness while preserving hue */
              el.style.color = 'rgb(' + Math.min(255, rgb[0] + 125) + ',' + Math.min(255, rgb[1] + 125) + ',' + Math.min(255, rgb[2] + 135) + ')';
            }
          }
        }
      }
      var bgRgb = parseRgb(getComputedStyle(el).backgroundColor);
      if (!isDark) {
        if (el.hasAttribute('data-orig-bg')) el.style.backgroundColor = el.getAttribute('data-orig-bg');
      } else if (bgRgb && bgRgb[3] > 0.5 && relLum(bgRgb[0], bgRgb[1], bgRgb[2]) > 0.65) {
        if (!el.hasAttribute('data-orig-bg')) el.setAttribute('data-orig-bg', el.style.backgroundColor || '');
        if (!el.hasAttribute('data-orig-color')) el.setAttribute('data-orig-color', el.style.color || '');
        el.style.setProperty('background-color', '#141922', 'important');
        el.style.setProperty('color', '#E6ECF4', 'important');
      }
    }
    /* Whole class root fix, Ramin 2026-12-24 blue dark font on dark in
       Backpropagation Figure 3. The map above only remapped inline style
       colors, so page.css class colors such as .readout and .bp-hint at
       #2c3e50 stayed dark blue on the dark panel. Measure computed
       contrast for every text bearing element against its effective
       background and lift the text, or deepen a colored chip background
       behind light text, until it reaches 4.5 to 1. Originals restore
       in light theme through data-orig-color and data-orig-bg. */
    if (isDark) {
      var ratio = function (a, b) {
        var la = relLum(a[0], a[1], a[2]), lb = relLum(b[0], b[1], b[2]);
        return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
      };
      var mix = function (c, target, f) {
        return [0, 1, 2].map(function (k) { return Math.round(c[k] + (target - c[k]) * f); });
      };
      var textEls = document.querySelectorAll('body *');
      for (var j = 0; j < textEls.length; j++) {
        var te = textEls[j];
        if (te.closest('svg, canvas, pre, script, style, .cs-n, .cs-g, .sr-only')) continue;
        var hasText = false;
        for (var n = 0; n < te.childNodes.length; n++) {
          if (te.childNodes[n].nodeType === 3 && te.childNodes[n].textContent.trim()) { hasText = true; break; }
        }
        if (!hasText) continue;
        var cs = getComputedStyle(te);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        var fg = parseRgb(cs.color);
        if (!fg) continue;
        var ownBg = parseRgb(cs.backgroundColor);
        var stack = [], node = te;
        while (node) {
          var c = parseRgb(getComputedStyle(node).backgroundColor);
          if (c && c[3] > 0) stack.push(c);
          node = node.parentElement;
        }
        var bg = [8, 9, 12];
        for (var s = stack.length - 1; s >= 0; s--) {
          bg = [0, 1, 2].map(function (k) { return Math.round(stack[s][k] * stack[s][3] + bg[k] * (1 - stack[s][3])); });
        }
        var need = te.closest('.katex, var, .mvar') ? 7 : 4.5;
        if (ratio(fg, bg) >= 4.5 && ratio(fg, bg) >= need) continue;
        var nf = fg.slice(0, 3), nb = bg.slice(0, 3), guard = 0;
        if (relLum(fg[0], fg[1], fg[2]) > relLum(bg[0], bg[1], bg[2]) && ownBg && ownBg[3] >= 0.99) {
          while (ratio(nf, nb) < need && guard++ < 12) nb = mix(nb, 0, 0.22);
          if (!te.hasAttribute('data-orig-bg')) te.setAttribute('data-orig-bg', te.style.backgroundColor || '');
          te.style.setProperty('background-color', 'rgb(' + nb.join(',') + ')', 'important');
          bg = nb;
        }
        if (ratio(nf, bg) < need) {
          var target = relLum(bg[0], bg[1], bg[2]) < 0.18 ? 255 : 0;
          guard = 0;
          while (ratio(nf, bg) < need && guard++ < 16) nf = mix(nf, target, 0.28);
          if (!te.hasAttribute('data-orig-color')) te.setAttribute('data-orig-color', te.style.color || '');
          te.style.setProperty('color', 'rgb(' + nf.join(',') + ')', 'important');
        }
      }
    } else {
      var restore = document.querySelectorAll('[data-orig-color], [data-orig-bg]');
      for (var r = 0; r < restore.length; r++) {
        if (restore[r].hasAttribute('data-orig-color')) {
          restore[r].style.removeProperty('color');
          var rc = restore[r].getAttribute('data-orig-color');
          if (rc) restore[r].style.color = rc;
        }
        if (restore[r].hasAttribute('data-orig-bg')) restore[r].style.backgroundColor = restore[r].getAttribute('data-orig-bg');
      }
      /* Light-mode equation contrast guard: darken pastel dark-first hexes (e.g. #cb9673, #b894c6, #8b959f) to >= 5:1 on light cards */
      var eqCols = document.querySelectorAll('.katex [style*="color"], .eq-line [style*="color"], .eq-card [style*="color"]');
      var lBg = relLum(248, 250, 252);
      for (var q = 0; q < eqCols.length; q++) {
        var eqEl = eqCols[q];
        if (eqEl.closest('svg, canvas')) continue;
        var lrgb = parseRgb(getComputedStyle(eqEl).color);
        if (!lrgb) continue;
        var lCr = (Math.max(relLum(lrgb[0], lrgb[1], lrgb[2]), lBg) + 0.05) / (Math.min(relLum(lrgb[0], lrgb[1], lrgb[2]), lBg) + 0.05);
        if (lCr < 4.8) {
          for (var lf = 0.2; lf <= 1.01; lf += 0.1) {
            var dc = [
              Math.round(lrgb[0] + (15 - lrgb[0]) * Math.min(1, lf)),
              Math.round(lrgb[1] + (23 - lrgb[1]) * Math.min(1, lf)),
              Math.round(lrgb[2] + (42 - lrgb[2]) * Math.min(1, lf))
            ];
            var dCr = (Math.max(relLum(dc[0], dc[1], dc[2]), lBg) + 0.05) / (Math.min(relLum(dc[0], dc[1], dc[2]), lBg) + 0.05);
            if (dCr >= 5.0 || lf >= 0.99) {
              eqEl.style.setProperty('color', 'rgb(' + dc[0] + ',' + dc[1] + ',' + dc[2] + ')', 'important');
              break;
            }
          }
        }
      }
    }

  }

  function chromeToggle(labelText, expanded, onToggle) {
    var b = document.createElement('button');
    b.setAttribute('type', 'button');
    b.setAttribute('class', 'chrome-toggle');
    b.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    b.appendChild(document.createTextNode(labelText + ' '));
    var caret = document.createElement('span');
    caret.setAttribute('class', 'caret');
    caret.setAttribute('aria-hidden', 'true');
    caret.appendChild(document.createTextNode('\u25BE'));
    b.appendChild(caret);
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      onToggle(open);
    });
    return b;
  }


  /* SVG box text fit, Ramin 2026-12-24: a subtitle wider than its box
     spills over the border. Shrink only text centered inside a short
     rect in the same group until it fits inside that rect. */
  function fitSvgBoxText() {
    var texts = document.querySelectorAll('svg text');
    for (var i = 0; i < texts.length; i++) {
      var t = texts[i];
      if (!t.textContent.trim()) continue;
      var g = t.parentNode;
      if (!g || !g.querySelectorAll) continue;
      var svg = t.closest('svg');
      var cur0 = parseFloat(getComputedStyle(t).fontSize) || 14;
      if (!t.hasAttribute('data-orig-font-size')) t.setAttribute('data-orig-font-size', cur0);
      var orig0 = parseFloat(t.getAttribute('data-orig-font-size'));
      var vb = svg && svg.viewBox && svg.viewBox.baseVal;
      var scale = vb && vb.width ? svg.getBoundingClientRect().width / vb.width : 1;
      var cap = scale > 0 ? 17 / scale : orig0;
      var minPx = scale > 0 ? (9 / scale) : 9;
      if (orig0 > cap && cap < cur0) t.style.setProperty('font-size', Math.max(minPx, Math.floor(cap * 10) / 10) + 'px', 'important');
      var tb;
      try { tb = t.getBBox(); } catch (e) { continue; }
      if (!tb.width) continue;
      var cx = tb.x + tb.width / 2, cy = tb.y + tb.height / 2;
      var rects = g.querySelectorAll(':scope > rect');
      if (!rects.length && svg) rects = svg.querySelectorAll('rect');
      var best = null;
      for (var r = 0; r < rects.length; r++) {
        var rb;
        try { rb = rects[r].getBBox(); } catch (e) { continue; }
        if (rb.width > 40 && rb.height > 12 && rb.height <= 160 && cx >= rb.x && cx <= rb.x + rb.width && cy >= rb.y && cy <= rb.y + rb.height) {
          if (!best || rb.width < best.rw) best = { rw: rb.width, rh: rb.height };
        }
      }
      if (!best) continue;
      var cur = parseFloat(getComputedStyle(t).fontSize) || 14;
      if (tb.width > best.rw - 20) {
        var next = Math.max(minPx, Math.floor(cur * (best.rw - 20) / tb.width * 10) / 10);
        if (next < cur) t.style.setProperty('font-size', next + 'px', 'important');
      }
    }
  }

  /* Color uncolored KaTeX equations consistently per card (closes the 211/1825
     uncolored .eq-line gap site-wide without disturbing hand-colored equations). */
  function colorUncoloredEquations() {
    var isDark = (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark';
    var pal = isDark
      ? ['#8FB8FF', '#FBBF24', '#5EEAD4', '#C4B5FD', '#FDA4AF']
      : ['#1D4E89', '#B45309', '#0F766E', '#6D28D9', '#BE123C'];
    function isMonoGrey(elNode) {
      var rgb = parseRgb(getComputedStyle(elNode).color);
      if (!rgb) return true;
      return (Math.max(rgb[0], rgb[1], rgb[2]) - Math.min(rgb[0], rgb[1], rgb[2])) < 25;
    }
    function paintLines(lines) {
      var symMap = {}, symIdx = 0;
      for (var li = 0; li < lines.length; li++) {
        var k = lines[li].querySelector('.katex');
        if (!k) continue;
        var colNodes = k.querySelectorAll('[style*="color"], .eqt');
        var hasChromatic = false;
        for (var ci0 = 0; ci0 < colNodes.length; ci0++) {
          if (!isMonoGrey(colNodes[ci0])) { hasChromatic = true; break; }
        }
        var syms = k.querySelectorAll('.mord.mathnormal, .mord.mathit, .mord.mathcal, .mord.text');
        for (var si = 0; si < syms.length; si++) {
          var s = syms[si];
          var isTextWord = s.classList.contains('text');
          if (!isTextWord && s.children.length) continue;
          if (hasChromatic) {
            var anc = s.closest('[style*="color"]');
            if (anc && anc !== s && !anc.hasAttribute('data-wt-eq-col')) continue;
            if (s.style.color && !s.hasAttribute('data-wt-eq-col')) continue;
          }
          var key = (s.textContent || '').trim();
          var maxLen = isTextWord ? 18 : 5;
          if (!key || key.length > maxLen || /^\d+$/.test(key)) continue;
          if (!symMap[key]) { symMap[key] = pal[symIdx % pal.length]; symIdx++; }
          s.setAttribute('data-wt-eq-col', '1');
          s.style.setProperty('color', symMap[key], 'important');
        }
      }
    }
    var cards = document.querySelectorAll('.eq-card');
    for (var ci = 0; ci < cards.length; ci++) paintLines(cards[ci].querySelectorAll('.eq-line'));
    var standalone = [];
    var allLines = document.querySelectorAll('.eq-line');
    for (var ai = 0; ai < allLines.length; ai++) {
      if (!allLines[ai].closest('.eq-card')) standalone.push(allLines[ai]);
    }
    if (standalone.length) paintLines(standalone);
  }

  /* Actual dropdown names, Ramin 2026-12-25: never Line N, Step N, or
     Part N. A named data-equation slug wins, else the first sentence of
     the intuition note names what the equation does. */
  function eqDropLabel(line, partsForLine) {
    var label = line.getAttribute('data-label');
    if (label && !/^(Line|Step|Part) \d+$/.test(label.trim())) return label.trim();
    var eq = line.getAttribute('data-equation') || '';
    if (eq && !/^(line|step|part)\d+$/.test(eq)) {
      var words = eq.replace(/[-_]+/g, ' ').trim();
      return words.charAt(0).toUpperCase() + words.slice(1);
    }
    var part = null;
    for (var i = 0; i < partsForLine.length; i++) {
      if (partsForLine[i].getAttribute('data-part') === 'intuition') { part = partsForLine[i]; break; }
    }
    if (!part && partsForLine.length) part = partsForLine[0];
    if (part) {
      var clone = part.cloneNode(true);
      var junk = clone.querySelectorAll('.eq-why-ln, script, style');
      for (var j = 0; j < junk.length; j++) junk[j].remove();
      var vars = clone.querySelectorAll('var');
      for (var vj = 0; vj < vars.length; vj++) {
        if (!vars[vj].classList.contains('term')) {
          var vt = (vars[vj].textContent || '').trim();
          /* Remove raw LaTeX/symbol vars only, keep readable words/numbers like 1, 10, critic */
          if (!vt || /\\/.test(vt)) vars[vj].remove();
          else if (/^[A-Za-z]$/.test(vt)) vars[vj].remove();
        }
      }
      var kNodes = clone.querySelectorAll('.katex');
      for (var kj = 0; kj < kNodes.length; kj++) {
        var kt = (kNodes[kj].querySelector('.katex-mathml annotation') || {}).textContent || '';
        if (!/^\d+$/.test(kt.trim())) kNodes[kj].remove();
        else kNodes[kj].replaceWith(document.createTextNode(kt.trim()));
      }
      var text = (clone.textContent || '').replace(/\s+/g, ' ').trim();
      text = text.replace(/^(Line|Step|Part) \d+\s*/, '');
      text = text.replace(/^(Intuition|Mathematics|Example)\.\s*/, '');
      var sentence = text.split(/\.\s+(?=[A-Z])/)[0].replace(/\.$/, '').trim();
      sentence = sentence.replace(/^This line\s+/i, '').replace(/^This equation\s+/i, '');
      sentence = sentence.replace(/,\s*so\s+.*$/, '');
      if (sentence.length > 48) {
        var cSep = sentence.match(/^([^:,;—–]{10,48})[:—–,]/);
        if (cSep) sentence = cSep[1].trim();
      }
      if (sentence.length > 52) {
        sentence = sentence.slice(0, 52);
        var spIdx = sentence.lastIndexOf(' ');
        if (spIdx > 12) sentence = sentence.slice(0, spIdx);
      }
      var stopRe = /\s+(?:the|a|an|of|to|in|on|for|with|and|or|by|as|at|is|are|was|were|from|that|which|into|its|their|this|these|those|be|been|has|have|had|no|not|each|one|two|all|so|but|if|when|where|how|still|just|only)$/i;
      while (stopRe.test(sentence) && sentence.split(/\s+/).length > 2) {
        sentence = sentence.replace(stopRe, '').replace(/[,;:]+$/, '').trim();
      }
      sentence = sentence.replace(/[,;:]+$/, '').trim();
      if (sentence.length >= 8) return sentence.charAt(0).toUpperCase() + sentence.slice(1);
    }
    return 'Equation explanation';
  }

  function splitEqDrops() {
    var drops = document.querySelectorAll('.eq-drop');
    for (var i = 0; i < drops.length; i++) {
      var drop = drops[i];
      if (drop.hasAttribute('data-eq-split')) continue;
      var lines = drop.querySelectorAll(':scope > .eq-line');
      var body = drop.querySelector(':scope > .eq-drop-body');
      if (lines.length < 2 || !body) continue;
      var parts = body.querySelectorAll(':scope > .eq-why-part, :scope > .eq-why');
      drop.setAttribute('data-eq-split', '1');
      var card = drop.closest('.eq-card');
      var cardId = card && card.id ? card.id : '';
      /* Parts without data-eqline arrive in line order, grouped evenly. */
      var perLine = Math.max(1, Math.ceil(parts.length / lines.length));
      for (var li = 0; li < lines.length; li++) {
        var line = lines[li];
        var eq = line.getAttribute('data-equation') || ('line' + (li + 1));
        var targetEqLine = line.getAttribute('data-eqline');
        var mine = [];
        for (var pi = 0; pi < parts.length; pi++) {
          var pv = parts[pi].getAttribute('data-eqline');
          if (pv !== null && targetEqLine !== null) {
            if (pv === targetEqLine) mine.push(parts[pi]);
          } else if (pv === null && Math.floor(pi / perLine) === li) {
            mine.push(parts[pi]);
          }
        }
        var nd = document.createElement('div');
        nd.className = 'eq-drop';
        nd.setAttribute('data-equation', eq);
        nd.setAttribute('data-eq-split', '1');
        if (cardId) nd.id = cardId + '-' + eq + '-drop';
        var nh = document.createElement('button');
        nh.type = 'button';
        nh.className = 'eq-drop-head';
        nh.setAttribute('aria-expanded', 'false');
        var lineLabel = eqDropLabel(line, mine);
        nh.setAttribute('aria-label', 'Toggle ' + lineLabel + ' notes');
        nh.textContent = lineLabel;
        var nb = document.createElement('div');
        nb.className = 'eq-drop-body';
        for (var mi = 0; mi < mine.length; mi++) nb.appendChild(mine[mi]);
        nd.appendChild(line);
        if (nb.childNodes.length) {
          nd.appendChild(nh);
          nd.appendChild(nb);
        }
        drop.parentNode.insertBefore(nd, drop);
      }
      drop.remove();
    }
    /* Single equation drops with an empty or meaningless head get the
       same actual name instead of a bare Explanation. */
    var singles = document.querySelectorAll('.eq-drop');
    for (var s = 0; s < singles.length; s++) {
      var head = singles[s].querySelector(':scope > .eq-drop-head');
      if (!head) continue;
      var current = (head.textContent || '').trim();
      if (current && !/^(Line|Step|Part) \d+$/.test(current)) continue;
      var sline = singles[s].querySelector(':scope > .eq-line');
      var sbody = singles[s].querySelector(':scope > .eq-drop-body');
      var sparts = sbody ? sbody.querySelectorAll(':scope > .eq-why-part, :scope > .eq-why') : [];
      if (sline) head.textContent = eqDropLabel(sline, sparts);
    }
  }


  /* Tool font floor, Ramin 2026-12-24 rl-alignment white reply boxes
     pale invisible text and bad tiny fonts: tool cards shrink to .66em
     on phones. Floor direct tool text at 12px, KaTeX excluded. */
  function floorToolFonts() {
    var els = document.querySelectorAll('.demo *, figure .demo *, .intro-tool *');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest('svg, canvas, .katex, script, style')) continue;
      var hasText = false;
      for (var n = 0; n < el.childNodes.length; n++) {
        if (el.childNodes[n].nodeType === 3 && el.childNodes[n].textContent.trim()) { hasText = true; break; }
      }
      if (!hasText) continue;
      var fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs && fs < 12) el.style.fontSize = '12px';
    }
  }

  /* Actual names on equation dropdowns, Ramin 2026-12-25: 334 of 1300
     .eq-drop-head buttons ship empty and fall back to generic
     "Explanation". Fill only empty heads from the card's own .eq-what
     sentence (the equation's actual name), never overwrite a real label
     and never invent Line N. */
  function labelEmptyEqDrops() {
    var heads = document.querySelectorAll('.eq-drop-head');
    for (var i = 0; i < heads.length; i++) {
      var head = heads[i];
      if ((head.textContent || '').trim()) continue;
      var drop = head.closest ? head.closest('.eq-drop') : null;
      var card = drop && drop.closest ? drop.closest('.eq-card') : null;
      var what = card ? card.querySelector('.eq-what') : null;
      var name = what ? (what.textContent || '').replace(/\s+/g, ' ').trim() : '';
      name = name.replace(/^Equation\s+\d+[.:]?\s*/i, '');
      var cut = name.search(/[.!?]\s/);
      if (cut > 12) name = name.slice(0, cut);
      if (name.length > 72) name = name.slice(0, 71).replace(/\s+\S*$/, '');
      if (!name) continue;
      head.textContent = name;
      head.setAttribute('aria-label', 'Toggle explanation: ' + name);
    }
  }

  /* ICON-CTRL-1: Replace verbose transport text buttons (Prev/Next/Back/Step/Play/Pause/Stop/Reset)
     across all 209 interactive tutorials with uniform circular SVG icon-only buttons, preserving
     accessible aria-label/title and syncing dynamic Play<->Pause text updates from local scripts. */
  var WT_TRANSPORT_ICONS = {
    prev:  { label: 'Previous', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>' },
    next:  { label: 'Next',     svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>' },
    step:  { label: 'Step',     svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 4 15 12 5 20 5 4" fill="currentColor" stroke="none"/><line x1="19" y1="5" x2="19" y2="19"/></svg>' },
    play:  { label: 'Play',     svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>' },
    pause: { label: 'Pause',    svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>' },
    stop:  { label: 'Stop',     svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="1.5"/></svg>' },
    reset: { label: 'Reset',    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>' }
  };
  function matchTransportKind(rawText) {
    var t = String(rawText || '').replace(/\s+/g, ' ').trim();
    if (!t || t.length > 20) return null;
    if (/^(?:\u2190\s*)?(?:prev(?:ious)?(?:\s+step)?|back|step\s+back|\u25c0|\u25c4|\u2039|\u2190)$/i.test(t)) return 'prev';
    if (/^(?:next(?:\s+step)?|step\s+forward|\u25b6|\u25ba|\u203a|\u2192)(?:\s*\u2192)?$/i.test(t)) return 'next';
    if (/^step$/i.test(t)) return 'step';
    if (/^(?:play|resume)$/i.test(t)) return 'play';
    if (/^pause$/i.test(t)) return 'pause';
    if (/^stop$/i.test(t)) return 'stop';
    if (/^(?:reset|replay|restart|clear)$/i.test(t)) return 'reset';
    return null;
  }
  function applyTransportIcon(btn, kind, rawText) {
    var spec = WT_TRANSPORT_ICONS[kind];
    if (!spec) return;
    btn.__wtIconBusy = true;
    try {
      var cleanRaw = String(rawText || '').replace(/[\u2190\u2192\u25c0\u25b6\u25c4\u25ba\u2039\u203a]/g, '').replace(/\s+/g, ' ').trim();
      var label = cleanRaw || spec.label;
      if (!btn.getAttribute('aria-label') || /^(?:play|pause|stop|resume|replay|reset|prev|previous|next|back|step)/i.test(btn.getAttribute('aria-label') || '')) {
        btn.setAttribute('aria-label', label);
      }
      btn.setAttribute('title', label);
      btn.setAttribute('data-wt-icon', kind);
      btn.classList.add('wt-icon-btn');
      btn.classList.remove('wt-label-pill');
      btn.style.setProperty('width', '34px', 'important');
      btn.style.setProperty('height', '34px', 'important');
      btn.style.setProperty('min-width', '34px', 'important');
      btn.style.setProperty('min-height', '34px', 'important');
      btn.style.setProperty('padding', '0', 'important');
      btn.style.setProperty('border-radius', '50%', 'important');
      btn.innerHTML = spec.svg;
    } finally {
      btn.__wtIconBusy = false;
    }
  }
  function enhanceIconTransportButtons() {
    var btns = document.querySelectorAll('.demo button, figure button, .figure button, .diagram button, .demo-controls button, .st-controls button, .btn-row button, .demo-btnrow button, .demo-buttons button, .controls button, .ctrl button, .tool-row button, .walk-ctrl button, .fa-ctl button, .mu-ctl button');
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      if (btn.closest('.topnav, nav, .wt-bar, .wt-sheet, .pc-row')) continue;
      if (btn.classList.contains('eq-drop-head') || btn.classList.contains('fig-drop-head') || btn.classList.contains('code-drop-head') || btn.classList.contains('ref-drop-head') || btn.classList.contains('tbl-drop-head') || btn.classList.contains('chrome-toggle')) continue;
      if (btn.querySelector('svg') && btn.classList.contains('wt-icon-btn')) continue;
      if (btn.querySelector('svg') && !btn.classList.contains('wt-icon-btn')) continue;
      var raw = (btn.textContent || '').trim();
      var kind = matchTransportKind(raw);
      if (!kind) continue;
      applyTransportIcon(btn, kind, raw);
      if (!btn.__wtIconObs && window.MutationObserver) {
        btn.__wtIconObs = true;
        (function (b) {
          new MutationObserver(function () {
            if (b.__wtIconBusy) return;
            if (b.querySelector('svg')) return;
            var nt = (b.textContent || '').trim();
            var nk = matchTransportKind(nt);
            if (nk) applyTransportIcon(b, nk, nt);
          }).observe(b, { childList: true, characterData: true, subtree: true });
        })(btn);
      }
    }
  }

  function setupChromeDropdowns() {
    splitEqDrops();
    labelEmptyEqDrops();
    upgradeTutorialTopnav();
    enhanceIconTransportButtons();
    fixDarkModeInlineColors();
    fitSvgBoxText();
    floorToolFonts();
    colorUncoloredEquations();
    /* Re-apply tool dark contrast, SVG fit, and font floor on dynamic updates
       using rAF coalescing (eliminating 120ms white flashes) and watching
       attribute/class toggles as well as childList mutations. */
    if (!window.__wtToolFixObserver && window.MutationObserver) {
      window.__wtToolFixObserver = true;
      var pendingRaf = 0;
      var inFix = false;
      function scheduleToolFix() {
        if (inFix || pendingRaf) return;
        pendingRaf = requestAnimationFrame(function () {
          pendingRaf = 0;
          inFix = true;
          try {
            enhanceIconTransportButtons();
            fixDarkModeInlineColors();
            fitSvgBoxText();
            floorToolFonts();
            colorUncoloredEquations();
          } finally {
            setTimeout(function () { inFix = false; }, 32);
          }
        });
      }
      new MutationObserver(function (muts) {
        if (inFix) return;
        for (var mi = 0; mi < muts.length; mi++) {
          if (muts[mi].addedNodes.length || muts[mi].type === 'attributes') {
            scheduleToolFix();
            break;
          }
        }
      }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }
    window.addEventListener('site-theme-change', colorUncoloredEquations);
    setTimeout(fitSvgBoxText, 500);
    setTimeout(fitSvgBoxText, 1600);
    setTimeout(colorUncoloredEquations, 800);
    setTimeout(colorUncoloredEquations, 2400);
    setTimeout(fixDarkModeInlineColors, 500);
    setTimeout(fixDarkModeInlineColors, 1400);
    setTimeout(fixDarkModeInlineColors, 3200);
    window.addEventListener('load', function () {
      setTimeout(function () {
        fixAdaptiveDarkBoxes((document.documentElement.getAttribute('data-theme') || 'dark') === 'dark');
      }, 350);
    });
    var i, nav, label, btn, strip, tabLabel, prev;
    /* "Before you start" pills: dropdown, always defaults to minimized,
       even when the page ships the nav with an open class. */
    var prereqs = document.querySelectorAll('nav.prereq');
    for (i = 0; i < prereqs.length; i++) {
      nav = prereqs[i];
      if (nav.getAttribute('data-chrome') === 'done') continue;
      nav.setAttribute('data-chrome', 'done');
      label = nav.querySelector('.prereq-label');
      if (!label) { nav.classList.add('open'); continue; }
      nav.classList.remove('open');
      btn = chromeToggle(label.textContent.replace(/\s+/g, ' ').trim(), false, (function (n) {
        return function (open) { if (open) { n.classList.add('open'); } else { n.classList.remove('open'); } };
      })(nav));
      label.parentNode.replaceChild(btn, label);
    }
    /* Sub-section navigation: dropdown, defaults to minimized on every
       page. Label may sit beside the strip, inside it as a plain span,
       or be missing entirely. There is no fail-open path: a strip with
       pills always gets a closed toggle, so contents never ships as an
       expanded pill wall (Ramin 2026-12-28, Glimmer seed). */
    var strips = document.querySelectorAll('.tab-strip');
    for (i = 0; i < strips.length; i++) {
      strip = strips[i];
      if (strip.getAttribute('data-chrome') === 'done') continue;
      if (!strip.querySelector('a')) continue;
      strip.setAttribute('data-chrome', 'done');
      tabLabel = null;
      if (strip.getAttribute('aria-labelledby')) {
        tabLabel = document.getElementById(strip.getAttribute('aria-labelledby'));
      }
      if (!tabLabel) {
        prev = strip.previousElementSibling;
        if (prev && (' ' + (prev.getAttribute('class') || '') + ' ').indexOf(' tabs-label ') >= 0) tabLabel = prev;
      }
      if (!tabLabel) {
        var first = strip.firstElementChild;
        if (first && first.tagName !== 'A' &&
            /^(on this page|contents)$/i.test(first.textContent.replace(/\s+/g, ' ').trim())) {
          tabLabel = first;
        }
      }
      strip.classList.remove('chrome-open');
      strip.classList.remove('open');
      strip.classList.add('collapsed');
      if (!strip.id) strip.id = 'contents-strip-' + i;
      btn = chromeToggle((tabLabel ? tabLabel.textContent.replace(/\s+/g, ' ').trim() : '') || 'On this page', false, (function (s) {
        return function (open) {
          if (open) { s.classList.add('chrome-open'); s.classList.remove('collapsed'); }
          else { s.classList.remove('chrome-open'); s.classList.add('collapsed'); }
        };
      })(strip));
      btn.setAttribute('aria-controls', strip.id);
      if (tabLabel && tabLabel.parentNode && tabLabel.parentNode !== strip) {
        tabLabel.parentNode.replaceChild(btn, tabLabel);
      } else {
        if (tabLabel && tabLabel.parentNode === strip) strip.removeChild(tabLabel);
        strip.parentNode.insertBefore(btn, strip);
      }
      (function (s, b) {
        function closeContents() {
          s.classList.remove('chrome-open');
          s.classList.add('collapsed');
          b.setAttribute('aria-expanded', 'false');
        }
        s.addEventListener('click', function (ev) {
          if (ev.target && ev.target.closest && ev.target.closest('a')) closeContents();
        });
        function onEscape(ev) {
          if (ev.key === 'Escape' && b.getAttribute('aria-expanded') === 'true') {
            closeContents();
            b.focus();
          }
        }
        b.addEventListener('keydown', onEscape);
        s.addEventListener('keydown', onEscape);
      })(strip, btn);
    }
    /* Accessible skip-to-content link in shared chrome for every page lacking one. */
    if (!document.querySelector('a.skip-link, a[href="#main-content"], a[href="#main"]')) {
      var mainTarget = document.querySelector('main, article, .container, h1');
      if (mainTarget) {
        if (!mainTarget.id) mainTarget.id = 'main-content';
        if (!mainTarget.hasAttribute('tabindex')) mainTarget.setAttribute('tabindex', '-1');
        var skip = document.createElement('a');
        skip.className = 'skip-link';
        skip.href = '#' + mainTarget.id;
        skip.textContent = 'Skip to main content';
        if (document.body) document.body.insertBefore(skip, document.body.firstChild);
      }
    }
  }

  /* Category-colored important technical words, whole class.
     Pages with hand-tagged var.term keep them. Every page also gets the
     known technical terms, model and technique names, and acronyms colored whole by category, names case-sensitive so common words stay plain:
     model blue, training amber, data teal, math violet, measure rose.
     Not bold, no box, readable in dark and light. Code, headings, links,
     figures, tables, references and buttons are never touched. */
  function colorImportantTerms() {
    try {
      var CATS = {
        model: ['residual connection','shortcut connection','skip connection','residual block','bottleneck block','identity mapping','feature map','convolutional network','neural network','transformer block','attention head','self-attention','cross-attention','multi-head attention','flash attention','positional encoding','token embedding','rectified linear unit','layer normalization','batch normalization','group normalization','rms norm','weight matrix','hidden layer','output layer','input layer','policy network','value network','reward model','feedback model','value head','q-table','q-function','q-value','value function','replay buffer','target network','world model','latent space','generative model','diffusion model','mixture of experts','decision tree','random forest','support vector','kernel trick','principal component','kv cache','policy gradient','deterministic actor','soft actor-critic','continuous action','preference model','image encoder','text encoder','language model','large language model','vision transformer','vision encoder','contrastive learning','masked language modeling','next-token prediction','chain of thought','retrieval-augmented generation','state space model','linear attention','sliding window attention','grouped-query attention','multi-head latent attention','speculative decoding','knowledge distillation','transformer','attention','encoder','decoder','embedding','tokenizer','adapter','logits','softmax','convolution','pooling','dropout','backpropagation','quantization','distillation','inference','sampling','decoding','retrieval'],
        training: ['gradient descent','stochastic gradient descent','step size','weight decay','loss function','cross-entropy','cross entropy','mean squared error','training set','validation set','test set','mini-batch','batch size','fine-tuning','fine tuning','pre-training','discount factor','epsilon-greedy','temporal difference','td error','update rule','vanishing gradient','exploding gradient','data augmentation','label smoothing','early stopping','kl penalty','entropy bonus','importance ratio','mode collapse','nash equilibrium','beam search','nucleus sampling','exploration noise','soft update','expected return','gradient norm','slow copy','target copy','reward hacking','clipped objective','human feedback','ai feedback','catastrophic forgetting','instruction tuning','supervised fine-tuning','reinforcement learning','imitation learning','transfer learning','self-supervised learning','zero-shot','few-shot','gradient checkpointing','mixed precision','data parallelism','tensor parallelism','pipeline parallelism','overfitting','underfitting','regularization','gradient','optimizer','epoch','rollout','trajectory'],
        data: ['training data','data distribution','context window','tool call','dataset','corpus','benchmark','vocabulary','training example','validation data','test data'],
        math: ['probability distribution','log-likelihood','kl divergence','standard deviation','sample mean','arithmetic mean','dot product','cosine similarity','linear algebra','bayes rule','eigen decomposition','singular value','bradley-terry','eigenvalue','eigenvector','covariance','variance','entropy','likelihood','posterior distribution','joint distribution','conditional distribution','gaussian distribution','normal distribution'],
        measure: ['f1 score','error rate','test error','training error','generalization error','accuracy','precision','recall','perplexity','latency','throughput','bleu score','fid score']
      };
      var termCat = {}, terms = [];
      Object.keys(CATS).forEach(function (cat) {
        CATS[cat].forEach(function (t) { if (!termCat[t]) { termCat[t] = cat; terms.push(t); } });
      });
      var NAMES = {model:['BLIP-2','BLIP','Q-Former','ViT-L/14','ViT-g','ViT','CLIP','EVA-CLIP','OPT','FlanT5-XXL','FlanT5','LLM','BERT','GPT-2','GPT-3','GPT-4','GPT','ResNet-152','ResNet-50','ResNet-18','ResNet','AlexNet','VGG-16','VGG','GoogLeNet','EfficientNet','MobileNet','DenseNet','LeNet','U-Net','DeepSeek-R1','DeepSeekMath','DeepSeek','Qwen','Gemma','Llama','Mistral','Kimi','GLM','Glimmer','SAM','DINO','BYOL','MoCo','SimSiam','MAE','GAN','VAE','CNN','RNN','LSTM','GRU','MLP','FFN','FlashAttention-2','FlashAttention','LayerNorm','BatchNorm','GroupNorm','InstanceNorm','RMSNorm','GELU','ReLU','SiLU','SwiGLU','RoPE','ALiBi','GQA','MQA','MLA','MoE','MCP','MRKL','ReAct','ReTool','AlphaZero','MuZero','WordPiece','SentencePiece','BPE','CTC','STFT','DFT','FFT','DCT','MFCC','FIR','IIR','LTI','ADC','PCA','ICA','NMF','SVD','HMM','SVM','EM','KL','QAT','PTQ','SmoothQuant','NAS','DARTS','SMOTE','SpecAugment','CutMix','GradNorm','GradVac','MGDA','EMA','BPTT','ITG','OK-VQA'],training:['PPO','GRPO','DPO','RLHF','RLAIF','SFT','DDPG','DQN','SARSA','REINFORCE','TRPO','SAC','TD3','SGD','AdaGrad','AdamW','Adam','RMSProp','RL'],data:['ImageNet','CIFAR-10','CIFAR-100','MNIST','COCO','SQuAD','GLUE'],measure:['FID','BLEU','SNR','MSE','MAE','RMSE','AUC','PSD']};
      var nameCase = {};
      Object.keys(NAMES).forEach(function (cat) { NAMES[cat].forEach(function (n) { var k=n.toLowerCase(); if (!termCat[k]) { termCat[k]=cat; terms.push(k); } nameCase[k]=n; }); });
      terms.sort(function (a, b) { return b.length - a.length; });
      var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
      var re = new RegExp('\\b(' + terms.map(esc).join('|') + ')(s|es)?\\b', 'gi');
      var seen = {}, count = 0, MAX = 240;
      var root = document.querySelector('main, article, .container') || document.body;
      if (!root) return;
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          var p = n.parentElement;
          if (!p || !n.nodeValue || n.nodeValue.trim().length < 3) return NodeFilter.FILTER_REJECT;
          /* Never inject inside math. Rendered KaTeX text nodes sit inside prose
             paragraphs, and raw TeX before KaTeX loads is one prose text node.
             Wrapping either splits the equation and can leave literal markup
             showing in it, seed16110. */
          if (p.closest('pre,code,a,button,input,select,label,textarea,h1,h2,h3,h4,figcaption,table,svg,canvas,var,script,style,.katex,.eq-line,annotation,math,.reflist,.brefs,.tab-strip,.prereq,.topnav,.code-drop-head,.eq-drop-head,.fig-drop-head,.ref-drop-head,.tbl-drop-head,.term-auto,.sr-only,.eq-legend,.demo-controls,.tool-row,.seg,.controls,.ctrl,.btns,.btn-row')) return NodeFilter.FILTER_REJECT;
          if (p.closest('figure') && !p.closest('.fig-drop-body')) return NodeFilter.FILTER_REJECT;
          if (n.nodeValue.indexOf('\\(') !== -1 || n.nodeValue.indexOf('\\)') !== -1 || n.nodeValue.indexOf('\\[') !== -1 || n.nodeValue.indexOf('$$') !== -1) return NodeFilter.FILTER_REJECT;
          if (!p.closest('p,li,dd,dt,blockquote,.eq-why-part,.eq-what,.wk-panel,.fig-drop-body,.demo')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (node) {
        if (count >= MAX) return;
        var text = node.nodeValue, frag = null, last = 0, m;
        re.lastIndex = 0;
        while ((m = re.exec(text)) !== null && count < MAX) {
          var base = m[1].toLowerCase();
          var cat = termCat[base];
          if (!cat) continue;
          if (nameCase[base] && m[1] !== nameCase[base]) continue;
          seen[base] = (seen[base] || 0) + 1;
          if (seen[base] > 4) continue;
          count++;
          if (!frag) frag = document.createDocumentFragment();
          frag.appendChild(document.createTextNode(text.slice(last, m.index)));
          var span = document.createElement('span');
          span.className = 'term-auto term-' + cat;
          span.textContent = m[0];
          frag.appendChild(span);
          last = m.index + m[0].length;
        }
        if (frag) {
          frag.appendChild(document.createTextNode(text.slice(last)));
          node.parentNode.replaceChild(frag, node);
        }
      });
    } catch (e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', colorImportantTerms);
  } else {
    colorImportantTerms();
  }

  /* Auto-minimize sticky .topnav while scrolling down so it never
     blocks phone reading space; restore on scroll up or tap. Ramin
     2026-12-27 22:53: the bar sat over prose mid-page because the old
     trigger needed one scroll event with dy over 12, and slow reading
     scrolls never produce one. Accumulate same-direction travel
     instead: 24px down minimizes, 24px up restores, any speed. */
  function setupAutoMinTopNav() {
    try {
      var nav = document.querySelector('.topnav');
      if (!nav || document.querySelector('.wt-nav-restore')) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wt-nav-restore';
      btn.setAttribute('aria-label', 'Show navigation bar');
      btn.setAttribute('title', 'Show navigation');
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
      var idleTimer = null;
      function pillIdle() {
        if (idleTimer) clearTimeout(idleTimer);
        btn.classList.remove('wt-pill-idle');
        idleTimer = setTimeout(function () { btn.classList.add('wt-pill-idle'); }, 2500);
      }
      btn.addEventListener('click', function () {
        document.documentElement.classList.remove('wt-nav-min');
        btn.classList.remove('wt-pill-idle');
      });
      /* Tap near the top edge brings the pill back after it fades out,
         so a reader who stopped mid page can still reach the menu
         without scrolling. The tap itself is not blocked. */
      document.addEventListener('pointerdown', function (e) {
        if (e.clientY <= 48 &&
            document.documentElement.classList.contains('wt-nav-min')) {
          pillIdle();
        }
      }, { passive: true });
      document.body.appendChild(btn);
      var lastY = window.scrollY || 0, travel = 0;
      window.addEventListener('scroll', function () {
        var y = window.scrollY || 0;
        var dy = y - lastY;
        lastY = y;
        if ((dy > 0 && travel < 0) || (dy < 0 && travel > 0)) travel = 0;
        travel += dy;
        if (y <= 40) {
          document.documentElement.classList.remove('wt-nav-min');
          travel = 0;
        } else if (travel > 24 && y > 80) {
          if (!document.documentElement.classList.contains('wt-nav-min')) {
            document.documentElement.classList.add('wt-nav-min');
            pillIdle();
          } else {
            /* Scrolling down to read hides the pill at once, seed
               16095, so it never sits over the prose being read. */
            if (idleTimer) clearTimeout(idleTimer);
            btn.classList.add('wt-pill-idle');
          }
          travel = 0;
        } else if (travel < -24 && y > 80) {
          /* Scroll up brings back only the small pill, never the full
             bar over a heading, seed 16080. It fades out again after
             2.5 seconds if not tapped. */
          if (document.documentElement.classList.contains('wt-nav-min')) {
            pillIdle();
          }
          travel = 0;
        }
      }, { passive: true });
    } catch (e) {}
  }

  /* Bold prose and forced empty height, Ramin 2026-12-27 22:55
     deepseek-r1 screenshot: the walkthrough outcome paragraph read
     bold at weight 600 and carried an inline min-height reserve of
     256px, the tallest stage text, so a three-line step sat over
     about 180px of blank before the equation card. The reserve
     pattern ships in 81 tutorial script files. Long prose paragraphs
     read at normal weight, important words keep their color, short
     labels and step titles keep theirs. Inline min-height reserves
     over 64px on prose, outcome, and readout elements are removed so
     the element sizes to the text it shows; diagram containers are
     untouched. Page reserve scripts run on load, sitemath ready, and
     resize, so this runs after each of those. */
  function normalizeProseAndReserves() {
    try {
      var ps = document.querySelectorAll('p');
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        if (p.closest('.topnav,.tab-strip,.prereq,.reflist,button,h1,h2,h3,h4')) continue;
        if ((p.textContent || '').trim().length < 40) continue;
        if (parseInt(getComputedStyle(p).fontWeight, 10) >= 600) {
          p.style.fontWeight = '400';
        }
      }
      var reserved = document.querySelectorAll(
        'p[style*="min-height"],[class*="outcome"][style*="min-height"],[class*="readout"][style*="min-height"]');
      for (var j = 0; j < reserved.length; j++) {
        var el = reserved[j];
        var mh = parseFloat(el.style.minHeight);
        if (mh && mh > 64) el.style.minHeight = '';
      }
    } catch (e) {}
  }
  function scheduleProseNormalize() {
    normalizeProseAndReserves();
    setTimeout(normalizeProseAndReserves, 600);
    setTimeout(normalizeProseAndReserves, 2000);
  }
  window.addEventListener('load', scheduleProseNormalize);
  document.addEventListener('sitemath:ready', scheduleProseNormalize);
  var proseResizeTimer = null;
  window.addEventListener('resize', function () {
    if (proseResizeTimer) clearTimeout(proseResizeTimer);
    proseResizeTimer = setTimeout(normalizeProseAndReserves, 500);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupChromeDropdowns);
    document.addEventListener('DOMContentLoaded', setupAutoMinTopNav);
    document.addEventListener('DOMContentLoaded', scheduleProseNormalize);
  } else {
    setupChromeDropdowns();
    setupAutoMinTopNav();
    scheduleProseNormalize();
  }
})();
