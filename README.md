# Mizan — Study Planner

A small study planner that does the dividing for you. Enter each exam with its date and its topics, and the page works out how many topics you need to get through each day to finish in time, then shows today's list.

## What it does

- Counts the days left for every exam and splits the topics you have not covered yet across those days.
- Shows a "Today" panel with the next few topics for each upcoming exam, nearest exam first.
- Tracks progress: tap a topic to mark it done, and the bar and the counters follow.
- Keeps everything in the browser with `localStorage`, so the plan is still there after a reload. Nothing leaves the machine.

## Built with

Plain HTML, CSS and JavaScript. No frameworks, no build step, no dependencies.

```
index.html   form, today panel, exam list
styles.css   layout, progress bars, topic chips
app.js       storage, the per-day split, rendering
```

## Running it

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```
