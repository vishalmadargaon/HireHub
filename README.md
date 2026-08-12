# 🎯 HireHub Candidate OS

A modern, high-performance Applicant Tracking System (ATS) and Candidate Operating System built with React, TypeScript, Tailwind CSS, Lucide Icons, and Vitest. Designed for talent acquisition teams, recruiters, and hiring managers to streamline pipeline management, candidate evaluations, interview scheduling, and team reviews.

---

## ✨ Features

- 📊 **Real-time Pipeline Analytics**: Summary metric cards tracking Total Candidates, Shortlisted profiles, Booked Interviews, and Hired candidates.
- 🔍 **Advanced Candidate Filtering**: Instant search across candidate names, roles, and skills, alongside status, role, and experience filters.
- 📋 **Candidate Management Table**: Sortable data grid with stage badges, quick status transition triggers, and interactive candidate profile actions.
- ➕ **Candidate Registration**: Modal form to register candidates with skills, experience, contact details, resume links, and initial pipeline stages.
- 👤 **Detailed Profile Modal**: Deep-dive candidate views with feedback logs, editable tags, stage transition controls, and archive capabilities.
- 📅 **Interview Scheduling**: Interactive booking modal to select interview rounds, assign dates/times, set interviewers, and add session agendas.
- ⚔️ **Candidate Comparison Matrix**: Multi-candidate side-by-side comparison tool matching skill overlaps, experience levels, education, and ratings.
- 📦 **Archive & Repository Management**: Dedicated archive system to keep active pipelines clean while preserving past candidate records with one-click restore.
- 📥 **Data Export**: Export candidate datasets to sanitized CSV or structured JSON files.
- 🧪 **Automated Test Suite**: 15 unit and component tests written in Vitest and `@testing-library/react`.

---

## 🛠️ Tech Stack

- **Frontend Framework**: React 18+ with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom glassmorphic aesthetics
- **Icons**: Lucide React
- **Testing**: Vitest, React Testing Library, jsdom
- **Quality Assurance**: TypeScript (`tsc --noEmit`), ESLint

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ or later
- npm or yarn / bun

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<YOUR_USERNAME>/hirehub-candidate-os.git
   cd hirehub-candidate-os
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   The application will be running at `http://localhost:3000`.

---

## 🧪 Running Tests

HireHub includes an automated test suite covering unit logic, UI component interactions, and modal state management.

- **Run unit & component tests:**
  ```bash
  npm test
  ```

- **Run linter / typecheck:**
  ```bash
  npm run lint
  ```

---

## 🌐 Deployment

### Deploying on Vercel

1. Push your repository to GitHub.
2. Go to [Vercel](https://vercel.com) and import your repository.
3. Configure project settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**.

For Single Page Application (SPA) routing, ensure a `vercel.json` rewrite configuration is included if necessary:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

## 📄 License

This project is licensed under the MIT License.
