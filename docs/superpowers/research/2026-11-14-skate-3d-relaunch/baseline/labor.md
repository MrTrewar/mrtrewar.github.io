# Labor-Bericht (Regelversion side-jungle-v4)

Messungen: windows 17.3 s, survival 27.4 s, tricks 9.2 s, rhythm 1.6 s, economy 7.3 s.

## Zielwerte aus Abschnitt 11

| Kennzahl | Ziel v5 | Laut Spezifikation | Gemessen | Status |
| --- | --- | --- | --- | --- |
| Überleben, Bot mit σ 80 ms (Median) | mindestens 120,00 s | 87 s | 82,96 s | verfehlt |
| Überleben, Bot mit σ 120 ms (Median) | mindestens 60,00 s | 25 s | 22,38 s | verfehlt |
| Überleben, Bot mit σ 160 ms (Median) | mindestens 30,00 s | 9 s | 8,88 s | verfehlt |
| Erste Etappe geschafft, Bot mit σ 120 ms | mindestens 55,0 % | entfällt | – | erst mit ride-v5 |
| Kleinstes Sprungfenster ohne Tempo-Eingabe | mindestens 300 ms | 350 ms | 333 ms | erreicht |
| Nahkante im Bild vor dem letzten Absprung, Höchsttempo (p10) | mindestens 0,80 s | 0,45 bis 0,77 s | 0,45 s | verfehlt |
| Vom Spieler unverschuldete Trick-Abbrüche | höchstens 0,0 % | 29 % (PRO auf obere Rail) | 26,5 % | verfehlt |
| Anteil Flugzeit | 40,0 % bis 50,0 % | 62 % | 61,4 % | verfehlt (hängt von Phase 5 ab) |
| Längster Grind (Median je Lauf) | 2,00 s bis 4,00 s | 1,4 s | 1,42 s | verfehlt (hängt von Phase 5 ab) |

## Einzelmessungen

### Q2 jump-press windows (bot on lower route, 1786 jumps)
| speed m/s | jumps | window no steering ms | window with best air steer ms | no straight window at all | ideal press: m before edge | latest press: m before edge | time on surface ms |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 8.5-15 | 120 | 750 (617-883) | 1342 (1317-1367) | 0 % | 3.6 (2.4-5.1) | -1.7 (-1.8--1.6) | 1342 (1317-1367) |
| 15-22 | 120 | 483 (367-602) | 733 (367-1100) | 0 % | 4.4 (1.1-8.7) | -0.3 (-2.5-3.3) | 842 (367-1283) |
| 22-30 | 180 | 650 (450-667) | 1317 (1132-1350) | 0 % | 5.6 (3.2-6.6) | -3.2 (-3.6--2.8) | 1617 (1233-1817) |
| 30-36 | 1366 | 667 (367-700) | 1217 (383-1383) | 0 % | 7.8 (2.3-16.2) | -3.9 (-4.2-7.1) | 1267 (383-1950) |

### Q2 by target motif at top speed band 30-36
| target motif | jumps | window no steering ms | with best air steer ms | no straight window |
| --- | --- | --- | --- | --- |
| deck | 208 | 683 (667-700) | 1350 (1267-1383) | 0 % |
| fork | 219 | 667 (383-700) | 1267 (383-1283) | 0 % |
| fork-exit | 92 | 892 (850-917) | 1267 (1217-1283) | 0 % |
| log | 79 | 683 (667-687) | 1367 (1350-1383) | 0 % |
| precision | 306 | 550 (367-617) | 1117 (1050-1167) | 0 % |
| rail | 222 | 383 (350-400) | 400 (367-1067) | 0 % |
| rest | 240 | 667 (383-683) | 1350 (383-1383) | 0 % |

### Q3 preview: seconds between the landing surface entering the screen and the LATEST viable press (median, p10-p90)
| speed m/s | near edge 16:10 | far edge 16:10 | near edge phone landscape | near edge phone portrait |
| --- | --- | --- | --- | --- |
| 8.5-15 | 0.93 (0.82-1.03) | 0 (0-0) | 1 (0.82-1.18) | 0.93 (0.82-1.03) |
| 15-22 | 0.53 (0.5-0.58) | 0.07 (0-0.18) | 0.53 (0.5-0.58) | 0.53 (0.5-0.58) |
| 22-30 | 0.73 (0.52-0.75) | 0 (0-0) | 0.73 (0.52-0.75) | 0.73 (0.52-0.75) |
| 30-36 | 0.75 (0.45-0.77) | 0 (0-0.08) | 0.75 (0.45-0.77) | 0.75 (0.45-0.77) |

### Q3 rider height on screen (CSS px), model 1.92 x scale 1.65 = 3.17 units
| viewport | at 8.5 m/s | at 36 m/s |
| --- | --- | --- |
| 1440x900 | 136 px (view 33.6 u) | 61 px (view 74.4 u) |
| 844x390 | 74 px (view 36.4 u) | 36 px (view 74.4 u) |
| 390x844 | 37 px (view 33.6 u) | 17 px (view 74.4 u) |

### Q4 human-like survival (cap 90 s, 80 seeds)
| bot | timing sigma ms | survival s | reached 90 s | speed at death m/s | score | killed while aiming at |
| --- | --- | --- | --- | --- | --- | --- |
| no steering | 40 | 90 (90-90) | 100 % | - | 30532 (25849-35117) |  |
| no steering | 80 | 83 (19.1-90) | 49 % | 36 (21.3-36) | 26279 (3064-35273) | precision 46%, rail 27%, fork 15%, rest 12% |
| no steering | 120 | 22.4 (8.1-83.6) | 10 % | 36 (20.7-36) | 5110 (489-29795) | precision 49%, rail 28%, fork 11%, deck 6%, rest 4%, log 3% |
| no steering | 160 | 8.9 (3.7-32.7) | 0 % | 21.8 (14-36) | 796 (299-10092) | precision 46%, rail 21%, fork 15%, rest 6%, deck 6%, fork-exit 5% |
| air correction after 250 ms | 40 | 90 (90-90) | 100 % | - | 30532 (25849-35117) |  |
| air correction after 250 ms | 80 | 90 (20-90) | 59 % | 36 (21.4-36) | 29463 (3385-36218) | precision 30%, rail 30%, rest 21%, fork 18% |
| air correction after 250 ms | 120 | 32.6 (8.6-90) | 11 % | 36 (21.3-36) | 11619 (489-32312) | precision 46%, rail 31%, fork 11%, rest 6%, log 3%, deck 3% |
| air correction after 250 ms | 160 | 18.4 (3.7-56.5) | 4 % | 32.4 (14-36) | 3404 (303-18579) | precision 34%, rail 32%, fork 13%, rest 9%, deck 6%, fork-exit 4%, log 1% |

PRO needs >= 56 airborne ticks (933 ms); the longest normal trick needs >= 46 ticks. Flat jump = 74 ticks; +3.4 m = 56 ticks.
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

### Q5b per run of 120 s (300 seeds)
| bot | trick landings | ZU KURZ share | ZU KURZ landings per run (mean) | combo drops per run (mean) | points lost per run (mean) | p90 lost | median final score | deaths |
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

### Q6 rhythm, bot a: perfect, lower route, first 60 s, 300 seeds
| speed band | s per run in band | airborne | grinding | rolling | jumps/min | gap between jump presses s: median (p10-p90) | max gap s | surface time before jumping s: median (p10-p90) | airtime s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 8.5-15 | 4.3 | 56.5 % | 0 % | 43.5 % | 27.7 | 1.38 (0.68-2.1) | 2.1 | 0.77 (0.68-0.87) | 1.23 (1.22-1.23) |
| 15-22 | 4.7 | 71.2 % | 0 % | 28.8 % | 38.7 | 2.02 (1.28-2.07) | 2.08 | 0.8 (0.07-0.83) | 1.22 (1.22-1.23) |
| 22-30 | 5.3 | 52.8 % | 24.6 % | 22.6 % | 22.5 | 2.43 (2.3-2.55) | 2.57 | 1.2 (1.08-1.32) | 1.22 (1.22-1.23) |
| 30-36 | 45.7 | 61.9 % | 12.1 % | 26 % | 30.7 | 1.95 (1.25-2.62) | 2.68 | 0.72 (0.02-1.4) | 1.22 (1.22-1.23) |
| =36 (cap only) | 41.7 | 62.4 % | 12.3 % | 25.4 % | 30.8 | 1.95 (1.25-2.62) | 2.68 | 0.72 (0.02-1.4) | 1.22 (1.22-1.23) |
Per run: longest stretch without any input 2.63 (2.63-2.65) s (max 2.68 s); longest continuous time on one surface 1.42 (1.4-1.43) s; longest grind 1.42 (1.4-1.43) s; jumps per run 30 (30-31); mean 30.4/min. Surface on which the longest input-free stretch ended: rail 300.

### Q6 rhythm, bot b: perfect, wild rails, first 60 s, 300 seeds
| speed band | s per run in band | airborne | grinding | rolling | jumps/min | gap between jump presses s: median (p10-p90) | max gap s | surface time before jumping s: median (p10-p90) | airtime s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 8.5-15 | 4.3 | 49.5 % | 7.5 % | 43 % | 27.7 | 1.54 (0.68-2.43) | 2.45 | 0.93 (0.68-1.2) | 1.08 (0.9-1.23) |
| 15-22 | 4.7 | 75.4 % | 23 % | 1.6 % | 38.7 | 1.73 (1.48-1.82) | 1.87 | 0.57 (0.07-0.83) | 1.32 (1.22-1.43) |
| 22-30 | 5.3 | 52.8 % | 24.6 % | 22.6 % | 22.5 | 2.43 (2.3-2.55) | 2.57 | 1.2 (1.08-1.32) | 1.22 (1.22-1.23) |
| 30-36 | 45.7 | 60.9 % | 18.4 % | 20.6 % | 30.7 | 1.95 (1.4-2.62) | 2.68 | 0.73 (0.12-1.4) | 1.22 (0.92-1.42) |
| =36 (cap only) | 41.7 | 61.8 % | 18.2 % | 20 % | 30.8 | 1.95 (1.4-2.62) | 2.68 | 0.72 (0.12-1.4) | 1.22 (0.92-1.42) |
Per run: longest stretch without any input 2.63 (2.63-2.65) s (max 2.68 s); longest continuous time on one surface 1.42 (1.4-1.43) s; longest grind 1.42 (1.4-1.43) s; jumps per run 30 (30-31); mean 30.4/min. Surface on which the longest input-free stretch ended: rail 300.

### Q1a time to threshold (s), median (p10-p90); "never" = not reached in 120 s
| bot | to 3000 | to 10000 | never 3000 | never 10000 | deaths | max ledger error |
| --- | --- | --- | --- | --- | --- | --- |
| a: perfect, lower route | 16.8 (12.6-21) | 39.4 (35.1-48.8) | 0 | 0 | 0 | 6.3 |
| b: perfect, wild rails | 12.6 (12.5-12.6) | 24.5 (23.7-24.6) | 0 | 0 | 0 | 6.3 |
| c: wild rails + catch | 12.6 (12.5-12.6) | 14.9 (12.5-24.4) | 0 | 0 | 0 | 6.3 |

### Q1b banked score per second by time window, median (p10-p90)
| bot | 0-10 s | 10-20 s | 20-30 s | 30-60 s | 60-120 s |
| --- | --- | --- | --- | --- | --- |
| a: perfect, lower route | 86 (74-98) | 257 (213-305) | 340 (235-491) | 269 (204-385) | 295 (248-365) |
| b: perfect, wild rails | 54 (42-54) | 783 (674-901) | 560 (385-840) | 471 (318-616) | 517 (409-634) |
| c: wild rails + catch | 62 (50-62) | 992 (871-1110) | 738 (502-1054) | 592 (404-790) | 658 (528-807) |

### Q1c cumulative score at checkpoints, median
| bot | 5 s | 10 s | 15 s | 20 s | 30 s | 45 s | 60 s | 90 s | 120 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a: perfect, lower route | 442 | 860 | 2885 | 3351 | 6863 | 10706 | 14828 | 24376 | 34013 |
| b: perfect, wild rails | 342 | 540 | 7910 | 8340 | 13990 | 20281 | 28308 | 43566 | 59600 |
| c: wild rails + catch | 422 | 620 | 10062 | 10470 | 17809 | 25661 | 35713 | 55575 | 75531 |

### Q1d score split at 30 s (median per column; shares are aggregate over all seeds)
| bot | score | distance x2 | trick | grind | bonus | unbanked pending | distance share | multiplier share of banked trick+grind+bonus | multiplier share incl. pending |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a: perfect, lower route | 6863 | 1656 | 4180 | 962 | 0 | 0 | 23.9 % | 50.8 % | 50.3 % |
| b: perfect, wild rails | 13990 | 1656 | 7570 | 4058 | 500 | 540 | 11.7 % | 73.6 % | 72.4 % |
| c: wild rails + catch | 17809 | 1656 | 7570 | 4058 | 4420 | 620 | 9.2 % | 73.3 % | 72.1 % |

### Q1d score split at 60 s (median per column; shares are aggregate over all seeds)
| bot | score | distance x2 | trick | grind | bonus | unbanked pending | distance share | multiplier share of banked trick+grind+bonus | multiplier share incl. pending |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a: perfect, lower route | 14828 | 3816 | 9100 | 1938 | 0 | 1027 | 24.8 % | 54.4 % | 54.9 % |
| b: perfect, wild rails | 28308 | 3816 | 15220 | 7974 | 1000 | 2878 | 13.5 % | 73.1 % | 73.3 % |
| c: wild rails + catch | 35713 | 3816 | 15220 | 7974 | 8520 | 3639 | 10.6 % | 72.9 % | 73.1 % |

### Q1e banking behaviour (does the 0.65 s calm-roll rule fire?)
| bot | banks/min before cap (0-20 s) | banks/min at cap (20-120 s) | gap between banks at cap, s: median (p10-p90) | longest gap, s | points per bank at cap: median (p10-p90) | multiplier at bank: median | mean multiplier per award | time with open combo | bank surface motifs | combo drops (ZU KURZ) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a: perfect, lower route | 17.6 | 16.4 | 2.2 (1.9-9) | 9.2 | 220 (100-2820) | 1 | 2.27 | 59.1 % | deck 30%, rest 29%, fork 20%, fork-exit 11%, log 9% | 0/run |
| b: perfect, wild rails | 10 | 11.7 | 2.4 (1.9-9.8) | 9.9 | 220 (100-6519) | 1 | 3.69 | 70.2 % | deck 44%, rest 42%, log 13% | 0.43/run |
| c: wild rails + catch | 10 | 11.7 | 2.4 (1.9-9.8) | 9.9 | 300 (180-8513) | 1 | 3.69 | 70.2 % | deck 44%, rest 42%, log 13% | 0.43/run |
