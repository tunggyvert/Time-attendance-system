# Time Attendance System (Face Scan & GPS)

A modern Web Application for employee time attendance, featuring Face Scan (Photo capture) and GPS location validation. Built with **Next.js**, **Tailwind CSS**, and **Supabase**.

## 🌟 Features

- **Authentication**: Login and Registration system using Supabase Auth.
- **GPS Validation**: Automatically checks if the employee is within the allowed distance from the office before allowing check-in.
- **Face Scan / Photo Capture**: Captures employee photos during check-in and uploads them securely to Supabase Storage.
- **Shift Management**: Supports different shift types (Morning, Night, etc.).
- **Admin Dashboard**: View and filter check-in logs by date and shift.

---

## 📂 Project Structure

The project uses the Next.js **App Router** (`src/app`).

```text
src/
├── app/
│   ├── admin/       # Admin Dashboard UI for viewing employee logs
│   ├── api/         # Next.js API Routes (Backend logic)
│   ├── auth/        # Login and Registration UI pages
│   ├── check-in/    # Main Check-in page with Webcam & GPS status
│   ├── dashboard/   # Employee dashboard (if applicable)
│   ├── layout.tsx   # Root layout
│   └── page.tsx     # Landing page
├── components/      # Reusable UI components (e.g., GpsStatus.tsx)
├── lib/             # Utility functions
│   ├── geo.ts       # GPS calculation and Office coordinates config
│   └── supabase.ts  # Supabase client instantiation
└── ...
```

---

## 📡 API Reference

All API routes are located under `src/app/api/`.

### 1. `POST /api/check-in`
Handles the employee check-in process.
- **Validates** GPS coordinates and shift data.
- **Uploads** the captured photo (Base64) to the Supabase `avatars` storage bucket.
- **Inserts** a new record into the `time_logs` table.

### 2. `POST /api/login`
Authenticates users.
- Signs in via Supabase Auth using email and password.
- Fetches the user's profile to return their `role` and `full_name`.

### 3. `POST /api/register`
Registers new users (typically managed by HR/Admin).
- Uses the Supabase Admin Service Role to create users **without** requiring email confirmation.
- Automatically creates or updates the user profile with their full name.

### 4. `GET /api/logs`
Fetches attendance logs for the Admin Dashboard.
- Supports query parameters `?date=YYYY-MM-DD` and `?shift=Morning` to filter results.

---

## ⚙️ Configuration & Setup

### 1. Prerequisites
- Node.js (v18 or newer recommended)
- A [Supabase](https://supabase.com) Account

### 2. Install Dependencies
Clone the repository, then run:

```bash
npm install
# or yarn install / pnpm install
```

### 3. Environment Variables
Create a `.env.local` file in the root directory and copy the contents from `.env.local.example`. You will need to fill in your Supabase credentials:

```ini
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 4. Configure Office GPS Location
Update your office coordinates and the allowed check-in radius in `src/lib/geo.ts`:

```typescript
export const OFFICE_LAT = 13.7563; // Replace with your Office Latitude
export const OFFICE_LNG = 100.5018; // Replace with your Office Longitude
export const MAX_DISTANCE_METERS = 2050; // Allowed check-in radius in meters
```

### 5. Run the Local Development Server

```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚀 Deployment (Vercel)

Deploying this Next.js app on **Vercel** is highly recommended since Vercel natively supports Next.js.

1. **Push to GitHub**: Make sure your code (including changes to `geo.ts`) is pushed to a Git repository.
2. **Import Project**: Log in to [Vercel](https://vercel.com/) and click **Add New** > **Project**. Select your repository.
3. **Set Environment Variables**: In the Vercel deployment settings, under the **Environment Variables** section, add your Supabase keys (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
4. **Deploy**: Click the Deploy button. Once finished, Vercel will provide you with a live URL.

### Database Notes (Supabase)
Your database, tables (`profiles`, `time_logs`), and storage bucket (`avatars`) are hosted continuously on Supabase. Deploying on Vercel affects only the frontend and API layers.
