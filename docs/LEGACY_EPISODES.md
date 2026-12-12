# Coffee Lab and Harbour Line

Open [Learning Labs](https://haitaowu12.github.io/SE-Learning-Quest/#episodes) or use the `#episodes` route. Each episode has its own self-check. The menu also links to Skyline, Breakwater, the illustrated story and the classic RPG.

## Coffee Service Systems Lab

A manager wants a faster coffee machine. Before agreeing, test whether faster brewing gets everyone to a meeting. The opening trial is optional. Use its results to justify the boundary of the service and decide what to measure during a longer pilot.

### A trial to run in class

Six people arrive together at 08:56. One brewer serves them in order. Each wait includes brewing. A refill after the second cup stops service for two minutes unless someone stocked cups in advance. This fictional model keeps the rest of the morning fixed. It excludes walking time, equipment faults and variation between days.

1. Predict whether a faster brewer will get everyone to the 09:00 meeting. Compare the average wait with the number of people served on time.
2. Return to the original brewer. Pre-stock cups. Ask who owns that task and how to tell whether it happened.
3. Add two people. Identify the decision that met both goals with six people and now misses one. Record an assumption to test during the five-day pilot.

| Trial | Mean wait | Served by 09:00 |
|---|---:|---:|
| Six people, 40 seconds per cup, refill | 220 s | 3 of 6 |
| Six people, 25 seconds per cup, refill | 167.5 s | 4 of 6 |
| Six people, 40 seconds per cup, pre-stocked | 140 s | 6 of 6 |
| Eight people, 40 seconds per cup, pre-stocked | 180 s | 6 of 8 |
| Eight people, 25 seconds per cup, pre-stocked | 112.5 s | 8 of 8 |

The trial counts 180 seconds as passing the average target. A drink ready at exactly 09:00 meets the deadline. A faster brewer by itself leaves Lou and Sam late even though the mean passes. Ask what other evidence would support a purchase decision.

### The evidence pack

The eight lessons take the same service through framing, definition, architecture, implementation, integration, proof, operations and retirement. The learner can move between lessons freely.

To save or update a lesson, complete its practice, pass the misconception check and write a changed artifact note of at least 24 characters after trimming. Sorting, allocation, evidence audit and operational triage give feedback on each item. The inspection asks for the explicit mismatches, and sequencing checks each step. Retirement accepts a conditional pass or a hold while cleaning cover and support risk remain open. The learner should justify that choice in the note.

The three rewrite fields each require 18 characters. Text checks only establish length. Review writing with the worked examples and rubrics. The artifact count records completion. Switching lessons resets the practice and misconception check, and keeps unsaved artifact drafts until the learner leaves the lab. Prior saved notes remain available.

## Harbour Line Modernization

Seven chapters follow a rail project through framing, requirements, architecture, realization, integration, verification and validation. Commit a decision to reveal the rationale. Use **What if** to compare one alternative with the committed decision from the same starting measures. The comparison leaves the mission unchanged. Each measure stays between 0 and 100.

Complete the tactical exercise to unlock the next chapter. The opening exercise requires exactly two distinct stakeholders. Other chapters ask learners to match evidence, sequence activities or triage launch concerns. An exercise can expose a gap and still allow progress. The debrief records that distinction.

### How ratings work

The teaching model weights quality at 28%, trust at 20%, control of risk at 24% (100 minus exposure), delivery confidence at 16% and team capacity at 12%. It adds four points for a passed exercise or subtracts four for a failed exercise, then subtracts six per critical flag and rounds to the nearest integer.

| Rounded score | Base rating |
|---|---|
| 78 or above | Excellent |
| 63–77 | Stable |
| 48–62 | Fragile |
| Below 48 | At Risk |

An open critical concern in the chapter or a failed final launch triage caps that chapter at **Fragile**. **At Risk** remains **At Risk**. This keeps earlier high measures from clearing an unresolved readiness decision. Measures carry forward across the campaign. The cap applies to the chapter that generated it, and the map retains each original chapter rating. These ratings support discussion in this fictional exercise.

### Replay and storage

**Replay Chapter** starts a separate attempt using the original chapter's initial measures. Compare final measures at the debrief. The saved chapter, campaign measures, unlocks and any active later mission stay unchanged. Leaving the replay discards it. Resuming a replay from an older save also isolates those decisions. Existing completed chapters keep their historical ratings.

Coffee notes, rail progress and self-check results use browser storage. If storage is unavailable, a warning appears and play can continue in memory. Refreshing or closing the page loses unsaved progress.

## Implementation and checks

The labs use React, TypeScript, native controls and CSS. The Vite build loads the route without starting a game renderer for the background. Case material lives in `src/data`, the trial and learner interface in `src/app`, and campaign state, scoring and progress in `src/game`.

See the root README for setup and development. Focused checks cover the queue arithmetic, exercise feasibility, scoring, alternative choices, storage and replay behavior.

```sh
node --experimental-strip-types --test tests/labs-logic.test.ts
npm run test:e2e -- tests/e2e/labs-journey.spec.ts
```

## Further reading

The lessons use original explanations and link to [SEBoK](https://sebokwiki.org/), the [INCOSE Systems Engineering Handbook](https://www.incose.org/resources-publications/technical-publications/se-handbook/) and [ISO/IEC/IEEE 15288](https://www.iso.org/standard/81702.html) for process context.

Built by [Tony Wu](https://tony-wu-home.web.app/). MIT license.
