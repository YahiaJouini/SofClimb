# Project: Sofclimb (PFE @ Sofrecom Tunisia / Orange Group)
Internal talent-mobility and career evolution platform. A closed-loop system designed to align employee aspirations with company needs through rigorous skill-gap analysis and automated staffing.

## ⚠️ MANDATORY DISCOVERY PROTOCOLS (NO SCANNING)
To eliminate token waste and prevent context hallucination, you MUST prioritize these manifests over recursive file searches. Blind `grep`ping or `find`ing is forbidden unless the spec is demonstrably incomplete.
1. **API Logic:** Analyze `API_SPEC.md` for all API definitions, endpoints, request/response schemas, and status codes. Do not scan `routes/` or `main.py` to guess routing logic.
2. **Database & Relationships:** Analyze `SCHEMA.md` for all SQLAlchemy models, table relationships (1:N, M:N), and cascade constraints. Before proposing or modifying a model, verify its architectural fit to avoid redundancy and data normalization violations.
3. **Reusable Logic:** Refer to `COMPONENTS.md` before generating any new frontend UI elements. **The "Never Invent" protocol is absolute.**

## 1. Hierarchy & Data Governance
- **Categories (ADMIN):** Infrastructural taxonomy. High-level, immutable grouping for skills and training vectors.
- **Skills (HR/ADMIN):** Operational canonical list. **ZERO TOLERANCE** for free-text skills or user-generated duplicates. All skill tracking must map to this master list.
- **Profiles (COLLABORATOR):** Individual usage and proficiency mapping of established skills.
- **Core Logic:** Every system action revolves around calculating the **"delta" (gap)** between current Profiles and target Job Positions/Missions. Optimize all algorithms around this gap analysis.

## 2. Platform Roles & Business Context
- **Role 1: Collaborator:** The talent supply. Every system user responsible for profile and skill management. They leverage the platform for fractional work (gigs) and internal mobility, allowing for upskilling and career evolution without leaving their primary job position. They manage their weekly capacity across multiple assignments.
- **Role 2: HR / Mobility Manager:** The business and taxonomy owner. Responsible for governing the master skill list (canonical taxonomy), creating projects, and defining specific project needs (headcounts). They manage the staffing lifecycle by either direct-assigning talent or publishing needs to the marketplace for collaborator application and review.
- **Role 3: System Admin:** The infrastructure owner. Responsible for platform governance, manual/CSV user provisioning, and assigning/revoking elevated roles (HR/Admin). They manage global settings, departments, and authentication flows, ensuring the technical integrity of the platform.

## 3. Tech Stack (STRICT)
- **Backend:** Python (FastAPI, SQLAlchemy 2.0+, Pydantic v2, PostgreSQL).
- **Frontend:** React 19, TanStack Router (Client-side), TanStack Query (Strict TypeScript, Vite, Bun runtime).

## 4. Frontend & UI/UX Standards
1. **Style Tokenization:** **FORBIDDEN** to hardcode colors, backgrounds, or spacing. Use CSS variables or predefined theme tokens exclusively. Magic numbers and hardcoded hex codes are immediate failures.
2. **Design Integrity:** Professional, corporate-grade UI. No generic or "vibe-coded" AI styles. Must align with Orange Group visual standards.
3. **Visual Consistency:** Strict grid system for all padding, margins, and layout spacing. Pixel-perfect alignment is non-negotiable.
4. **State Management:** Choose the most pragmatic tool for the scope: Max 3-level prop drilling, React Context for theme/auth, or Zustand for complex global state.
5. **Data Fetching:** Use TanStack Query hooks. Enforce aggressive stale-time and strict cache-key management to prevent network waterfalling.

## 5. Backend & Architectural Standards
1. **Strict Decoupling:** Infrastructure layer (SQLAlchemy models) must remain entirely isolated from the API layer (Pydantic schemas). **Never leak DB model instances to the frontend.**
2. **Type Safety:** The use of `any` or untyped dictionaries is a failure. Use strict TS generics on the frontend and Pydantic strict mode on the backend.
3. **Performance:** Proactively optimize DB interactions. Use `selectinload` or `joinedload` to prevent N+1 query issues. If a query requires complex filtering across relationships, optimize the join strategy immediately.
4. **Domain-Driven Design:** Organize logic by domain (e.g., `skills/`, `projects/`, `users/`). Keep routers extremely thin; push all business logic down to dedicated service layers.

## 6. Final Quality Gate (The PFE Defense Check)
Every output must be **objective, smart, and contextually bound** to the project's core mission.
- If a generated solution does not directly serve the goal of "Automated Staffing and Internal Mobility," discard it.
- If the code cannot be justified in a rigorous technical graduation defense at Sofrecom (evaluating maintainability, modularity, and memory efficiency), it is not production-ready.
- **Total elimination of magic numbers, magic strings, and redundant logic is required.**
