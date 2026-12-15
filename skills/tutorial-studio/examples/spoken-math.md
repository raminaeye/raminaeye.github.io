# Example: Natural Spoken Math (`TR-8`)

Audio is heard by ear, not scanned by eye. Never read dense subscript chains literally when plain teacher speech is clearer.

| On the page | Bad (subscript soup — hard to follow by ear) | Good (clear teacher speech) |
|---|---|---|
| \(\frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_{\text{old}}}(a_t \mid s_t)}\) | *"Pi sub theta of a sub t given s sub t divided by pi sub theta old of a sub t given s sub t."* | *"The new policy's chance for that move divided by the old policy's chance for the same move."* |
| \(\nabla_\theta \log \pi_\theta(a \mid s) \cdot Q(s, a)\) | *"One sampled token's the gradient of log pi sub theta of a given s times Q of s comma a."* | *"The gradient of the log chance for the move we picked, scaled by how good that move scored."* |
| \(\delta_t = r_t + \gamma V(s_{t+1}) - V(s_t)\) | *"Delta sub t equals r sub t plus gamma V of s sub t plus one minus V of s sub t."* | *"The surprise delta is the reward we just got, plus the discounted value of the next state, minus what the critic expected before."* |
| `torch.no_grad()` | *"Torch dot no grad open close."* | *"We turn off gradient tracking here so PyTorch does not update the target network."* |

## Rules of thumb
- Keep **one canonical spoken name per symbol** across the whole tutorial (`s` = state, `a` = action, `r` = reward, `\gamma` = discount).
- Every sentence must have a **finite main verb**—no verbless caption fragments.
- Pause 1–2s after a dense equation line; never insert a 4s dead-air pause before a 1-word reply.
