# Why two ad reports don't match

Two small tools that share one engine:

- **Check two files:** https://shahoud867.github.io/Portfolio/gap/ compares two CSV exports in the browser and names the likely causes of the difference.
- **Daily check:** https://shahoud867.github.io/Portfolio/gap/watch/ makes a Google Ads script that does the same every day against a BigQuery table and sends an email.

`engine.js` has no dependencies and no network code. It corrects report B one cause at a time and keeps a correction only if the rows really get closer to report A. So the amounts of all causes plus the open rest always add up to the full difference.

## Run the tests

Node 20 or newer, nothing to install:

    node --test engine.test.mjs watch.test.mjs
    node bench.mjs 300     # plants known mistakes and counts how often they are named

## Limits

- It compares days and campaigns, not single clicks, and it cannot say which report is right.
- The test reports are made up. Real files are messier.
- The daily check was tested with stand-ins for Google Ads and BigQuery, not in a live account.

Made by Shahoud Shahid with AI tools.
