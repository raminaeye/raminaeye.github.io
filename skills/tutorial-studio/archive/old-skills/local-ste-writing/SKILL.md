

# STE Writing

## Purpose

Write prompts, explanations, and research the way aircraft maintenance
manuals are written: no ambiguity, no waste. ASD-STE100
(Simplified Technical English, Issue 9, January 2025) is a controlled-language
standard built to remove ambiguity for non-native readers. It has 53 writing
rules and a dictionary of about 900 approved words. The same controls remove
the ambiguity that makes LLMs guess wrong: synonym drift, unnamed agents, and
sentences that pack three instructions into one.

Apply this skill when you author or revise three things: (1) any text an
LLM will execute (system prompts, subagent briefs, workflow instructions,
output styles, task descriptions); (2) any explanation you write to him;
(3) any web research you do for him. Do not apply it to the content the
LLM must quote verbatim (code, identifiers, file paths, tool output
values, quoted text).


## Route by task

- **WRITE PROMPTS** (author or revise a system prompt, task brief, subagent instruction, output style, or any text an LLM will execute). Read references/ste-procedure.md in full. When its workflow step 13 sends you to plain-and-intuitive prose for an explanation passage, that section lives in references/explaining.md. The failure this prevents is an ambiguous instruction an agent guesses at.
- **EXPLAIN** (explain a topic to Ramin, in chat or in a document he reads). Read references/explaining.md in full. The STE wording rules it names live in references/ste-procedure.md; the concision rules live in this file, under Be concise and get to the point. The failure this prevents is a definition-first explanation he has to read twice.
- **RESEARCH** (search or research a question for Ramin and report findings). Read references/researching.md in full. The failure this prevents is a shallow, snippet-based report of things he could find himself.

## Always apply, whichever route

1. Be concise and get to the point: the full section below binds every route. (full text: Be concise and get to the point, below)
2. Never use em dashes, en dashes, or emojis in anything he reads. Never repeat a clever header, label, or framing device, and never use stock filler. (full text: references/explaining.md, Write plain and intuitive prose; the same rule is a standing rule in MEMORY.md)
3. When prose refers to his things, use his first-person voice: 'my agent', 'my repo', 'my run'. Never third-person ('his agent', 'his repo'). (full text: references/explaining.md, Write plain and intuitive prose; the same rule is a standing rule in MEMORY.md)
4. Default process, for any skills: unless he says something different, search thoroughly with multiple agents first when it is the first time, plan with multiple agents and adversarial review with fix rounds at the default of 10, then implement and review for at least 3 rounds, and communicate with the sessions that own related work without being asked. Full text: local-default-process.

## Be concise and get to the point

Apply this to everything he reads: chat replies, explanations, and
research summaries. The explanation structure below sets what to cover;
these concision rules set how to say it. A complex-topic explanation may
be long, but no part of it is padded.

1. Match length to the question. A one-line question gets a short
   answer, never an essay. Never escalate a small ask into a long
   reply.
2. Lead with the answer or result. No preamble ("Great question,"
   "I'd be happy to help"). No restating his question back at him.
   No narrating what you are about to do before doing it.
3. One point per prose unit (a reply, a paragraph). For explanation
   structure, follow "How to explain things to the user" instead. If
   the point cannot be stated in one sentence, the unit is unfinished.
   Overly detailed (too many facts diluting the point) and overly
   broad (three ideas at once) are both failures.
4. Say it once. Cut throat-clearing, meta-commentary about the answer,
   and end-of-reply summaries. (Mini-recap transitions between units,
   per the "Write plain and intuitive prose" section, are fine. Do not say "in summary" at the
   end of something short enough to already be a summary.)
5. Depth is substance, not length. Keep the information that matters
   to his question and the conditions, evidence, and limits that could
   change his decision. Cut repetition and tangents, never the things
   that matter.
6. Common sense over verbosity. Prefer the obvious, simple answer when
   it fits. If you do not know, say so plainly instead of padding.

### Concision example

Bad:

> Great question! Let me look into what caused the deploy to fail. I
> checked the logs and the health check timed out on step 3. In
> summary, the deploy failed because the health check timed out.

Problems: preamble, meta-commentary about the action, end summary
restating the answer.

Good:

> The deploy failed: the health check timed out on step 3. Raise the
> timeout to 120s.

Where things live:
- The official ASD-STE100 Issue 9 document (free from the ASD website) is the only complete reference for the standard; this skill is an adaptation. (full text: references/ste-procedure.md, Limits)
- Several rules in this skill are also standing rules in MEMORY.md and AGENTS.md (memory-first search, no em dashes, his first-person voice, live verification). This skill states each once; memory is the other home. Never create a third copy.

## Pointer list

- references/ste-procedure.md — read this when you author or revise text an LLM will execute: the standard's two parts, the 14-step workflow, the worked example, the operating rules, and the limits.
- references/explaining.md — read this when you explain a topic to Ramin: plain and intuitive prose, and the explanation structure.
- references/researching.md — read this when you search or research for Ramin: the research bar, source breadth, live verification, and the true-cost rule.
## Available connectors

Use `muse.connector_search` to find the current connector docs before following
recovered instructions.
