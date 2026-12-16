# GAMEWORLD — Firebase, Admin & Netlify Setup Guide

## 1. Firebase Authentication Setup
Google Sign-In is configured out of the box. To enable **Email & Password** registration, login, and password reset:
1. Open the [Firebase Console](https://console.firebase.google.com/) and select project `gen-lang-client-0822584881`.
2. Go to **Authentication -> Sign-in method**.
3. Click **Add new provider** -> **Email/Password**, enable it, and click **Save**.
4. Under **Authentication -> Settings -> Authorized domains**, add your Netlify domain (e.g., `your-site.netlify.app` or your custom domain).

## 2. Cloud Firestore & Indexes
- Security rules live in `firestore.rules` and are already deployed to database `ai-studio-f61efe7e-6267-4b46-b0ee-2f7341d37772`.
- Composite indexes for 2,000+ record scalability are defined in `firestore.indexes.json`. To deploy them via Firebase CLI:
  ```bash
  firebase deploy --only firestore:indexes
  ```

## 3. Admin Setup & Initial Catalog Sync
1. Sign in to GAMEWORLD (`/login`) using your verified admin Google account (`sr0632890@gmail.com`).
2. Navigate to `/admin`.
3. Click **Sync Sample Catalog to Firestore** to populate the 15 categories, 10 playable HTML5 sample games, and default site settings in Firestore.
4. To grant admin access to additional verified users, open **Admin Console -> Users** and click **Make Admin** (creates an `/admins/{uid}` grant document enforced by `firestore.rules`).

## 4. Netlify Deployment
The repository includes `netlify.toml` and `public/_redirects` for single-page routing and security headers.
1. Push the repository to GitHub/GitLab or deploy directly via Netlify CLI:
   ```bash
   npm install
   npm run build
   ```
2. In Netlify:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
3. Add your Netlify domain to Firebase Authentication **Authorized domains** so sign-in popups work in production.
