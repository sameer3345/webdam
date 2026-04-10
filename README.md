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