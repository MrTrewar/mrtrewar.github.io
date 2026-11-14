### Q1a time to threshold (s), median (p10-p90); "never" = not reached in 120 s
| bot | to 3000 | to 10000 | never 3000 | never 10000 | deaths | max ledger error |
| --- | --- | --- | --- | --- | --- | --- |
| a: perfect, lower route | 16.8 (14.6-22) | 39.6 (35.1-48.9) | 0 | 0 | 0 | 6 |
| b: perfect, wild rails | 12.6 (12.5-12.6) | 24.5 (23.7-24.6) | 0 | 0 | 0 | 5 |
| c: wild rails + catch | 12.6 (12.5-12.6) | 15.4 (12.5-23.8) | 0 | 0 | 0 | 5 |

### Q1b banked score per second by time window, median (p10-p90)
| bot | 0-10 s | 10-20 s | 20-30 s | 30-60 s | 60-120 s |
| --- | --- | --- | --- | --- | --- |
| a: perfect, lower route | 80 (73-87) | 247 (201-305) | 335 (235-467) | 254 (207-348) | 292 (259-364) |
| b: perfect, wild rails | 42 (42-54) | 781 (673-845) | 562 (275-844) | 444 (314-590) | 523 (420-630) |
| c: wild rails + catch | 50 (50-62) | 985 (882-1054) | 742 (359-1059) | 561 (397-732) | 669 (530-807) |

### Q1c cumulative score at checkpoints, median
| bot | 5 s | 10 s | 15 s | 20 s | 30 s | 45 s | 60 s | 90 s | 120 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a: perfect, lower route | 442 | 800 | 2826 | 3270 | 6958 | 10596 | 14423 | 23692 | 33173 |
| b: perfect, wild rails | 222 | 420 | 7909 | 8298 | 13321 | 20199 | 28496 | 44345 | 59581 |
| c: wild rails + catch | 302 | 500 | 10000 | 10413 | 17241 | 25239 | 35816 | 56385 | 75621 |

### Q1d score split at 30 s (median per column; shares are aggregate over all seeds)
| bot | score | distance x2 | trick | grind | bonus | unbanked pending | distance share | multiplier share of banked trick+grind+bonus | multiplier share incl. pending |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a: perfect, lower route | 6958 | 1656 | 4330 | 962 | 0 | 0 | 24.4 % | 50.6 % | 50.1 % |
| b: perfect, wild rails | 13321 | 1656 | 7220 | 4049 | 500 | 533 | 11.9 % | 73.9 % | 72.6 % |
| c: wild rails + catch | 17241 | 1656 | 7220 | 4049 | 4420 | 613 | 9.4 % | 73.6 % | 72.3 % |

### Q1d score split at 60 s (median per column; shares are aggregate over all seeds)
| bot | score | distance x2 | trick | grind | bonus | unbanked pending | distance share | multiplier share of banked trick+grind+bonus | multiplier share incl. pending |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a: perfect, lower route | 14423 | 3816 | 8760 | 1935 | 0 | 1167 | 26 % | 52.2 % | 53.1 % |
| b: perfect, wild rails | 28496 | 3816 | 15010 | 8142 | 1000 | 4642 | 13.9 % | 73.1 % | 73.5 % |
| c: wild rails + catch | 35816 | 3816 | 15010 | 8142 | 8680 | 6002 | 11 % | 72.9 % | 73.4 % |

### Q1e banking behaviour (does the 0.65 s calm-roll rule fire?)
| bot | banks/min before cap (0-20 s) | banks/min at cap (20-120 s) | gap between banks at cap, s: median (p10-p90) | longest gap, s | points per bank at cap: median (p10-p90) | multiplier at bank: median | mean multiplier per award | time with open combo | bank surface motifs | combo drops (ZU KURZ) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a: perfect, lower route | 18 | 16.4 | 2.2 (1.9-6) | 9.2 | 220 (100-2703) | 1 | 2.25 | 58.7 % | deck 30%, rest 29%, fork 21%, fork-exit 12%, log 9% | 0/run |
| b: perfect, wild rails | 9.9 | 11.6 | 2.4 (1.9-9.8) | 9.9 | 220 (100-6497) | 1 | 3.71 | 70.3 % | deck 44%, rest 43%, log 13% | 0.4/run |
| c: wild rails + catch | 9.9 | 11.6 | 2.4 (1.9-9.8) | 9.9 | 300 (180-8494) | 1 | 3.71 | 70.3 % | deck 44%, rest 43%, log 13% | 0.4/run |