# Dine Intelligence: video scripts and storyboards

Two deliverables, two audiences.

| | Launch film | Training videos |
|---|---|---|
| Audience | Leadership, F&B teams, the whole company | Hostesses, chefs, F&B managers |
| Job | Make people want it | Teach people to use it on day one |
| Length | about 2 min | 3 videos, 1:45 to 2:30 each |
| Tone | Cinematic, warm, about the guest | Calm, step by step, one action at a time |
| Picture | Stock footage + app on devices | App full screen, zooms and taps, short stock intro |
| Music | Understated piano/strings, builds once | Soft bed, low under the voice |

**Voice direction (ElevenLabs).** One voice for all videos: warm, unhurried, mid-30s to 40s, neutral international English with a light Indian or British accent. About 145 words per minute. Short pause between sentences, longer pause (0.8 s) between scenes. Never "salesy".

**Codes.** `L` stock footage, `A` app recording (scene id from `video/shots.mjs`), `T` title card. Times are targets; the edit follows the recorded voice.

**Rules.** No Taj or IHCL logos, no footage of their hotels. Every figure on screen comes from the simulation; nothing is presented as a pilot result. The end card carries the concept disclaimer.

---

## 1. Launch film: "One breakfast, five screens" (about 2:05)

| # | Time | Picture | Voiceover |
|---|---|---|---|
| L01 | 0:00–0:07 | Wide, sunlit hotel breakfast room, every table busy, slow push-in | Sunday, nine fifteen. The busiest hour in the hotel. |
| L02 | 0:07–0:13 | Guests waiting at a restaurant entrance; someone checks their watch | Every table is taken, and more guests are on their way down. |
| L03 | 0:13–0:19 | Host at a podium, phone ringing, looking down a list | At the door, nobody really knows how long the wait will be. Not the guest. Not the team. |
| T01 | 0:19–0:27 | Title on a deep teal field: **Dine Intelligence**. Below: *Breakfast capacity and guest experience* | Dine Intelligence gives everyone in that hour the same live picture, and a forecast of what happens next. |
| L04 | 0:27–0:31 | Guest in a hotel room, morning light, picks up the TV remote | It starts in the room. |
| A01 `film-tv-join` | 0:31–0:42 | App: in-room TV, framed as a television. Guest joins the queue | On the television, guests see the wait for their party at each restaurant, and join the queue without leaving the room. |
| L05 | 0:42–0:45 | Host holding a tablet at the restaurant entrance | |
| A02 `film-host-call` | 0:45–1:00 | App: host stand on an iPad. Slow push on the rings, tap the Room TV party, the fitting tables light up, tap T13 | At the host stand, every table shows when it is likely to free up. The host taps a party, sees the tables that fit, and makes the call. |
| A03 `film-tv-ready` | 1:00–1:07 | App: TV shows "Your table is ready. Please come down" | Upstairs, the guest is told exactly when to come down. |
| L06 | 1:07–1:12 | Chef plating a South Indian breakfast; steam, close-up | |
| A04 `film-kitchen` | 1:12–1:24 | App: kitchen wall screen. Tickets turn amber, a tap sends one to the pass | In the kitchen, orders arrive oldest first, change colour as they age, and flag every allergy, on a screen made to be read from across the pass. |
| L07 | 1:24–1:28 | Restaurant manager walking the floor with a laptop or tablet | |
| A05 `film-ops` | 1:28–1:40 | App: operations, alerts first, then measures against target | Managers see only what needs them. A long wait, a late ticket, a table running over, each with the place to act. |
| A06 `film-plan` | 1:40–1:50 | App: planning, seven-day staffing, demand heatmap | And every morning teaches the forecast, so next Sunday's team is planned before the first guest arrives. |
| L08 | 1:50–1:58 | Relaxed guests at breakfast, coffee being poured, laughter | Less waiting at the door. More time for what the morning is for. |
| T02 | 1:58–2:08 | End card: **Dine Intelligence**. *Starting with breakfast, at a first group of pilot hotels.* Small line: concept prototype, simulated data, not an IHCL product | Dine Intelligence. Starting with breakfast. |

Word count: about 200 words, so roughly 1:25 of voice inside 2:05 of picture, leaving the stock shots room to breathe.

---

## 2. Training: Host stand (about 2:30)

| # | Picture | Voiceover |
|---|---|---|
| H00 | Stock: host at an entrance with a tablet (4 s). Title: *Host stand* | This is your host stand. Here is how to run the door with it. |
| H01 `tr-host-overview` | Zoom on the top bar: time, counts, next table free | At the top: the time, how many tables are free, seated, held or being reset, and when the next table should free up. |
| H02 `tr-host-ring` | Zoom on a seated table and its ring | Colour shows each table's state. Around a seated table, the ring fills as guests get through their predicted stay, and the number is the minutes left. A red ring means they are staying longer than expected. |
| H03 `tr-host-sheet` | Tap the table, the details panel opens | Tap a table to see who is there, when they sat down, and when they should leave. The shaded range is the forecast. It narrows as orders and the bill come in. |
| H04 `tr-host-queue` | Zoom on the queue | On the right is the queue. Each party shows its size, how long it has waited, and its estimated wait. Room TV means they joined from their room. |
| H05 `tr-host-seat` | Tap a party, tables light up, tap the best fit, confirmation | To seat a party, tap it. Only the tables that fit stay lit, and the best fit is marked. Tap the table, and they are seated. |
| H06 `tr-host-undo` | Tap Undo in the confirmation | Tapped the wrong one? Every action can be undone for a few seconds. |
| H07 `tr-host-reset` | Tap a table, Guests have left, amber, Table is ready | When guests leave, tap the table and choose Guests have left. It turns amber while it is reset. When it is ready, tap Table is ready. |
| H08 `tr-host-walkin` | Free table, Seat a walk-in, choose 2 | For a walk-in, tap a free table, choose Seat a walk-in, and pick the party size. |
| H09 `tr-host-call` | Call a Room TV party, open Arriving, Arrived | Guests waiting in their room are called, not seated. Their TV tells them to come down, and the table is held for seven minutes. Under Arriving, tap Arrived when they reach you, or No-show to release the table. |
| H10 `tr-host-request` | Arriving: confirm a room request | Guests can also ask for a time from their room. Confirm or decline, and the answer appears on their TV. |
| H11 | Recap card: *Tap a party. Tap a table. Undo if needed.* | Tap a party, tap a table. The forecast does the counting. You make the call. |

## 3. Training: Kitchen screen (about 1:45)

| # | Picture | Voiceover |
|---|---|---|
| K00 | Stock: chef at the pass (4 s). Title: *Kitchen screen* | This screen hangs at the pass. It answers one question: what do I cook next? |
| K01 `tr-kit-overview` | Zoom on the top figures | Across the top: open tickets, how many are over fifteen minutes, and the average time from order to table. |
| K02 `tr-kit-ticket` | Zoom on one ticket | Each ticket shows the table, the covers, what to cook, and its age. The bar on top is green for eight minutes, amber until fifteen, then red. |
| K03 `tr-kit-allergy` | Zoom on a ticket with an allergy | Allergies and special requests are printed on the ticket, in red. Never hidden behind a tap. |
| K04 `tr-kit-bump` | Tap a ticket, it moves to At the pass, tap again, it leaves | When a dish is ready, tap the ticket. It moves to At the pass. When it has gone to the table, tap it again. |
| K05 `tr-kit-allday` | Zoom on All day | All day adds up every dish still to cook, across every ticket. Six dosas at once beats six tickets one by one. |
| K06 | Recap card: *Oldest first. Tap when ready. Tap when gone.* | No guest names, no bills, no revenue. Only what the kitchen needs. |

## 4. Training: Operations (about 2:00)

| # | Picture | Voiceover |
|---|---|---|
| O00 | Stock: manager on the floor (4 s). Title: *Operations* | Operations is for managers. Check it every fifteen minutes during service. |
| O01 `tr-ops-alerts` | Zoom on the alerts | It opens with what needs you. Each alert says what is wrong, where, and what to do, with a button that takes you straight there. |
| O02 `tr-ops-measures` | Zoom on the four measures | Below are four measures against target: average wait, forecast accuracy, table reset time and occupancy. Green is on target, amber is worth watching, red needs action. |
| O03 `tr-ops-chart` | Scroll to the chart | The chart compares this morning's occupancy with the forecast made at six, with the queue underneath. |
| O04 `tr-ops-check` | Zoom on Forecast check | Forecast check shows how close the system was on recent departures, fifteen minutes before guests left. |
| O05 `tr-ops-tables` | Scroll to Tables in service | Tables in service lists every table by expected departure, with its stage, its kitchen orders and its bill. |
| O06 `tr-ops-role` | Switch to Executive chef | What you see depends on your role. The executive chef gets the same picture, without billing or revenue. |
| O07 | Recap card: *If it says nothing needs you, nothing does.* | And when it says nothing needs you, nothing does. |

---

## Production checklist

1. Record app scenes: `node video/record.mjs all` (headless Chrome, 1920×1080, 30 fps, identical on every run).
2. Generate the voice, one file per row, with ElevenLabs.
3. Re-time scenes to the real voice lengths if needed, then re-record.
4. Approve and download the stock clips and music listed in `STOCK.md`.
5. Assemble with ffmpeg: device frames for the launch film, titles, music ducked under voice, export 1080p H.264.
