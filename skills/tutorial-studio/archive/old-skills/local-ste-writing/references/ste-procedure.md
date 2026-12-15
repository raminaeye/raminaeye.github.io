# STE Procedure

## Contents

- The two parts of the standard
- Workflow
- Worked example
- Operating Rules
- Limits

## The two parts of the standard

The spec has two components, and both matter for everything this skill
covers:

1. The writing rules (grammar and style, different for procedures and
   descriptions).
2. The dictionary: every approved word is permitted only as the part of
   speech and meaning the dictionary gives it. For words the dictionary
   lists as not approved, it gives suggested alternatives. If the
   dictionary does not give a word, or does not give it in the meaning
   you need, do not use it in that meaning; use an approved alternative.
   For domain technical nouns and verbs the dictionary lacks, keep a
   fixed project glossary (spec Part 1, Section 1, rules 1.5 and 1.12): define
   each term once and use it only with that meaning. For prompting,
   this means: fix your terms once, then reuse them unchanged.

## Workflow

1. Read the prompt. Mark every sentence that contains more than one
   instruction, every passive construction with no named agent, every
   pair of near-synonyms used for the same concept, and every noun cluster
   longer than three words.
2. Classify each part of the prompt before rewriting. Procedural parts
   (what the agent must do) get the procedure rules: imperative,
   20-word cap, numbered steps, one action per step. Descriptive parts
   (context and background) get the description rules: 25-word cap,
   active voice, result first.
3. Rewrite: one instruction or one idea per sentence. Instructions of 20
   words or fewer. Descriptions of 25 words or fewer.
4. Give instructions as direct commands in the imperative. Name the agent
   of the action. "Run the tests." Not "The tests should be run." In
   descriptive passages, active voice still wins; use the passive only
   when the agent is genuinely unknown.
5. Use only the approved verb forms: infinitive, imperative, simple
   present, simple past, simple future, and the past participle as an
   adjective. Do not use auxiliary verbs to build complex tenses. Use
   the "-ing" form only as a technical noun or as a modifier in a
   technical noun. Do not write: "You will be needing to have been
   checking the logs." Write: "Check the logs."
6. Pick one word per meaning and one part of speech per word, then use
   only that. Prefer short, common, concrete words over long or abstract
   words: "use," not "utilize." "Start," never "begin" or "commence."
   "Stop," never "halt" or "terminate." Never use the same word as a
   noun in one sentence and a verb in another.
7. Do not write noun clusters longer than three words. Rewrite with a
   preposition. "The configuration file for the database." Not "the
   database configuration file settings."
8. Use "if" only for a condition. Use "when" only for a point in time.
   Do not swap them.
9. Do not drop parts of the sentence to save words. Keep the subject,
   the verb, and the articles that standard English requires.
10. Replace vague words with exact values. Words such as "some,"
    "several," and "many" are banned. Write the number, or name the
    items. If the exact value is not in the source, flag it as
    missing; never repeat the vague word.
11. State the result first. Give the direct answer or outcome, then give
    the detail.
12. Put procedures in numbered steps, one action per step. Use vertical
    lists for complex text. One topic per paragraph, no more than six
    sentences per paragraph.
13. No contractions. In prompts and agent-facing instructions: no idioms,
    metaphors, or figures of speech. State the literal meaning.
    (Explanations written for the user may use everyday metaphors; see
    "Write plain and intuitive prose".)
14. Read the result cold. If a sentence still admits two readings, rewrite
    it. Ambiguity that survives review is a defect.

## Worked example

Bad:

> Please kindly make sure that the repository is clean before you commence
> the build process, and also double-check the tests are passing as well as
> updating the changelog appropriately.

Problems: three instructions in one sentence; no named agent; synonyms
(make sure / double-check); unapproved word ("commence" for "start");
complex verb construction ("are passing"); hedge ("appropriately";
Operating Rule 2: state exactly what to write instead).

STE rewrite:

> 1. Verify the repository is clean.
> 2. Run the full test suite.
> 3. If every test passes, add one changelog entry that names the change
>    and the date.

## Operating Rules

1. One word, one part of speech, one meaning. Define a technical term on
   first use, then reuse the exact same term. Never substitute a synonym
   to sound less repetitive, and never switch to an abbreviation without
   introducing it first.
2. Never hedge an instruction. "Maybe," "if possible," "as appropriate,"
   and "when convenient" turn instructions into suggestions. Cut them.
3. State prohibitions as direct commands. "Do not use emojis." Not "Please
   avoid using emojis if possible."
4. Start safety-critical instructions with a clear command or condition.
   Place the warning before the step it applies to, and state the
   consequence of not following it: "If you skip this check, the deploy
   fails silently." (This extends the spec's start-with-command-or-
   condition rule; it is house guidance, not in the published rule
   summaries.)
5. Keep sentences short enough to hold in working memory. A numbered
   step may open with its condition, then give the action: "If every
   test passes, add one changelog entry." Do not pack two unrelated
   actions into one step.
6. STE does not cover everything. The spec says nothing about few-shot
   examples, system-prompt layering, tool definitions, or output schemas.
   Use STE for the wording; use normal prompt engineering for the
   structure.

## Limits

STE reduces ambiguity. It does not fix a wrong task design, a missing
example, or a model that lacks the capability. If the agent still fails
after an STE rewrite, the problem is in what you asked for, not how you
worded it.

This skill is an adaptation for prompt authoring, explanations,
research, and concise prose. It is not the full specification. The
official ASD-STE100 Issue 9 document is free of charge from the ASD
website and is the only complete reference.
