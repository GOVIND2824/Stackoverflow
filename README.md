# Stack Overflow Clone

A React and Express question-and-answer site backed by MongoDB. The [website](https://govindstack-overflow-clone.netlify.app/) runs on Netlify. Requests under `/api` go to the Express project on Vercel.

## Local development

Use Node.js 22. In `server`, run `npm ci` and copy `.env.example` to `.env`. Set `MONGODB_URI` to your local or Atlas database and set `JWT_SECRET` to a random secret (at least 32 characters). Run `npm start`. In a second terminal, run `npm ci` and `npm start` in `client`. The React development server uses the API on port 5000 by default.

## Deployment

- Use the existing Atlas database that contains the `users` and `questions` collections. The original URI omitted the database name, so check `test` first. Rotate the previously committed database user's password in Atlas and configure the deployment's network access.
- In the Vercel project `stackoverflow`, set the root directory to `server`, choose the Express preset, and use Node.js 22. Store a freshly rotated `MONGODB_URI` and a new `JWT_SECRET` in the server environment. Keep production database credentials out of preview environments.
- Deploy the backend. Its root returns the service name. `/health` returns HTTP 200 when the server configuration and database connection are ready, or 503 when they are unavailable.
- Deploy the frontend to the existing Netlify site. The repository's `netlify.toml` supplies the build settings. `client/public/_redirects` sends API traffic to the Vercel service and serves the React app for bookmarked page URLs. For a manual Netlify deployment, upload the contents of the built `client/build` directory.
- Check `/api/health` on the Netlify site. Use a test account to sign up, log out, log back in, and post a question before sharing the link.
