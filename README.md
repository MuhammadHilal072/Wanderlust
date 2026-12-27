# Wanderlust

A full-stack travel listings web app, inspired by Airbnb. Users can browse stays, search and filter listings, add their own listings with photos and a map location, and leave reviews.

> **Live demo:** coming soon. The app is not deployed yet.

## Features

- **Listings** — browse, create, edit, and delete travel listings (only the owner can edit or delete a listing)
- **Real search** — search by title, location, country, category, or description from the navbar
- **Category filters** — filter listings by category, and combine a category with a search
- **Authentication** — sign up, log in, and log out with Passport (local strategy)
- **Reviews** — logged-in users can review a listing; only the review author can delete their review
- **Image uploads** — listing photos are uploaded to Cloudinary; old images are deleted when a listing is deleted or its photo is replaced
- **Maps** — each listing page shows its location on a Mapbox map
- **Validation** — server-side validation with Joi and custom error handling
- **Sessions** — sessions are stored in MongoDB, with flash messages for user feedback
- **Seed script** — sample listings are geocoded with Mapbox and assigned to a demo owner

## Security

- CSRF protection on all state-changing forms
- Rate limiting on login and sign-up attempts
- Secure, `httpOnly` session cookie with `sameSite` in production
- Logout is a POST request, not a GET link
- User content is escaped before it is shown in pages and map popups
- Secrets are read from environment variables and are never committed

## Tech stack

| Area | Technology |
| --- | --- |
| Runtime | Node.js |
| Server | Express |
| Database | MongoDB with Mongoose |
| Templates | EJS with ejs-mate |
| Authentication | Passport (passport-local, passport-local-mongoose) |
| Image storage | Cloudinary (Multer upload) |
| Maps and geocoding | Mapbox |
| Validation | Joi |
| Security | csrf-sync, express-rate-limit, express-session |
| Sessions | connect-mongo, connect-flash |

## Project structure

| Folder / File | Purpose |
| --- | --- |
| `app.js` | App setup, sessions, authentication, CSRF, and routes |
| `models/` | Mongoose schemas: `listing`, `review`, `user` |
| `routes/` | Express routers for listings, reviews, and users |
| `controllers/` | Route logic for listings, reviews, and users |
| `views/` | EJS templates (`listings/`, `users/`, `layouts/`, `includes/`) |
| `utilities/` | Helpers: `ExpressError`, `wrapAsync`, CSRF setup, listing search |
| `schema.js` | Joi validation schemas |
| `middleware.js` | Login, owner, and validation middleware |
| `cloudConfig.js` | Cloudinary configuration and image deletion |
| `init/` | Script and data to seed sample listings |
| `public/` | Static CSS and JavaScript |

## Routes overview

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/listings` | All listings; supports `?q=` search and `?category=` filter |
| GET | `/listings/new` | New listing form (login required) |
| POST | `/listings` | Create a listing (login required) |
| GET | `/listings/:id` | Listing details, map, and reviews |
| GET | `/listings/:id/edit` | Edit form (owner only) |
| PUT | `/listings/:id` | Update a listing (owner only) |
| DELETE | `/listings/:id` | Delete a listing (owner only) |
| POST | `/listings/:id/reviews` | Add a review (login required) |
| DELETE | `/listings/:id/reviews/:reviewId` | Delete a review (author only) |
| GET / POST | `/signup` | Sign up |
| GET / POST | `/login` | Log in |
| POST | `/logout` | Log out |

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/MuhammadHilal072/Wanderlust.git
cd Wanderlust
npm install
```

### 2. Set up environment variables

Copy `.env.example` to a new file named `.env` in the project root, then fill in your own values:

```bash
cp .env.example .env
```

| Variable | What it is |
| --- | --- |
| `ATLASDB_URL` | MongoDB connection string (for example, MongoDB Atlas) |
| `SECRET` | Any long random string, used to sign session cookies |
| `CLOUD_NAME` | Cloudinary cloud name |
| `CLOUD_API_KEY` | Cloudinary API key |
| `CLOUD_API_SECRET` | Cloudinary API secret |
| `MAP_TOKEN` | Mapbox access token for maps and geocoding |
| `PORT` | Optional. Port for the server (default `8080`) |
| `NODE_ENV` | Optional. Set to `production` when deployed |

Never commit your real `.env` file. It is listed in `.gitignore`.

### 3. Run the app

```bash
npm start
```

Then open http://localhost:8080 in your browser.

## Seeding sample listings (optional)

> **Warning:** the seed script deletes all existing listings and replaces them with the sample listings. Do not run it on a database with real listings you want to keep.

1. Start the app and register at least one user. The seed script assigns the sample listings to the first user in the database.
2. Make sure `MAP_TOKEN` is set in `.env` (it is used to geocode each listing location).
3. Run:

```bash
node init/index.js
```

The seed script uses the same database as the app: it reads `ATLASDB_URL` from `.env`. If `ATLASDB_URL` is not set, it falls back to a local MongoDB database at `mongodb://127.0.0.1:27017/wanderlust`. The script prints which database it is using, without printing any credentials.

## Author

**Muhammad Hilal** — BS Computer Software Engineering student at UET Mardan, full-stack developer.

- GitHub: https://github.com/MuhammadHilal072
- LinkedIn: https://www.linkedin.com/in/muhammad-hilal-376197359/
