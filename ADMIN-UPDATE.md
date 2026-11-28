# Admin panel update

## Install
1. Extract this zip INSIDE your existing `antixor-shop` folder and choose "Replace" when asked.
   Your `server/.env` is not touched.
2. Install the one new package and reload the demo data:
   ```
   cd server
   npm install
   npm run seed
   ```
   (The seed now adds product pictures, demo orders and the admin account.)
3. Restart: `npm run dev` from the main folder.

## Admin login
Sign in at http://localhost:5173/login with
`admin@antixor.com` / `Admin@1234`. You land on the admin panel (/admin).
Change the password by setting `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env` before running the seed.

Make your own account an admin: sign up on the site, then run
`npm run make-admin -- you@email.com` inside `server`.

## Photo uploads (free Cloudinary)
1. Create a free account at https://cloudinary.com
2. Dashboard shows Cloud name, API Key and API Secret.
3. Put them in `server/.env` as CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET and restart the server.

Without these, uploads are saved in `server/uploads` (fine for a demo, but deleted on free hosts like Render, so use Cloudinary when you deploy).
