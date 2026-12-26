# FoodVerse on Render

## Existing web service

1. Copy the updated files into the existing Git repository. Keep backend, admin, frontend and render.yaml at its top level. Commit and push to the branch connected to Render. Keep real .env files out of Git.
2. In the service settings use Node, root directory `backend`, build command `npm ci`, start command `npm start`, and health check path `/health`. Remove old Node version overrides or set NODE_VERSION to 24.24.0. Let Render provide PORT.
3. In Environment, set the following values before deploying.

| Name | Value |
| --- | --- |
| MONGODB_URI | Atlas Drivers URI with real DB username, encoded password and database name before the query string. Preserve the Atlas query options. |
| JWT_SECRET | Keep your existing secure key. For a new key, run the command below locally and paste its output into Render only. Replacing this signs out existing users. |
| FRONTEND_URL | Actual browser origins separated by commas, e.g. https://shop.example.com,https://admin.example.com |
| NODE_ENV | production |

Generate a secret locally if needed:

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

4. In Atlas, verify that the cluster is active and the database user has read/write access to the app database. Add the service's Render outbound IP ranges to the Atlas project IP access list.
5. Deploy the latest commit. Open the service URL followed by /health and check for HTTP 200 and ready. Then request /api/food/list. An empty menu can mean the database is empty.
6. Set VITE_BACKEND_URL in the frontend and admin build environments to the HTTPS service origin without /api or a trailing slash. Rebuild both apps.

## New service only

Use render.yaml with Render Blueprints to create a new service. Provide MONGODB_URI and FRONTEND_URL when prompted. The Blueprint generates JWT_SECRET. Existing manual services need the settings above.

## Diagnostics

- Missing package.json means the selected root likely does not contain the backend files.
- A missing or placeholder variable stops startup. Do not copy the example values unchanged.
- MONGO_URI is accepted by the API as a fallback. Prefer MONGODB_URI because the admin and seed scripts use it.
- HTTP 503 on /health means MongoDB is unavailable. The server retries transient startup errors up to four attempts. Check logs for authentication, URI, DNS or network errors. The homepage alone only confirms that HTTP is listening.
- If the API works directly but browser requests fail, verify both frontend origins and the client build settings.
- Render free storage is temporary. Store uploaded images externally for durable storage.

## FoodVerse deployment check

Set FRONTEND_URL=https://food-verse-mern-app.vercel.app and optionally ADMIN_URL to the admin origin on Render. The customer origin is included in the server allowlist. Change that entry if you move domains. In both Vercel projects set VITE_BACKEND_URL=https://foodverse-mern-app.onrender.com and redeploy.

From the repository root run `node backend/scripts/checkDeployment.js`. If Render reports 503 hibernate-wake-error, check the service status, latest deployed commit, Events and Logs, then restart or redeploy the corrected build. Responses generated before Express starts cannot be fixed with CORS middleware. If the routing error persists without any startup logs, contact Render with the request ID and UTC timestamp.

## Checkout update

Use npm start in backend. The included backend/start file also supports a dashboard still configured with node start. Keep the existing working Atlas URI and JWT secret. Deploy the backend first, then redeploy the Vercel frontend. The new checkout defaults to COD. Online checkout is shown only if the API reports both Razorpay credentials configured. Keys belong on the server only.

For a test order, use a development database and test account. Add a dish, choose COD, submit once and compare the confirmation ID with My Orders. If a prior attempt ended on an empty cart, check My Orders before submitting another order.
