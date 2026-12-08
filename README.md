# TexaLive

Full-stack CRM & Management Application.

## Project Structure

```
TexaLive/
├── backend/          # Express + TypeScript + TypeORM backend (Port 9000)
├── frontend/         # Next.js 13 + Tailwind CSS frontend (Port 3000)
├── package.json      # Unified workspace scripts
├── run-all.js        # Single command launcher
└── README.md
```

## Running the Application

### 1. Run Both (Frontend & Backend)
From the root directory:
```bash
npm run dev
```

### 2. Run Individually
- **Backend only**:
  ```bash
  npm run dev:backend
  ```
  Runs at [http://localhost:9000](http://localhost:9000)

- **Frontend only**:
  ```bash
  npm run dev:frontend
  ```
  Runs at [http://localhost:3000](http://localhost:3000)

### 3. Install All Dependencies
```bash
npm run install:all
```
