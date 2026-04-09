# takeUforward SWE Summer Intern Submission

This project implements a React component `WallCalendar`, styled with Tailwind. It is a calendar component to which displays month-wise dates. It also contains a notes panel showing the notes attached to a particular date or a range of dates.

To select a date (to view/modify it's notes), simply click/tap on it. To select a range of dates, click/tap on the starting date and drag to the end date. This will show the notes for all the dates contained in the range.

Clicking/tapping the month or year indicator will show up a drop-down selector to select month or year (currently limited to this year +- 10).

Live link: [https://tuf-task-eight.vercel.app/](https://tuf-task-eight.vercel.app/)

[![takeUforward Task Submission](https://img.youtube.com/vi/lJz7TsGlOIw/0.jpg)](https://www.youtube.com/watch?v=lJz7TsGlOIw)

## Choices
1. The project uses React instead of Next.js as there was no need to advance features like Routing or SSR.
2. For styling Tailwind is the most optimal choice because of its flexibility: it allows direct mapping of almost all CSS attributes without manually writing CSS, but rather specifying classes.
3. No local storage or backend is used as the assignment was meant to be "strictly frontend."

## Running
1. Clone the repository

2. Navigate into the folder and run the following command
```sh-session
npm install

npm run dev
```

3. Navigate to: [http://localhost:5173/](http://localhost:5173/)
