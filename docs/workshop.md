# Workshop · 30 ways to build a family

**AI-generated, fictional practice material.** Lock your independent contribution before opening this guide. Each row below links to the source observations. Use the ID to try the original prompt before consulting a proposed explanation. The examples are deliberately compact so you can see the design choices. They are not calibrated frontier tests.

```sh
python fieldwork.py show --id P04
python fieldwork.py show --id P04 --variant remove
python fieldwork.py show --id P04 --variant reverse
```

## Walkthrough 1 · The line that disappeared (P04)

A station moves its barrier. A gallery introduces entry slots. Both report shorter queues. Neither admits more people per hour. The clocks exclude street queues.

One possibility is that the wait moved out of view. Another is that appointments spread demand. The unchanged throughput fits both. Measure from arrival on the street through admission, grouped by time of day. If indoor gains vanish in total time, the first account gains support. If peak arrival rates and total waits both decline, the second account gains support.

Remove the clock detail and ask what is still known. Reverse it by timing the complete journey. Someone insisting on an omitted street queue must now explain why that measurement failed. Someone who proposes a third account, such as frustrated people leaving before entry, deserves a fair test too. Count arrivals that never reach the door.

## Walkthrough 2 · The silent archive (P02)

A radio archive loses quiet callers and a field survey loses dawn frog calls. Original logs are steady. Both groups standardised audio. A change in recording could affect detection. It is also possible that unchanged event counts hide quieter events. Compare the very same recording before and after conversion, then check sound levels on the original. An effect only after conversion differs from an effect already present in the source. A note about filing by location is a useful distractor only if relocation cannot change which recordings enter the sample.

## Walkthrough 3 · The copied mistake (P09)

Five historical sources share a torn sentence. Counting sources as independent evidence risks overconfidence. Yet a shared printed programme could explain the identical words while witnesses still independently observed the event. Separate copied phrases from eyewitness details. Ask whether the same unusual errors occur in drafts predating the programme. A source can be derivative for one claim and independent for another.

## Walkthrough 4 · The odd one out (P25)

A gallery and a recipe page both reduce visible choice. Time per item rises but total time stays constant. Dividing the same time among fewer options is enough to explain the observation. There is no need to invent an increase in enthusiasm. Reverse the total-time line and ask what else changed. Some of the best answers reject the need for a complicated mechanism.

## Family catalogue

Each command works with original, shuffle, distractor, remove, reverse and control. The final column is a proposed comparison, not an observed result.

| ID and domain | Candidate mechanism | Rival | What would distinguish them? |
|---|---|---|---|
| [P01 · Education](../examples/families.json#L4) | Late feedback lets errors repeat. | Long comments bury the important point. | Compare equal-length notes before and after the next attempt. |
| [P02 · Ecology](../examples/families.json#L20) | Quiet events vanish during processing. | Real participation declined. | Blindly recount the same source recordings before and after conversion. |
| [P03 · Publishing](../examples/families.json#L36) | Visible totals amplify early leads. | Popular entries have lasting appeal. | Randomly hide totals for half the audience. |
| [P04 · Transit](../examples/families.json#L52) | Waiting moved outside the measurement boundary. | Demand shifted to quieter periods. | Trace complete trips and compare by hour. |
| [P05 · Craft](../examples/families.json#L68) | Selection by size creates an apparent benefit. | The box protects contents better. | Randomise packaging within size bands. |
| [P06 · Astronomy](../examples/families.json#L84) | Aggregation hides short events. | Observers became more conservative. | Insert known events of varying duration before processing. |
| [P07 · Agriculture](../examples/families.json#L100) | Inactive members dilute the average. | Regular users visit less often. | Track original members separately from new accounts. |
| [P08 · Music](../examples/families.json#L116) | Familiar sequences carry unspoken instructions. | Substitutes lack technical ability. | Give matched substitutes a sequence guide or technical refresher. |
| [P09 · History](../examples/families.json#L132) | Multiple accounts derive from one source. | The event had a standard printed programme. | Trace early drafts and compare rare copying errors. |
| [P10 · Sport](../examples/families.json#L148) | Censoring slower entrants improves the median. | Training improved performance. | Compare fixed-time completion fractions for all starters. |
| [P11 · Architecture](../examples/families.json#L164) | Shortcuts attract additional trips. | Existing users substitute one route for another. | Compare total unique journeys with matched sites. |
| [P12 · Journalism](../examples/families.json#L180) | Acknowledgements masquerade as resolution. | Cases have become more complicated. | Compare timestamps of acknowledgement and confirmed remedy. |
| [P13 · Conservation](../examples/families.json#L196) | Observer access changes recorded density. | The sites genuinely offer better viewing. | Send equal-effort observers to comparable sites. |
| [P14 · Logistics](../examples/families.json#L212) | One shared constraint limits throughput. | Visitors and parcels arrive in larger bursts. | Measure total exits when checkpoint capacity changes. |
| [P15 · Language](../examples/families.json#L228) | Normalisation removes variation from the index. | The underlying language has changed. | Compare raw speech with indexed transcripts for identical excerpts. |
| [P16 · Urban design](../examples/families.json#L244) | Longer stays raise occupancy. | More people arrive. | Compare dwell times and arrivals separately. |
| [P17 · Retail](../examples/families.json#L260) | Regulars learn to wait for discounts. | Discounts reach only new buyers. | Compare repeat buyers across randomly selected discount dates. |
| [P18 · Education](../examples/families.json#L276) | Self-selection makes practice results look stronger. | More repetitions improve fluency without transfer. | Assign equivalent unseen tasks and compare prior practice mix. |
| [P19 · Water](../examples/families.json#L292) | Sampling misses brief shortages. | Shortages genuinely fell but remain memorable. | Compare continuous readings with the noon subset. |
| [P20 · Theatre](../examples/families.json#L308) | A loyal subset dominates feedback. | Performances improved for everyone. | Compare reactions within unchanged audience groups. |
| [P21 · Computing](../examples/families.json#L324) | Repeated priority loss compounds waiting. | Mixed requests demand more work. | Compare elapsed versus active work time under preserved priority. |
| [P22 · Food](../examples/families.json#L340) | Discoverability suppresses latent demand. | Tastes shifted toward staples. | Rotate visibility while keeping supply fixed. |
| [P23 · Transport](../examples/families.json#L356) | Users shift timing without abandoning the service. | Early users disengage completely. | Follow anonymous cohorts across alternative sessions. |
| [P24 · Civic data](../examples/families.json#L372) | Lower reporting effort changes observability. | More items were damaged. | Repeat random inspections independent of reporting. |
| [P25 · Art](../examples/families.json#L388) | A fixed attention budget is divided fewer ways. | New material increases total engagement. | Vary item count while holding content constant. |
| [P26 · Manufacturing](../examples/families.json#L404) | Duplicate reporting earns extra rewards. | Smaller faults now attract attention. | Match issue identities before and after reward changes. |
| [P27 · Field research](../examples/families.json#L420) | Shift rules change who gets measured. | Travel time increases after dark. | Compare within-person travel under both schedules. |
| [P28 · Games](../examples/families.json#L436) | Second chances create new paths to recognition. | Judges lowered first-round thresholds. | Separate awards by round and original outcome. |
| [P29 · Geography](../examples/families.json#L452) | Updated points conflict with stale boundaries. | Users prefer older district names. | Reclassify identical points using both boundary sets. |
| [P30 · Hospitality](../examples/families.json#L468) | Removing confusing labels prevents mistaken selections. | Any smaller set reduces deliberation. | Compare same-size menus with distinct or overlapping names. |

## Make the exercise harder

Try a measured exception instead of an unrelated distractor. Add a second credible mechanism that works in only one setting. Let one setting have enough evidence and the other remain uncertain. Ask a reviewer to distinguish a genuine common cause from an analogy. Try a version with no common mechanism. Preserve unexpected defensible connections even on nominal controls. A mixed control is only a candidate until reviewed.
