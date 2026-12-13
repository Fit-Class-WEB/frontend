# FitClass Frontend

**[Open FitClass](https://frontend-ecru-nine-50.vercel.app/)** · [Backend status on Render](https://fitclassbackend.onrender.com) · [Vercel deployment details](https://vercel.com/zinwai0506s-projects/frontend/DXwS32vVbtcAdJ5xA41tiXNF8eif)

FitClass helps beginners turn a fitness goal and training schedule into weekly workout and meal plans. The React frontend runs on Vercel and connects to the [Express backend](https://github.com/Fit-Class-WEB/backend) on Render.

See the [full project guide](PROJECT.md) for database design, plan generation, and setup instructions for both repositories.

## Features

- Set your goal, experience level, and weekly workout frequency.
- Browse and filter 70 exercises and 36 meals.
- Generate weekly plans and see today's workouts and meals on the dashboard.
- Swap exercises, adjust portions, and see daily nutrition totals update.

## Frontend stack

The app uses React and React Router for screens and navigation, Tailwind CSS and Lucide for the interface, and Vite for development and production builds.

For a hosted build, set `VITE_API_URL=https://fitclassbackend.onrender.com/api` before running `npm run build`.

## Local setup

Start the Express API and PostgreSQL using the instructions in the [backend repository](https://github.com/Fit-Class-WEB/backend).

From this repository, install dependencies and copy the environment template.

```sh
npm ci
cp .env.example .env
npm run dev
```

Open [FitClass](http://localhost:5173/). The frontend uses `http://localhost:5000/api` by default. If the backend runs on port 5050, set `VITE_API_URL=http://localhost:5050/api` in `.env` and restart Vite.

Use `npm run lint` to check the source and `npm run build` to create a production build in `dist/`.
