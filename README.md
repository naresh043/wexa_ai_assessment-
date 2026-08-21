# Career Atlas

A graph-powered career exploration application. It helps people discover career roles through their connections to skills, companies and learning resources.

## Stack

- React + Vite client
- Node.js + Express API
- CognoDB via the official Neo4j JavaScript driver
- CognoDB-backed user accounts with bcrypt password hashing and JWT sessions

## Project structure

```text
client/   React application
server/   Express API, database layer, Cypher queries and seed script
```

## Local setup

1. Create a free CognoDB Cloud instance at [console.cognodb.com](https://console.cognodb.com).
2. Copy `server/.env.example` to `server/.env`, add your CognoDB connection details, and set a long random `JWT_SECRET`.
3. Install dependencies: `npm run install:all`
4. Seed the graph: `npm run seed`
5. Start both apps: `npm run dev`

The app will be available at `http://localhost:5173`.

## Why a graph database?

Career decisions are relationship-driven. A graph represents people, skills, roles, companies and learning resources as first-class entities, so the application can traverse their connections directly. For example, the recommendation query follows **Person → Skill ← Role** through two relationships to calculate fit and identify skill gaps. Modeling and querying these variable-depth paths would require multiple self-joins and complex aggregation in a relational database.

## Graph model

```mermaid
graph LR
  Person -->|HAS_SKILL| Skill
  Role -->|REQUIRES| Skill
  Company -->|HIRES_FOR| Role
  Resource -->|TEACHES| Skill
```

## Core graph queries

- **Explore a role:** retrieves its connected skills, companies and learning resources.
- **Role recommendations:** traverses `Person → HAS_SKILL → Skill ← REQUIRES ← Role` (two hops) to rank roles by skill overlap and reveal gaps. This relationship-focused matching is the application's key graph use case.
- **New account onboarding:** creates a `User` node, a linked `Person` profile, and `HAS_SKILL` relationships from selected skills. Those relationships immediately power personalised recommendations.
