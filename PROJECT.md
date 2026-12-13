# FitClass | Weekly Workout and Meal Planner

**[Open FitClass](https://frontend-ecru-nine-50.vercel.app/)** · [Backend status on Render](https://fitclassbackend.onrender.com) · [Vercel deployment details](https://vercel.com/zinwai0506s-projects/frontend/DXwS32vVbtcAdJ5xA41tiXNF8eif)

FitClass helps beginners plan a week of workouts and meals around their fitness goal, experience level, and available training days. It was built for a college database course.

## Try the app

1. Open FitClass, create an account, and complete your fitness profile.
2. Generate a workout plan and a meal plan. Check the dashboard to see what's scheduled for today.
3. Swap an exercise or change a meal portion. Review the updated schedule and daily nutrition totals.

## Features

- Create an account, log in, and set up a profile with metric or imperial measurements.
- Pick a fitness goal, weekly workout frequency, and experience level.
- Browse and filter a library of 70 exercises and 36 meals.
- Generate, view, rename, regenerate, and delete weekly workout and meal plans.
- Add, edit, replace, or remove exercises and meals. See meal totals recalculate when portions or meals change.
- See today’s workouts and meals on the dashboard and switch between saved plans.

## Architecture

| Component | Technologies | Responsibility |
| --- | --- | --- |
| [Frontend](https://github.com/Fit-Class-WEB/frontend) | React, Vite, React Router, Tailwind CSS, Lucide | Displays the dashboard, catalogs, and plan editors |
| [Backend](https://github.com/Fit-Class-WEB/backend) | Node.js, Express, bcrypt, JWT | Authenticates users, generates plans, and serves the REST API |
| [Database](https://github.com/Fit-Class-WEB/backend/blob/main/database/schema.sql) | PostgreSQL, `pg` | Stores profiles, catalogs, and schedules and calculates nutrition totals |

The frontend runs on Vercel and calls the Render API at `https://fitclassbackend.onrender.com/api`. The backend uses parameterized SQL to access PostgreSQL.

## Database design

The project demonstrates Third Normal Form (3NF), primary and foreign keys, SQL joins and aggregates, CRUD operations, and transactions.

| Table | What it stores |
| --- | --- |
| `users` | Account names, unique emails, and password hashes |
| `user_profiles` | Fitness preferences and measurements stored in centimeters and kilograms |
| `fitness_goals` | Three goal templates and their calorie and macronutrient targets |
| `muscle_groups` | Seven muscle groups |
| `exercises` | Exercise names, descriptions, difficulty, type, and muscle group |
| `workout_plans` | Named weekly workout plans owned by users |
| `workout_days` | One row per weekday in a workout plan |
| `workout_exercises` | Exercises assigned to days, with sets, reps or duration, and rest |
| `meals` | Predefined meals and their calories and macros per serving |
| `meal_plans` | Named weekly meal plans with their saved goals and calorie targets |
| `meal_plan_items` | Meals assigned to days with their serving quantities |

- One to one. The profile's primary key is also a foreign key to the account. Each account can have one profile.
- One to many. A user can own many plans. A workout plan has seven days. Each exercise belongs to one muscle group. A fitness goal can be linked to many profiles, meals, and meal plans.
- Many to many. `workout_exercises` links days to exercises with the composite key `(day_id, exercise_id)`. `meal_plan_items` links plans to meals and gives each occurrence an ID so a day can contain extra servings or entries.

Each field stores one value (1NF). In `workout_exercises`, the number of sets depends on the combination of the day and exercise (2NF). Exercise descriptions, goal descriptions, and per-serving nutrition live in their own catalog tables (3NF). For example, an exercise description remains in `exercises` when the same exercise appears on several days. A meal plan's calorie target is the value selected when creating or regenerating that specific plan. Daily totals are computed from meal data and serving quantities.

Users can create, read, update, and delete their accounts, profiles, plans, and plan entries through the API. Catalog data is read-only through the app. Deleting an account cascades to its profile and plans. Deleting a plan cascades to its schedule and entries. See [backend/database/schema.sql](https://github.com/Fit-Class-WEB/backend/blob/main/database/schema.sql) for keys and constraints and [backend/database/queries.sql](https://github.com/Fit-Class-WEB/backend/blob/main/database/queries.sql) for commented JOIN, aggregate, subquery, and CRUD examples.

## How plan generation works

The workout generator reads the user's profile and chooses a seven-day split for their workout frequency. SQL joins exercises to muscle groups and filters them by experience. The generator selects exercises across each day's target groups, adds appropriate cardio for weight loss, and prioritizes resistance exercises and longer rests for weight gain. Seven-day schedules include light recovery movements. Timed exercises use duration in seconds and repetition-based exercises use reps.

The meal generator selects one breakfast, lunch, dinner, and snack for the plan's goal on each of the seven days. It rotates combinations and uses quarter-serving increments between 0.5 and 2 servings when generating. Protein and carbohydrate targets use 4 calories per gram. Fat uses 9 calories per gram. The app displays the difference between the targets and the actual planned totals. Targets are general, editable templates and nutrition values are estimates.

Each generator uses one PostgreSQL transaction. If any insert fails, `ROLLBACK` undoes the plan and its dependent rows. Regeneration also runs in a transaction so the existing schedule is restored if creation fails. Profile edits affect new plans. Regenerating a workout uses the current profile. Regenerating a meal plan keeps that plan's goal and lets the user adjust its saved calorie target.

## Local setup

Use Node.js 22.12 or newer and a running PostgreSQL server. PostgreSQL defaults to port 5432, Express to 5000, and Vite to 5173.

The frontend and backend are separate repositories. If you don't already have both folders, clone them into the same parent directory.

```sh
git clone https://github.com/Fit-Class-WEB/frontend.git
git clone https://github.com/Fit-Class-WEB/backend.git
```

From the directory containing both folders, install dependencies and copy the environment examples.

```sh
npm --prefix backend ci
npm --prefix frontend ci
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Set `DB_USER` and `DB_PASSWORD` in `backend/.env` to your PostgreSQL credentials. If your local PostgreSQL user is your computer username, set `DB_USER` accordingly. Set `JWT_SECRET` to a private value. You can generate one with `openssl rand -hex 32`. Keep your real `.env` files out of version control. Match the host and ports in the environment files if you use custom settings.

Use the same host, port, and database role as in `backend/.env` in the following commands. PostgreSQL prompts for a password when needed.

```sh
createdb -h localhost -p 5432 -U postgres FitClass
psql -h localhost -p 5432 -U postgres -d FitClass -v ON_ERROR_STOP=1 -f backend/database/schema.sql
npm --prefix backend run seed
```

If `FitClass` already exists, start with the `psql` command. The database name is case-sensitive. The seed reads the three original JSON files in `backend/database/data`. It imports 70 exercises, seven muscle groups, 36 meals, and three fitness goals. The exercise file includes an exercise type for each movement. The app reads the catalog from PostgreSQL. You can rerun the seed to update the catalog without duplicating rows.

Start the backend and frontend in separate terminals.

```sh
cd backend
npm run dev
```

```sh
cd frontend
npm run dev
```

Open [FitClass at localhost:5173](http://localhost:5173).

If another service already uses port 5000, set `PORT=5050` in `backend/.env` and `VITE_API_URL=http://localhost:5050/api` in `frontend/.env`. Restart both servers after changing these values.

To use Neon for PostgreSQL, see the [backend setup instructions](https://github.com/Fit-Class-WEB/backend/blob/main/README.md#neon-postgresql).

## Verification

Run `npm --prefix frontend run lint` and `npm --prefix frontend run build`.

For the API integration suite, create a disposable database named `fitclass_test`. The rollback test temporarily adds constraints to make generation fail partway through.

```sh
createdb -h localhost -p 5432 -U postgres fitclass_test
psql -h localhost -p 5432 -U postgres -d fitclass_test -v ON_ERROR_STOP=1 -f backend/database/schema.sql
DATABASE_URL= DB_NAME=fitclass_test npm --prefix backend run seed
DATABASE_URL= DB_NAME=fitclass_test FITCLASS_TEST_DATABASE=1 npm --prefix backend test
```

The test database uses the other connection settings from `backend/.env` or environment variables. The suite checks the original records, registration and login, profile updates, all 21 workout frequency and level combinations, all three meal goals, CRUD, plan ownership, nutrition totals, transaction rollback, and cascading deletion.
