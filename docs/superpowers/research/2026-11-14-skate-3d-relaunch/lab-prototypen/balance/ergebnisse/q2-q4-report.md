### Q2 jump-press windows (bot on lower route, 1488 jumps)
| speed m/s | jumps | window no steering ms | window with best air steer ms | no straight window at all | ideal press: m before edge | latest press: m before edge | time on surface ms |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 8.5-15 | 100 | 750 (617-883) | 1342 (1317-1367) | 0.0 % | 3.6 (2.4-5.1) | -1.7 (-1.8--1.6) | 1342 (1317-1367) |
| 15-22 | 100 | 483 (367-602) | 733 (367-1100) | 0.0 % | 4.4 (1.1-8.7) | -0.3 (-2.5-3.6) | 842 (367-1283) |
| 22-30 | 150 | 650 (450-667) | 1317 (1117-1350) | 0.0 % | 5.6 (3.2-6.6) | -3.2 (-3.6--2.8) | 1617 (1233-1818) |
| 30-36 | 1138 | 667 (367-700) | 1217 (383-1383) | 0.0 % | 7.8 (2.3-16.3) | -3.9 (-4.2-7.1) | 1267 (383-1950) |

### Q2 by target motif at top speed band 30-36
| target motif | jumps | window no steering ms | with best air steer ms | no straight window |
| --- | --- | --- | --- | --- |
| deck | 173 | 683 (667-700) | 1350 (1267-1383) | 0.0 % |
| fork | 182 | 667 (383-700) | 1267 (383-1283) | 0.0 % |
| fork-exit | 79 | 900 (850-917) | 1267 (1217-1283) | 0.0 % |
| log | 65 | 683 (667-683) | 1367 (1350-1383) | 0.0 % |
| precision | 254 | 558 (367-617) | 1117 (1050-1167) | 0.0 % |
| rail | 185 | 367 (350-400) | 400 (367-1067) | 0.0 % |
| rest | 200 | 667 (383-683) | 1350 (383-1383) | 0.0 % |

### Q3 preview: seconds between the landing surface entering the screen and the LATEST viable press (median, p10-p90)
| speed m/s | near edge 16:10 | far edge 16:10 | near edge phone landscape | near edge phone portrait |
| --- | --- | --- | --- | --- |
| 8.5-15 | 0.93 (0.82-1.03) | 0.00 (0.00-0.00) | 1.00 (0.82-1.18) | 0.93 (0.82-1.03) |
| 15-22 | 0.53 (0.50-0.58) | 0.07 (0.00-0.18) | 0.53 (0.50-0.58) | 0.53 (0.50-0.58) |
| 22-30 | 0.73 (0.50-0.75) | 0.00 (0.00-0.00) | 0.73 (0.50-0.75) | 0.73 (0.50-0.75) |
| 30-36 | 0.75 (0.45-0.77) | 0.00 (0.00-0.08) | 0.75 (0.45-0.77) | 0.75 (0.45-0.77) |

### Q3 rider height on screen (CSS px), model 1.92 x scale 1.65 = 3.17 units
| viewport | at 8.5 m/s | at 36 m/s |
| --- | --- | --- |
| 1440x900 | 136 px (view 33.6 u) | 61 px (view 74.4 u) |
| 844x390 | 74 px (view 36.4 u) | 36 px (view 74.4 u) |
| 390x844 | 37 px (view 33.6 u) | 17 px (view 74.4 u) |

### Q4 human-like survival (cap 90 s)
| bot | timing sigma ms | survival s | reached 90 s | speed at death m/s | score | killed while aiming at |
| --- | --- | --- | --- | --- | --- | --- |
| no steering | 40 | 90.0 (90.0-90.0) | 100 % | - | 29949 (26168-35117) |  |
| no steering | 80 | 86.7 (8.9-90.0) | 50 % | 36.0 (21.2-36.0) | 27171 (675-36019) | precision 53%, rail 30%, fork 13%, rest 3% |
| no steering | 120 | 25.3 (8.1-90.0) | 12 % | 36.0 (20.7-36.0) | 6366 (446-32366) | precision 49%, rail 28%, fork 9%, rest 6%, deck 6%, log 2% |
| no steering | 160 | 8.9 (3.7-32.2) | 0 % | 21.8 (14.0-36.0) | 783 (250-9589) | precision 40%, rail 23%, fork 15%, rest 8%, fork-exit 7%, deck 7% |
| air correction after 250 ms | 40 | 90.0 (90.0-90.0) | 100 % | - | 29949 (26168-35117) |  |
| air correction after 250 ms | 80 | 90.0 (18.3-90.0) | 60 % | 36.0 (21.2-36.0) | 29463 (2814-36218) | precision 38%, rail 33%, fork 17%, rest 13% |
| air correction after 250 ms | 120 | 32.7 (8.5-90.0) | 13 % | 36.0 (21.3-36.0) | 12351 (446-32817) | precision 48%, rail 31%, fork 10%, rest 6%, deck 4%, log 2% |
| air correction after 250 ms | 160 | 10.4 (3.7-56.5) | 3 % | 22.1 (14.0-36.0) | 973 (271-18579) | rail 34%, precision 33%, fork 12%, rest 9%, deck 7%, fork-exit 3%, log 2% |
