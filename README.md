# WEBDAM

Monitor- en ondersteuningsplatform voor de DAP (Digital Audio Platform).

## Vereisten

- Node.js v18 of hoger
- npm

## Installatie

### 1. Clone de repo

```bash
git clone https://github.com/sameer3345/webdam-app.git
cd webdam-app
```

### 2. Installeer dependencies

```bash
cd webdam-vue
npm install
```

### 3. Start json-server (backend)

Vanuit de root van `webdam-app/`:

```bash
npx json-server db.json --port 3001
```

### 4. Start de Vue applicatie

Vanuit `webdam-vue/`:

```bash
npm run dev
```

De applicatie is beschikbaar op `http://localhost:5173`

## Inloggen

Klik op een gebruikersprofiel om in te loggen:

- **michel** — admin
- **sameer** — monitor
- **alex** — monitor

## Tests uitvoeren

### Unit- en integratietests

```bash
cd webdam-vue
npm run test:run
```

31 unit tests en 6 integratietests worden uitgevoerd via Vitest.

### End-to-end tests

Zorg dat zowel json-server als de Vue dev server draaien voordat je de e2e tests start.

```bash
# Terminal 1 — json-server (vanuit webdam-app/)
npx json-server db.json --port 3001

# Terminal 2 — Vue dev server (vanuit webdam-vue/)
npm run dev

# Terminal 3 — Playwright (vanuit e2e/)
cd e2e
npx playwright test --headed
```

2 end-to-end tests worden uitgevoerd via Playwright.