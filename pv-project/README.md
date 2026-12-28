# Solara Frontend

Solara is a React application for managing photovoltaic installation and maintenance projects.

## Run locally

Use Node.js 20.19+ on the Node.js 20 line, or Node.js 22.12 or newer, with npm.

Start the Spring Boot backend using the Docker Compose instructions in the [backend README](https://github.com/yassin-mjd/Gestion-Projet-PV-V2/blob/feature/Yassine-branch/README.md). The frontend expects the gateway at `http://localhost:9999`.

From this repository's root, run

```sh
cd pv-project
npm ci
npm run dev -- --host localhost --port 5173 --strictPort
```

Open [Solara](http://localhost:5173/). Use [registration](http://localhost:5173/register) to create a client account on a fresh local database.

If the page loads but sign-in fails, check that the gateway can reach the Users Service.

```sh
curl -fsS http://localhost:9999/oauth2/jwks
```

The response should contain a JSON `keys` array. If you use a different API endpoint, set `VITE_API_BASE_URL` in `pv-project/.env.local` and restart Vite. The gateway's allowed origin must match the frontend origin, including its port.

## Build and lint

Run these commands from `pv-project`.

```sh
npm run build
npm run lint
```
