# Streakly

A small habit tracker that runs in one web page. Add the habits you want to keep, tick them off each day, and watch your streaks grow.

No account, no server, no tracking. Your data stays in your browser, and it works offline.

## What it does

- **Daily check-off:** one tap marks a habit done for today. A progress bar shows how much of today is done.
- **Streaks:** see your current streak and your best ever for each habit. A streak stays alive until the end of the day, so not having ticked today yet does not reset it.
- **Fix the past:** the last 7 days sit under each habit, so you can tick a day you forgot.
- **Calendar heatmap:** open a habit to see the last six months as a calendar, with your streak, best streak, total days done and your rate over the last 30 days. Tap any past day to change it.
- **History for all habits:** a second heatmap shows how much of each day's habits you kept.
- **Backup:** export everything to a JSON file and import it again on another device or browser.
- **Three languages:** English, French and Arabic, with a right-to-left layout for Arabic. The app picks your browser's language and remembers your choice.
- **Light and dark:** follows your system theme.

## Use it

Open `index.html` in a browser. That's it.

To serve it locally instead:

```
npm start
```

Then go to http://localhost:8000.

## Tests

The streak logic and the translations have unit tests that run on Node's built-in test runner, with no packages to install:

```
npm test
```

## Files

- `index.html`: the page, its styles and the interface code
- `streak.js`: dates, streaks, the heatmap grid, stats and import checks
- `i18n.js`: English, French and Arabic strings, with plural rules
- `test/`: unit tests

## How streaks are counted

Days are stored as local calendar dates (`YYYY-MM-DD`), so changing time zone or daylight saving never moves a tick to another day. The current streak counts back from today, or from yesterday if today is not ticked yet. The 30-day rate only counts days since the habit was created.

## License

MIT
