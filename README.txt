COORS LIGHT CUP SITE - HOW TO UPDATE

Colors/fonts ........ style.css (top of file, the :root block)
Menu items .......... site.js (the PAGES list at the top)
Dates/location ...... data/event.json
Everything else ..... data/*.json  (schedule, teams, handicaps, results, costs, food, lodging, contact)

Table pages: add rows like  ["Fri", "8:00 AM", "Tee off", "Main Course"]
Card pages (food, lodging, contact): add cards like
  {"title": "Hotel Name", "text": "Details", "link": "https://...", "linkLabel": "Book"}

Keep CLC_Logo.png and CLC.png in the same folder (already in your repo).
Note: opening the files directly from your computer won't load the data files.
View it on GitHub Pages, or run:  python3 -m http.server  and open localhost:8000

SECRET PHOTOS
Configured in data/secrets.json. Put the image files in the same folder as index.html.
 - DougCat.png ........ tap the (c) symbol in the footer 3 times quickly
 - LostBet.jpg ........ click the "Food allergies?" link on the Food page
Change the image name, caption, or tap count in secrets.json.
The Food page link is set in data/food.json ("links"); its "secret" must match an "id" in secrets.json.

ADD TO CALENDAR
In data/event.json set "startDate" (and "endDate" for multi-day) as YYYY-MM-DD, e.g. "2027-06-11" and "2027-06-13".
The two calendar buttons appear on the home page once startDate is filled in. "date" is the text people see (e.g. "June 11-13, 2027").
Optional: "address" (used for the calendar location) and "calendarNote" (text in the calendar entry).
