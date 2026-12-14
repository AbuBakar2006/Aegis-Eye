# Aegis Eye web front end (Part 1, SRS v1.0)

React 19 + TypeScript + Vite + React Router. Light and dark themes, 360 px to desktop.
Every page of SRS section 3.1 is built and runs on sample data kept in the browser
(no backend in Part 1). Part 2 replaces `src/data/Store.tsx` with calls to the REST API.

## Run
    npm install
    npm run dev          # http://localhost:5173
    npm run build && npm run preview

Sign in with any sample account; the password is `demo1234`:
admin (Administrator), sana.operator (Operator), usman.1122 (Dispatcher),
bilal.rescue (Rescue officer), kamran.police (Police officer).
Settings > Reset sample data puts everything back.

## Pages
Login, Overview, Monitor, Review queue, Incidents, Incident detail, Clip requests,
Cameras, Users, Activity log, Settings, My account, and the signed clip link page (/c/<token>)
that the SMS points to. Pages and actions follow the SRS permission matrix (`src/lib/perm.ts`).

## Where things are
- `src/types.ts` data shapes; `src/data/seed.ts` sample data; `src/data/Store.tsx` the stand-in backend
  (review timeout, alerts, clip requests, activity log, lockout).
- `src/lib/format.ts` PKT time format and the Appendix C severity formula.
- Monitor > "Demo: simulate a detection" creates a sample incident to show the alarm banner and review queue.
