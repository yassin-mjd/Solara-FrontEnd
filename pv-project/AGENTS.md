# PV Project Frontend

## Project context

This is the React frontend for a photovoltaic installation and maintenance management platform. It serves clients, administrators, project managers, and technicians. Core workflows include requests, technical visits, quotations and payments, project delivery, interventions, and inventory. The Spring Boot backend is a separate project and must not be modified from this frontend.

## Architecture

- React 19, TypeScript, and Vite.
- React Router owns client-side navigation.
- Shared application shell lives in `src/layouts`; reusable interface pieces live in `src/components`; route screens live in `src/pages`.
- Live business data is fetched through `src/api` from the Gateway. Never display hardcoded sample business counts or records as live data; show an honest empty, unavailable, or error state when an endpoint has no data or is missing.
- Admin, Project Manager, Technician, and Client dashboards use API-backed records from the Gateway. Mock business records are not permitted in visible application screens.
- Use only documented backend endpoints. Clearly state when the API does not expose client names, technician directory data, client-facing technician reports, notification feeds, or a global quotation collection.
- The backend gateway is expected at `http://localhost:9999`. Do not pretend mock data is persisted or implement fake authentication or payments.
- Use Lucide React for icons and Recharts for data visualizations. Use responsive CSS; Tailwind is not part of this project.

## Design system

- Forest: `#123D32`; secondary green: `#1D6B50`; mint: `#B9DCCB`; canvas: `#F4F7F4`; gold accent: `#E9B949`.
- Keep a calm, premium solar identity: clean typography, generous spacing, restrained shadows, clear chart labels, and accessible contrast.
- Admin and project manager screens are desktop-first. Client and technician screens are mobile-first and should use app-like layouts with bottom navigation.
- Shared components should handle navigation, cards, statuses, and chart containers consistently.

## Coding rules

- Use TypeScript and small, focused components. Avoid putting a full page in one component file.
- Use semantic HTML, accessible names, visible focus states, and responsive layouts.
- Keep API integration separate from presentation. Never present demo records as live backend data.
- Do not add dependencies unless the feature needs them; preserve the npm lockfile.
- Do not modify the Spring Boot backend while working in this frontend repository.
- Run `npm run build` and `npm run lint` after frontend changes and fix errors caused by the change.
- Dashboard pages may be updated across roles when the user explicitly requests a cross-role data correction.
