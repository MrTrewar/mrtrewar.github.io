PRO needs >= 56 airborne ticks (933 ms); the longest normal trick needs >= 46 ticks. Flat jump = 74 ticks; +3.4 m (upper rail, same base height) = 56 ticks.
A PRO trick can no longer complete once the landing surface is more than 3.484 m above the take-off height.

### Q5a ZU KURZ by jump type (source level -> landing level)
| bot | jump | landings | ZU KURZ all | ZU KURZ if PRO drawn | ZU KURZ if normal drawn | min airtime ticks | median airtime ticks | jumps where PRO cannot complete (<56 ticks) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a (random trick) | lower->lower | 18018 | 0 % | 0 % | 0 % | 74 | 74 | 0 % |
| b (random trick) | lower->lower | 10839 | 0 % | 0 % | 0 % | 74 | 74 | 0 % |
| b (random trick) | lower->upper | 3000 | 14.1 % | 26.5 % | 0 % | 55 | 56 | 26 % |
| b (random trick) | upper->lower | 3000 | 0 % | 0 % | 0 % | 86 | 86 | 0 % |
| b (random trick) | upper->upper | 1179 | 0 % | 0 % | 0 % | 74 | 74 | 0 % |
| c (random trick) | lower->lower | 10839 | 0 % | 0 % | 0 % | 74 | 74 | 0 % |
| c (random trick) | lower->upper | 3000 | 14.1 % | 26.5 % | 0 % | 55 | 56 | 26 % |
| c (random trick) | upper->lower | 3000 | 0 % | 0 % | 0 % | 86 | 86 | 0 % |
| c (random trick) | upper->upper | 1179 | 0 % | 0 % | 0 % | 74 | 74 | 0 % |
| a + always PRO | lower->lower | 18018 | 0 % | 0 % | - | 74 | 74 | 0 % |
| b + always PRO | lower->lower | 10839 | 0 % | 0 % | - | 74 | 74 | 0 % |
| b + always PRO | lower->upper | 3000 | 26 % | 26 % | - | 55 | 56 | 26 % |
| b + always PRO | upper->lower | 3000 | 0 % | 0 % | - | 86 | 86 | 0 % |
| b + always PRO | upper->upper | 1179 | 0 % | 0 % | - | 74 | 74 | 0 % |

### Q5b per run of 120 s
| bot | trick landings | ZU KURZ share | ZU KURZ landings per run (mean) | of which dropped an open combo (mean) | points lost to ZU KURZ per run (mean) | p90 lost | median final score | deaths |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a (random trick) | 18018 | 0 % | 0 | 0 | 0 | 0 | 34013 | 0 |
| b (random trick) | 18018 | 2.35 % | 1.41 | 0.43 | 421 | 1201 | 59600 | 0 |
| c (random trick) | 18018 | 2.35 % | 1.41 | 0.43 | 558 | 1521 | 75531 | 0 |
| a + always PRO | 18018 | 0 % | 0 | 0 | 0 | 0 | 41317 | 0 |
| b + always PRO | 18018 | 4.33 % | 2.6 | 0.76 | 913 | 2407 | 68756 | 0 |

### Q5c course geometry only (first 2000 m of every seed): can a PRO trick complete on the way to an upper rail?
| transition | count | height diff p10 | median | p90 | PRO can never complete |
| --- | --- | --- | --- | --- | --- |
| lower->upper | 2543 | 3.267 | 3.4 | 3.538 | 25.4 % |
| upper->upper | 802 | -0.137 | 0 | 0.137 | 0 % |