# Production Order Dashboard — SuDu AI Pre-Task

A small production order module for an ERP system. Manufacturing managers sign in, see all production orders, create new ones, and move each order through a controlled workflow (Pending → In Progress → Completed, with Pause and Hold).

**Stack:** Vue 3 · Pinia · Vite · Node.js · Express 5 · SQLite (Node's built-in `node:sqlite`) · JWT · Jest · Supertest · Vitest · Vue Test Utils

> **Live demo:** not deployed; please run it locally (it takes about 2 minutes, see Quick start).
> **Demo login:** `manager` / `sudu2026`

---

## Contents
1. [Features](#features)
2. [Quick start](#quick-start)
3. [API reference](#api-reference)
4. [Project structure](#project-structure)
5. [Architecture](#architecture)
6. [Technical choices](#technical-choices)
7. [Testing strategy](#testing-strategy)
8. [Scalability](#scalability)
9. [Assumptions](#assumptions)
10. [Known limitations and next steps](#known-limitations-and-next-steps)
11. [For stakeholders: how this supports 80% automation](#for-stakeholders-how-this-supports-80-automation)
12. [AI Usage Log](#ai-usage-log)

---

## Features

**Required by the brief**
- **Order list** with Order ID (shown as `PO-00001`), Product, Quantity, Status and Due date
- **Create order** form (product name, quantity, due date picker), validated in the browser **and** on the server
- **Status buttons** on each row, showing only the moves the workflow allows:
  - **Start**: Pending → In Progress
  - **Pause**: In Progress → Pending
  - **Hold** / **Resume**: In Progress ⇄ On Hold
  - **Complete**: In Progress → Completed
- **Pinia** stores for orders and login state
- **REST API** in Express with `GET`, `POST` and `PATCH /api/orders`, backed by SQLite
- **Error handling**: consistent JSON errors with the right status codes (400 / 401 / 404 / 409 / 500)
- **Responsive layout**: the summary tiles reflow to fit the screen; below 640px wide, each table row becomes a labelled card
- **Accessibility**:
  - every input has a `<label>`
  - row buttons have descriptive `aria-label`s ("Start order PO-00004")
  - confirmations use `role="status"` and errors use `role="alert"`, so screen readers announce them
  - everything works with the keyboard alone

**Optional features**
- **JWT login**: every `/api/orders` request needs a valid token. Passwords are hashed with bcrypt. An expired or invalid session sends the user back to the login screen.
- **Frontend test** for the order table

**Extras**
- Live **summary tiles** (All / Pending / In Progress / On Hold / Completed), calculated by a Pinia getter
- An **On Hold** status, added on top of the three in the brief, to model paused production

---

## Quick start

**Requirements:** Node.js **22.13 or newer** (developed on Node 24, Windows). No database to install: SQLite is built into Node.

```bash
git clone https://github.com/Alexcmln98/sudu-production-orders.git
cd sudu-production-orders
npm run install:all          # installs backend and frontend libraries
```

**Optional:** copy the example settings. The app also runs without this, using safe development defaults.
```bash
cp backend/.env.example backend/.env       # Windows PowerShell: copy backend\.env.example backend\.env
```

Start the two servers, **each in its own terminal**:
```bash
npm run dev:api      # backend  → http://localhost:3000
npm run dev:web      # frontend → http://localhost:5173
```

Open **http://localhost:5173** and sign in with **manager / sudu2026**.

On first start, the backend creates `backend/data/orders.db` and adds 3 sample orders. To start again from a clean database, stop the backend, delete `backend/data/`, and restart it.

**Run all tests** (backend + frontend):
```bash
npm test
```

> Node may print `ExperimentalWarning: SQLite is an experimental feature`. That's expected and harmless (see [Technical choices](#technical-choices)).

---

## API reference

Every `/api/orders` request needs the header `Authorization: Bearer <token>`. You get the token from the login endpoint.

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| `POST` | `/api/auth/login` | `{ username, password }` | `200 { token, user }` | 400, 401 |
| `GET` | `/api/orders` | — | `200 { data: Order[] }`, earliest due date first | 401 |
| `POST` | `/api/orders` | `{ productName, quantity, dueDate }` | `201 { data: Order }` | 400, 401 |
| `PATCH` | `/api/orders/:id` | `{ status }` | `200 { data: Order }` | 400, 401, 404, 409 |

```jsonc
// Order
{ "id": 4, "productName": "Bearing 6204", "quantity": 300, "status": "Pending", "dueDate": "2026-12-30" }

// Every error has the same shape
{ "error": { "message": "Validation failed",
             "details": { "quantity": "Quantity must be a whole number greater than 0" } } }
```

| Code | Meaning in this API |
|---|---|
| **400** | The request itself is wrong: invalid fields (with one message per field), an unknown status, or broken JSON |
| **401** | Missing, invalid or expired token, or a wrong username/password |
| **404** | The order doesn't exist |
| **409** | Valid request, but not allowed from the order's current status (e.g. Pending → Completed) |
| **500** | Unexpected error: logged on the server, with a generic message to the user |

---

## Project structure

```
backend/
  index.js                     loads .env, starts the server
  app.js                       builds the Express app: middleware, routes, error handler
  db.js                        opens SQLite, creates tables, adds sample data and the demo user
  errors.js                    typed errors: ValidationError 400, Unauthorized 401, NotFound 404, Conflict 409
  domain/orderStatus.js        the order workflow, in one place (statuses + allowed moves)
  validation/orderValidator.js checks and cleans incoming data
  services/orderService.js     business rules for orders
  services/authService.js      login (bcrypt) and token checks (JWT)
  repositories/                all SQL lives here (orders, users)
  routes/                      thin HTTP handlers (orders, auth)
  middleware/                  requireAuth (JWT check) and the central error handler
  tests/                       Jest + Supertest
frontend/
  src/api/client.js            every request goes through here: adds the token, handles 401
  src/stores/                  Pinia: orders (state, getters, actions) and auth
  src/components/              OrderTable, OrderSummary, LoginForm
  src/utils/orders.js          shared helpers: ID formatting, which buttons each status shows
  src/App.vue                  page layout and the create-order form
  tests/                       Vitest + Vue Test Utils
package.json                   shortcut scripts for both apps
```

---

## Architecture

```mermaid
flowchart LR
  subgraph Browser["Browser — Vue 3"]
    C[Components<br/>OrderTable · OrderSummary · LoginForm] --> S[Pinia stores<br/>orders · auth]
    S --> A[api/client.js<br/>fetch + token]
  end
  A -- "JSON over HTTP<br/>(Vite proxies /api in dev)" --> M
  subgraph API["Node.js — Express"]
    M[requireAuth<br/>JWT check] --> R[Routes]
    R --> SV[Services<br/>business rules]
    SV --> V[Validation]
    SV --> D[Domain<br/>order workflow]
    SV --> RP[Repositories<br/>SQL only]
    E[Error handler] -.-> R
  end
  RP --> DB[(SQLite)]
```

**Each layer has one job, and only talks to the layer next to it:**

| Layer | Job | Doesn't know about |
|---|---|---|
| Routes | Read the request, send the reply | Business rules, SQL |
| Services | Business rules (validate → load → check → save) | HTTP, SQL |
| Domain | The order workflow as data | Everything else |
| Repositories | All SQL | Business rules, HTTP |
| Error handler | Turns thrown errors into JSON replies | — |

**Example: clicking "Start" on PO-00002**
1. `OrderTable` emits `change-status` → `App.vue` calls `store.changeStatus(2, 'In Progress')`
2. `api/client.js` sends `PATCH /api/orders/2` with the token
3. `requireAuth` checks the token → the route passes the id and body to `orderService`
4. The service validates the status, loads the order, and asks `canMove('Pending', 'In Progress')`
5. The repository runs the `UPDATE` and reads the order back
6. The store replaces just that row; the table and summary tiles update automatically

**Why it matters:** moving from SQLite to PostgreSQL means rewriting only `db.js` and `repositories/`. Adding a status (as I did with "On Hold") means changing `domain/orderStatus.js`, the database rule, and the frontend button map, with no route or service changes.

---

## Technical choices

| Choice | Why |
|---|---|
| **Vue 3, `<script setup>`** | The brief prefers Vue 3; Vue 2 reached end of life in 2023 |
| **Pinia** | The official Vue 3 store, with less boilerplate than Vuex. State, getters and actions are cleanly separated |
| **Store + props/events** | Shared data lives in the store. `OrderTable` only uses props and events, which makes it reusable and easy to test without a backend |
| **Vite** | Fast dev server and hot reload; its built-in proxy forwards `/api` to the backend, so no CORS setup is needed in development |
| **Express 5** | Recommended by the brief and widely known. Version 5 passes thrown errors to the error middleware automatically, so routes stay 1–3 lines |
| **SQLite via `node:sqlite`** | Recommended by the brief: nothing to install. Node's built-in driver needs no native compilation, so `npm install` works on any laptop. Trade-off: Node still labels it "experimental". Acceptable for a prototype, and the repository layer makes it easy to swap |
| **CHECK constraints in the database** | Defence in depth: even if code has a bug, the database refuses invalid quantities or statuses |
| **Hand-written validation** | Only two payloads to check, so plain functions with one message per field are clear and add no dependency |
| **JWT + bcryptjs** | JWTs are stateless: any server instance can verify them, which suits scaling. Passwords are stored only as bcrypt hashes. `bcryptjs` is pure JavaScript, so it installs anywhere |
| **sessionStorage for the token** | Survives a page refresh, cleared when the tab closes; sensible for shared shop-floor PCs. In production I'd use an httpOnly cookie |
| **Jest + Supertest / Vitest** | Jest is named in the brief. Supertest tests the real API without starting a server. Vitest shares Vite's config and uses the same `describe` / `expect` style |
| **No UI library** | Three components didn't justify one. Plain CSS keeps full control over accessibility and the responsive card layout |

---

## Testing strategy

**27 automated tests**: 22 backend, 5 frontend.

| Level | Tool | What is tested | Why |
|---|---|---|---|
| Unit | Jest | `canMove`: every allowed and blocked status move, "Completed is final", unknown statuses don't crash | The workflow is the core business rule |
| Unit | Jest | Validator: valid order + trimming, quantity 0 / −5 / `"100"` (text), past due date, all errors reported at once, unknown status | Edge cases are where validation bugs hide |
| Integration | Jest + Supertest | Real requests through route → service → repository → SQLite: create (201), invalid input (400 **and** nothing saved), broken JSON (400), full Start → Complete flow, skipped step (409), unknown order (404) | Proves the layers work together |
| Security | Jest + Supertest | No token (401), wrong password with a vague message (401), tampered token (401), login never returns the password hash | Checks the doors stay locked |
| Component | Vitest + Vue Test Utils | `OrderTable`: one row per order, the right buttons for each status, clicking emits `change-status` with the right data, buttons disabled while updating, empty state | The UI's contract, tested with fake data and no backend |

**How the tests stay reliable:**
- Under Jest, `db.js` uses an **in-memory database** (`NODE_ENV=test`), so tests never touch real data and each test file starts clean.
- Each test **creates its own data**, so tests don't depend on each other or on their order.
- Dates use far-past and far-future values (`2020-01-01`, `2099-12-31`), so results don't change with the day.
- I **broke the code on purpose** (allowing Pending → Completed, changing `<= 0` to `< 0`, renaming a button) to check that the right test fails with a clear message.

**Manual checks:** Chrome's device view (iPhone size) for the card layout, keyboard-only use of the form, two browser tabs updating the same order, and an expired session (changing `JWT_SECRET` → the user is sent back to login).

---

## Scalability

**What already supports growth:**
- **Layers with clear boundaries.** SQL is isolated in repositories, so the database can change without touching business rules or routes.
- **Stateless API.** JWT auth means any number of backend instances can run behind a load balancer, with no shared session store.
- **Rules in one place.** The workflow lives in `domain/orderStatus.js`, so new statuses don't ripple through the code.
- **Database constraints** keep data valid whichever code writes it.
- **Targeted UI updates.** A status change replaces one row in the store instead of reloading the whole list.

**What I'd change for thousands of orders, in order:**

| Step | Change | Why |
|---|---|---|
| 1 | **Pagination + status filter** on `GET /api/orders` (`?page=2&limit=20&status=Pending`) | Today the endpoint returns every order: fine for hundreds, slow for thousands. This is my first next step |
| 2 | **Indexes** on `(status, due_date)` | The list is filtered by status and sorted by due date; an index avoids reading the whole table |
| 3 | **PostgreSQL** + a migrations tool | SQLite allows only one writer at a time. Only `db.js` and `repositories/` change. Migrations replace "delete the database" when the schema changes |
| 4 | **Optimistic concurrency**: `UPDATE … WHERE id = ? AND status = <status I just read>` | Two managers updating the same order at once. Today the second one gets a 409 from the workflow check; this makes the guard atomic at the database level |
| 5 | **Caching** of summary counts (e.g. Redis), **load balancer** + several API instances, **CDN** for the frontend | Read-heavy dashboards scale cheaply this way |

**Moving towards microservices:**
- **Order Service**: owns the orders database and exposes this API
- **Identity Service**: users, roles and company SSO; issues the tokens
- **API Gateway**: checks tokens, rate limits, and routes requests

The Order Service would publish **events** (`OrderCreated`, `OrderStatusChanged`) to a message broker (e.g. RabbitMQ or Kafka). Other services (Inventory, Scheduling, Notifications, Analytics) would react to those events instead of calling the Order Service directly. That keeps services independent, and lets new automation plug in without changing order code.

---

## Assumptions

- **Workflow:** Pending → In Progress → Completed, with **Pause** (back to Pending) and **Hold/Resume** (On Hold). Pending cannot jump straight to Completed. **Completed is final**, so finished orders can't be reopened by mistake.
- **"On Hold"** is my addition to the three statuses in the brief, to model paused production (e.g. waiting for material).
- **Quantity** is a whole number of units, at least 1, sent as a number (not text).
- **Due date** uses the `YYYY-MM-DD` format and can't be in the past (today is allowed). "Today" is calculated in UTC.
- **Order ID** is the database's auto-number, displayed as `PO-00001`.
- **Users:** a single role ("manager"), with one demo user created at startup from `DEMO_USERNAME` / `DEMO_PASSWORD`. Any signed-in user can create and update orders.
- **Orders are never deleted** in this scope (a real ERP would cancel them to keep history).
- **Product name** is free text. In a full ERP it would link to a product master table.

---

## Known limitations and next steps

**Known limitations (deliberately out of scope for the time box):**
- `GET /api/orders` returns all orders (no pagination yet; see Scalability step 1)
- The due-date check validates the **format**, not calendar validity (`2026-02-30` would pass)
- No maximum length on product name or quantity
- Changing the database schema currently means deleting the local database (no migrations yet)

**With more time, I would add:**
1. **Pagination and filtering**, on the API and in the table (my top priority)
2. Indexes and a migrations tool
3. A priority score ranking open orders by due date and quantity
4. Roles (e.g. planners create, operators start and complete), editing and cancelling orders, and an audit history
5. Deployment (Render + Vercel) and CI running the tests on every push

---

## For stakeholders: how this supports 80% automation

Today, production orders are often tracked in spreadsheets, chat messages and people's memory: what's due, what's started, what's waiting for material, what's finished. This dashboard replaces that with **one shared, always up-to-date list** that every manager can see. Every order is entered in the same format, and moves through clear, enforced steps (Pending, In Progress, On Hold, Completed), so mistakes like marking an order "done" before work started simply can't happen. The live totals at the top show the state of the factory at a glance. Most importantly, every order and every status change is now **structured data**, not a message or a spreadsheet cell. That's what makes automation possible next: orders can be created automatically from sales orders, machines on the shop floor can update progress themselves, materials can be reserved and customers notified the moment a status changes, and AI can suggest which orders to prioritise. Each of those steps removes a routine manual task, and together they're how SuDu AI reaches its goal of automating 80% of routine operations, while managers stay in control of the decisions that need human judgement.

---

## AI Usage Log

**Tool used:** Claude (Anthropic), model Claude Opus 5.5, in the claude.ai app. No other AI tools were used.

**Summary:** I used Claude as a **tutor and pair-programmer**. Claude first generated a complete reference implementation. I chose **not** to submit it, because I couldn't yet explain it. Instead, I asked Claude to teach me, and I **rebuilt the project from an empty folder, step by step, on my own laptop**: I created every file, ran every command, and tested every step before moving on. The code snippets came from Claude's lessons; I entered them, ran them, broke them on purpose, and debugged them. This repository is that rebuild.

### Interaction 1: reference implementation
- **Prompt (exact):** I attached the full pre-task brief with no other text.
- **Response:** Claude asked three scoping questions (I chose: full build; extras JWT auth, priority score, deploy config, frontend test; SQLite), then generated a complete project (backend, frontend, 45 tests, README) as a zip.
- **How I used it:** As a reference only. I compared my rebuild against it at the end, but this repository was built separately, step by step.

### Interaction 2: understanding the big picture
- **Prompt (exact):** "i have no clue on these information can you explain me step by step on how does this work and how it go"
- **Response:** An explanation of the three parts (Vue frontend, Express API, SQLite database), compared to Power Apps / Power Automate / Dataverse, which I know from my professional work, and a walkthrough of one "create order" request through every file.
- **How I used it:** It gave me the mental model I used for the rest of the build.

### Interaction 3: switching to hands-on learning
- **Prompts (exact):** "i want a deeper on how you create these" → "lets break down step by step can u explain me in detail for 1st step why and what does this affect" → "before explain all in detail lets do a slow and clear step by step setting what u have set up for me so i can have a clear picture on it and let me do hands on so i can clear on it"
- **Response:** A step-by-step lab: check Node, `npm init`, install Express, a "hello" route, `npm start` / `npm run dev`, `.env` + `.gitignore`, create the Vue app, connect it through the Vite proxy. Each step ended with "tell me what you see".
- **How I used it:** I did every step on my Windows laptop and sent screenshots of the results and errors.

### Interaction 4: building the features (Phases 2–9)
- **Prompts:** mostly short replies such as "lets start", "go", "yes", "lets start the next part", "Add login to my practice apps", plus screenshots and pasted files whenever something failed.
- **Responses (summary):** lessons, each with code, an explanation, a test and experiments, covering:
  - the SQLite table and `GET /api/orders`
  - `POST` with validation
  - `PATCH` with the status workflow
  - refactoring into repositories, validation, services, routes and a central error handler
  - one home for the status rules
  - Jest unit tests and Supertest integration tests
  - Pinia stores and a getter
  - splitting out `OrderTable` (props and events) and the responsive card layout
  - the Vitest component test
  - JWT login on the backend and frontend
- **How I used it:** I built each step, verified it worked before continuing, and did the experiments:
  - sending requests directly with PowerShell
  - switching off the browser validation to prove the backend still blocks bad data
  - two browser tabs updating the same order
  - breaking code on purpose to watch tests fail
  - invalidating my own session by changing the JWT secret

### What I did myself
- **Built and ran everything locally** (Windows, PowerShell, VS Code), file by file, in the order above.
- **Added the "On Hold" status** across the database rule, the backend workflow and the frontend buttons. My first attempt failed because the frontend and backend rules were out of sync, which taught me why rules should live in one place.
- **Debugged real problems while running the code.** I worked these out with Claude from the error messages and screenshots:
  - an unsaved editor copy that overwrote npm's changes to `package.json`
  - a broken JSON comma in a `package.json` that stopped Vite from starting
  - `vueDevTools is not defined` (an error in Claude's own instructions)
  - `Cannot find module '../errors'` (a file named `error.js`)
  - a folder named `Domain` instead of `domain`, which works on Windows but would fail on Linux servers
  - a workflow rule missing from the backend while the frontend already showed the button
- **Wrote the README's personal sections from my own answers.** Claude drafted the README from my code and my answers, and I reviewed it before submitting.

### What I learned
- **Layering the backend:** I saw my `index.js` grow long and repetitive, then refactored it into routes → services → repositories. Now I understand *why* each layer exists, not just that it does.
- **JWT login and security:** hashing passwords, signed tokens (readable but not changeable), returning 401 everywhere, why the backend must check the token even though the frontend hides pages, and avoiding user enumeration.
- **Vue state:** when to use a Pinia store (shared data) and when to use props and events (a reusable component that is easy to test).
- **Debugging:** reading an error for the file, line and cause instead of guessing, and using tests and experiments to prove a fix.

### With more time
Pagination and filtering would be my first improvement: the list endpoint currently returns every order. Next steps are listed under [Known limitations and next steps](#known-limitations-and-next-steps).
