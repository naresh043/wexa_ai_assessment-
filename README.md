# SkillBridge — Career Path & Skill Gap Navigator

A graph-backed web app that helps people figure out **how to get from the job they have to the job they want** — which skills overlap, which are missing, and which courses close the gap fastest.

Built on **CognoDB** (openCypher over Bolt) for the assignment brief from Wexa AI.

> 🔗 **Live demo:** `https://wexaassessment.netlify.app/`
> 🎥 **Screen recording:** `N/A`
> 📁 **Repo:** `https://github.com/naresh043/wexa_ai_assessment-.git`

---

## Table of contents

1. [Why a graph database?](#why-a-graph-database)
2. [The use case](#the-use-case)
3. [Data model](#data-model)
4. [Key queries](#key-queries)
5. [Tech stack](#tech-stack)
6. [Project structure](#project-structure)
7. [Setup](#setup)
   - [1. Create a CognoDB Cloud instance](#1-create-a-cognodb-cloud-instance)
   - [2. Configure environment variables](#2-configure-environment-variables)
   - [3. Install dependencies](#3-install-dependencies)
   - [4. Seed the database](#4-seed-the-database)
   - [5. Run the app](#5-run-the-app)
8. [Error handling](#error-handling)
9. [Screenshots](#screenshots)
10. [Notes on AI-assisted coding](#notes-on-ai-assisted-coding)

---

## Why a graph database?

The core question this app answers is: *"Given the skills I have today, what's the shortest, most realistic route to the job I want — and which single course or certification unlocks the most new opportunities?"*

That's three things a relational schema handles badly and a graph handles natively:

- **Variable-length path finding.** "Job A → Job B" might be a direct hop (one shared skill set) or a 3–4 hop chain through intermediate roles. In SQL this means recursive CTEs with unknown depth, or pre-computing every possible path — both fragile as the dataset grows. In Cypher it's `MATCH path = (a)-[:REQUIRES|LEADS_TO*1..5]-(b)`.
- **Overlap and "nearest neighbor" reasoning.** "Which jobs share 3+ skills with my current job, that I don't already have?" is a set-intersection-across-a-join-table query in SQL that gets slower and uglier with every additional hop. In a graph it's a natural traversal outward from a node.
- **Ranking bridges by connectivity, not just membership.** "Which single course, if I took it, would unlock the most new job nodes?" requires counting relationship fan-out per candidate node — this is what graphs are built for (degree/centrality-style queries), and painful to express and optimize in relational joins.

None of this is impossible in Postgres — it's just that the natural unit of the domain (a *person*, a *skill*, a *job*, and the *edges* between them) maps directly onto nodes and relationships instead of being flattened into join tables that exist purely to represent connections. The graph database isn't faster here because of raw performance — it's faster to reason about, write, and read.

## The use case

- **People** have skills (with a proficiency level) and a current job.
- **Jobs** require skills (with a required proficiency level) and commonly `LEADS_TO` other jobs (real-world career progressions).
- **Skills** relate to each other (`RELATED_TO`, e.g. "SQL" and "Cypher") and are taught by **Courses**.
- **Courses** `TEACHES` skills and have a duration/cost.

A user picks (or is seeded as) a person, picks a target job, and the app shows:
1. Skills they already have that count toward the target.
2. Skills they're missing.
3. The courses that close the biggest gaps fastest.
4. A path of intermediate jobs, if the target isn't directly reachable.

## Data model

```
(:Person {id, name, currentJobTitle})
   -[:HAS_SKILL {level: 1-5}]->            (:Skill {name, category})
   -[:WORKS_AS]->                          (:Job {title, level})

(:Job {title, level, description})
   -[:REQUIRES {minLevel: 1-5}]->          (:Skill {name, category})
   -[:LEADS_TO {avgYears: int}]->          (:Job)          // career progression

(:Skill {name, category})
   -[:RELATED_TO {strength: 0-1}]->        (:Skill)        // adjacent/transferable skills
   <-[:TEACHES]-                           (:Course {title, provider, hours, cost})
```

**Diagram:**

```mermaid
graph LR
    P((Person)) -- HAS_SKILL --> S((Skill))
    P -- WORKS_AS --> J((Job))
    J -- REQUIRES --> S
    J -- LEADS_TO --> J2((Job))
    S -- RELATED_TO --> S2((Skill))
    C((Course)) -- TEACHES --> S
```

Labels: `Person`, `Job`, `Skill`, `Course`.
Relationships: `HAS_SKILL` (weighted: proficiency level), `WORKS_AS`, `REQUIRES` (weighted: min level), `LEADS_TO` (weighted: avg years), `RELATED_TO` (weighted: strength), `TEACHES`.

Seed data (`/scripts/seed.py` or `/scripts/seed.js`) loads ~40 jobs, ~120 skills, ~30 courses, and ~50 synthetic people, generated to reflect realistic tech-industry career ladders (IC and management tracks).

## Key queries

All queries are parameterised and live in `server/src/services/careerService.js`, invoked from `careerController.js`. Three representative ones:

**1. Skill gap between a person and a target job (1-hop, but relational-awkward due to set difference across two join tables):**

```cypher
MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(have:Skill)
MATCH (j:Job {title: $targetTitle})-[r:REQUIRES]->(need:Skill)
WHERE NOT (p)-[:HAS_SKILL]->(need)
RETURN need.name AS missingSkill, r.minLevel AS requiredLevel
ORDER BY r.minLevel DESC
```

**2. Multi-hop career path (2+ hops) — the query a relational database would struggle with:**

```cypher
MATCH path = (start:Job {title: $currentTitle})-[:LEADS_TO*1..4]->(target:Job {title: $targetTitle})
RETURN [n IN nodes(path) | n.title] AS route,
       reduce(years = 0, r IN relationships(path) | years + r.avgYears) AS estYears
ORDER BY estYears ASC
LIMIT 3
```

**3. Best single course to unlock the most new eligible jobs (ranks by fan-out — awkward in SQL, natural traversal here):**

```cypher
MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(have:Skill)
MATCH (c:Course)-[:TEACHES]->(newSkill:Skill)
WHERE NOT (p)-[:HAS_SKILL]->(newSkill)
MATCH (j:Job)-[:REQUIRES]->(newSkill)
WHERE NOT (p)-[:HAS_SKILL]->()-[:HAS_SKILL]->(j)  // job not already reachable
RETURN c.title AS course, count(DISTINCT j) AS jobsUnlocked
ORDER BY jobsUnlocked DESC
LIMIT 5
```

All three are called through the official Neo4j driver with parameter maps (`{personId: ..., targetTitle: ...}`) — no string concatenation anywhere in the codebase.

## Tech stack

| Layer | Choice |
|---|---|
| Database | CognoDB Cloud (openCypher / Bolt 5.x) |
| Driver | Official Neo4j driver for JavaScript (`neo4j-driver`) |
| Backend | Node.js + Express |
| Frontend | React (Vite), plain CSS |
| Auth | Custom auth service/controller (see structure below) |
| Hosting | `<Render/Fly.io/Vercel — fill in>` |

## Project structure

```
.
├── README.md
├── .env.example
├── screenshots/
├── server/                       # backend (Node.js + Express)
│   └── src/
│       ├── config/
│       │   └── database.js       # CognoDB driver init, reads env vars, retry/backoff
│       ├── controllers/
│       │   ├── authController.js
│       │   └── careerController.js   # skill-gap, path-finding, course-ranking endpoints
│       ├── data/
│       │   └── seed.js           # loads seed data via parameterised Cypher
│       ├── routes/
│       │   ├── authRoutes.js
│       │   └── careerRoutes.js
│       ├── services/
│       │   ├── authService.js
│       │   └── careerService.js  # all Cypher queries, parameterised, called from here
│       └── server.js
└── client/                       # frontend (React + Vite)
    └── src/
        ├── App.jsx
        ├── main.jsx
        └── styles.css
```

Cypher lives in `careerService.js` (query logic) and is invoked from `careerController.js` (HTTP layer) via routes defined in `careerRoutes.js`. `database.js` is the single place the CognoDB driver is constructed and env vars are read — nothing else in the codebase touches connection details directly.

## Setup

### 1. Create a CognoDB Cloud instance

1. Sign up at [console.cognodb.com/signup](https://console.cognodb.com/signup) (no credit card needed for the free tier).
2. Create a free **c0** instance and pick a region — provisioning takes under a minute.
3. Copy the connection URI (`bolt+s://<instance-id>.databases.cognodb.cloud`) and the generated password for user `cognodb`. **The password is shown once** — store it immediately.

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in:

```
COGNODB_URI=bolt+s://<instance-id>.databases.cognodb.cloud
COGNODB_USER=cognodb
COGNODB_PASSWORD=<your generated password>
```

`.env` is git-ignored — credentials are never committed.

### 3. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 4. Seed the database

```bash
cd server
node src/data/seed.js
```

This loads all `Person`, `Job`, `Skill`, and `Course` nodes and their relationships via parameterised Cypher (idempotent — safe to re-run).

### 5. Run the app

```bash
# terminal 1
cd server && npm run dev

# terminal 2
cd client && npm run dev
```

Backend runs on `http://localhost:5000` (adjust to your actual port), frontend on `http://localhost:5173`.

## Error handling

- The driver is initialised with connection retry/backoff; if CognoDB is unreachable, the app surfaces a clear "database unavailable" state in the UI instead of a raw stack trace.
- Empty states are shown when a query returns no rows (e.g., no path exists between two jobs) rather than a blank screen.
- Loading states are shown for any query taking longer than ~150ms.

## Screenshots
![alt text](image-1.png)
![alt text](image.png)
![alt text](imagedddd.png)


## Notes on AI-assisted coding

I used OpenAI Codex as an AI-assisted coding tool during development. It was mainly used for generating boilerplate code, suggesting implementation approaches, debugging errors, and creating sample/seed data. I reviewed, tested, and modified the generated code to ensure I understood and could explain every part of the implementation.