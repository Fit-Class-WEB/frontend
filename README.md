# FitClass Frontend

FitClass is a React app for browsing exercises and meals and building weekly workout and meal plans.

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
