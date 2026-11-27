# Shri Balwar Gramin Inter College — Official School Website
### करनपुर, आज़मगढ़, उत्तर प्रदेश (Karanpur, Azamgarh, Uttar Pradesh, India)
**Nursery to Class 12 | नर्सरी से कक्षा 12वीं तक**

> **शिक्षा, संस्कार और सफलता की ओर एक कदम**  
> *"Quality Education, Bright Future"*

---

## 🌟 Overview

This is a modern, responsive, professional, and accessible school website built for **Shri Balwar Gramin Inter College**, situated in **Karanpur, Azamgarh, Uttar Pradesh, India**. 

The portal is designed to serve parents, students, teachers, and school administration with an aesthetic combination of **Deep Navy Blue (`#0A1E3D`)**, **Saffron / Golden Amber (`#F79009` / `#FACC15`)**, and **Crisp White**.

---

## 🚀 Key Features

1. **Instant Bilingual Switcher (English & हिन्दी)**:
   - Toggle seamlessly between English and Hindi at any time using the header language switch pill (`हिन्दी` / `English`).
   - Every single section, heading, card, form, and notice dynamically translates.

2. **Hero & Institutional Identity**:
   - High-definition Indian school campus imagery, national tricolor, welcoming entrance.
   - Tagline: *"Quality Education, Bright Future"* & *"शिक्षा, संस्कार और सफलता की ओर एक कदम"*.
   - Direct CTA buttons: **Admission Enquiry**, **Explore Our School**, and **Contact Us**.
   - Live announcement ticker with pause-on-hover marquee.

3. **About Us Section**:
   - Institutional purpose, values (Discipline, Academic Excellence, Character Development, Rural Empowerment).
   - Principal's Desk message (with clearly marked editable placeholders so no unofficial records are invented).
   - Vision & Mission.

4. **Academics Section (Nursery to Class 12)**:
   - **Pre-Primary Wing**: Nursery, LKG, UKG.
   - **Primary Wing**: Classes 1 to 5.
   - **Upper Primary Wing**: Classes 6 to 8.
   - **Secondary Wing**: Classes 9 and 10 (High School Board preparation).
   - **Senior Secondary Wing**: Classes 11 and 12 (Intermediate with editable streams: Science, Humanities/Arts, Commerce).
   - Subject breakdowns, highlights, and curriculum outlines for each stage.

5. **Campus Facilities (Configurable)**:
   - Classrooms, Library, Science Labs, Computer Education, Sports & Ground, Safe Drinking Water, Clean Campus, and Rural Transport Connectivity.
   - Marked with configurable status badges as per institutional requirements.

6. **Interactive Photo Gallery**:
   - Filterable tabs: Campus, Classrooms, Science & Labs, Sports Day, Cultural Programs.
   - High-definition lightbox modal preview with zoom, captions, and keyboard/arrow navigation.

7. **Live Notice Board**:
   - Filter by: All, Admissions, Examinations, Parent Circulars, Events, Holidays.
   - Instant search bar by keywords.
   - Expandable notice drawers with printable circular option.

8. **Admission Enquiry System**:
   - Validated form fields: Student Name, Parent/Guardian Name, 10-digit Mobile Number, Class Applying For (Nursery to 12th dropdown), Previous School, and Message.
   - Loading indicator, validation error highlighting, and mock backend synchronization.
   - Generates a unique **Enquiry Reference Number** (e.g., `SBGIC-2026-4821`).
   - Stores submitted enquiries in browser `localStorage` for offline / administrative review.
   - Quick floating enquiry button and modal popup.

9. **Contact & Location**:
   - School Campus Address: Karanpur, Azamgarh, Uttar Pradesh, India.
   - Phone and official email placeholders.
   - Visiting hours and office schedule.
   - Interactive Google Maps embed card with direct directions link.
   - General enquiry contact form with validation.

---

## 🛠️ Technology Stack

- **Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite 6/8](https://vitejs.dev/)
- **Styling**: [Tailwind CSS 3.4](https://tailwindcss.com/) with PostCSS & Autoprefixer
- **Icons**: [Lucide React](https://lucide.dev/)
- **Typography**: Google Fonts (*Outfit*, *Noto Sans Devanagari*)

---

## 💻 Running the Project Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
- `npm` (comes with Node.js)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```
The development server will start at:
```
http://localhost:5173/
```
Open this URL in any modern browser (Chrome, Edge, Firefox, Safari).

### 3. Build for Production
To generate an optimized, minified production build:
```bash
npm run build
```
The compiled files will be output to the `dist/` folder.

### 4. Preview the Production Build
```bash
npm run preview
```

---

## 📝 How to Edit School Details, Notices & Content

All textual content, contact details, principal's message, notices, facilities, and academic lists are centralized in one easy-to-edit file:

📁 **[`src/data/content.ts`](./src/data/content.ts)**

### 1. Updating Phone Number, Email, and Address
Open `src/data/content.ts` and update the `SCHOOL_INFO.contact` object:
```typescript
contact: {
  phone: '+91 9452617860',
  email: 'shashiyadav9452617860@gmail.com',
  officeHoursEn: 'Monday to Saturday: 8:00 AM - 2:00 PM',
  officeHoursHi: 'सोमवार से शनिवार: सुबह 8:00 से दोपहर 2:00 बजे तक',
  addressEn: 'Village & Post: Karanpur, District: Azamgarh, Uttar Pradesh, PIN - 276128',
  addressHi: 'ग्राम व पोस्ट: करनपुर, जनपद: आज़मगढ़, उत्तर प्रदेश, पिन - 276128',
}
```

### 2. Updating Principal's Name & Message
In `src/data/content.ts`, update `SCHOOL_INFO.principalDesk`:
```typescript
principalDesk: {
  nameEn: 'Dr. [Principal Name]',
  nameHi: '[प्रधानाचार्य का नाम]',
  messageEn: 'Welcome message in English...',
  messageHi: 'हिंदी में संदेश...',
}
```

### 3. Adding or Updating Notices
In `src/data/content.ts`, add or edit items in `NOTICES_LIST`:
```typescript
{
  id: 'notice-new',
  titleEn: 'Half-Yearly Examination Timetable Released',
  titleHi: 'अर्धवार्षिक परीक्षा समय-सारणी जारी',
  date: 'October 2026',
  category: 'exam', // 'admission' | 'exam' | 'holiday' | 'event' | 'circular'
  isNew: true,
  detailsEn: 'Exam details in English...',
  detailsHi: 'हिंदी में परीक्षा विवरण...'
}
```

### 4. Changing School Photos
To replace any sample photo with real school photos, simply replace the image files in:
📁 `public/images/`
- `public/images/hero_campus.jpg` — Main campus exterior hero photo
- `public/images/classroom.jpg` — Classroom and student learning photo
- `public/images/labs.jpg` — Science & computer laboratory photo
- `public/images/sports.jpg` — Sports day / athletics photo
- `public/images/cultural.jpg` — Cultural function / annual day photo
- `public/images/library.jpg` — Library and reading hall photo

---

## 🌐 Deployment Guide

### Deploying to Vercel (Recommended, Free & Fast)
1. Push this project to a GitHub repository.
2. Sign in to [Vercel](https://vercel.com/) and click **"Add New Project"**.
3. Select your GitHub repository.
4. Framework preset will automatically detect **Vite**.
5. Click **"Deploy"**. Your school website will be live worldwide in less than 2 minutes!

### Deploying to Netlify
1. Drag and drop the `dist/` folder into [Netlify Drop](https://app.netlify.com/drop), or connect your GitHub repository with Build Command `npm run build` and Publish Directory `dist`.

### Deploying to a Traditional Web Server / CPanel
1. Run `npm run build` locally.
2. Upload all contents inside the `dist/` folder to your server's `public_html/` or web root directory.

---

## 🗄️ Supabase Database Integration

The **"Send a General Message / Query"** contact form is integrated with **Supabase** to store enquiries into the `enquiries` table with timestamps.

### Step 1: Create the Table in Supabase
1. Open your Supabase Dashboard: [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Go to **SQL Editor** on the left menu.
3. Open or copy the script from [`supabase_setup.sql`](./supabase_setup.sql) and click **Run**:
```sql
CREATE TABLE IF NOT EXISTS public.enquiries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    subject TEXT DEFAULT 'General Query',
    message TEXT NOT NULL
);

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public insert for enquiries" 
ON public.enquiries FOR INSERT TO anon, authenticated WITH CHECK (true);
```

### Step 2: Add Your Credentials to `.env`
In the root directory, open `.env` and add your project keys:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-actual-anon-key
```
The contact form will immediately show a green **"Supabase Database: Connected"** status badge and begin saving submissions in real time to your cloud database!

---

*श्री बालवर ग्रामीण इंटर कॉलेज (Shri Balwar Gramin Inter College), करनपुर, आज़मगढ़, उत्तर प्रदेश.*

