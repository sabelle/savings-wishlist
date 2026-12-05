# savings-wishlist
wishlist tracker with a twist, inspired by "girl math" in pop culture; tracking how much you save

## Run locally

Start PostgreSQL from the repo root with `docker compose up -d db`. Create
`backend/.env` with the database URL for the local Compose service.

```dotenv
DATABASE_URL=postgresql://myapp:1234@127.0.0.1:5432/myapp
```

From `backend`, install dependencies, create the tables, and start Express.
Run `db:init:auth` before `db:init:items`, because items belong to users.

```sh
npm install
npm run db:init:auth
npm run db:init:items
npm run dev
```

`npm run dev` restarts the server when a backend file changes. Use `npm start`
to run it without restarting.

Run `npm run db:init:items` again after pulling changes to the items table. It
only adds what is missing and keeps existing items.

To try purchase decisions without waiting 14 days, sign up in the app, then load
sample items (some ready to decide, some already bought or passed on):

```sh
npm run db:seed:demo -- you@example.com
```

In another terminal, run the frontend from `frontend`.

```sh
npm install
npm run dev
```

Open the Vite URL to sign up or sign in. Vite proxies `/api` to port 3000 by
default. If you set a different backend port, set `BACKEND_URL` when starting Vite.
