# Project: Sofclimb (PFE @ Sofrecom Tunisia / Orange Group)

Internal talent-mobility and career evolution platform. A closed-loop system designed to align employee aspirations with company needs through skill-gap analysis and automated staffing.



## 1. Hierarchy & Data Governance

- **Categories (ADMIN):** Infrastructural taxonomy. High-level grouping for skills and training.

- **Skills (HR/ADMIN):** Operational canonical list. No free-text skills allowed for users.

- **Profiles (COLLABORATOR):** Individual usage and proficiency mapping of skills.

- **Logic:** Everything revolves around the "delta" (gap) between current profiles and target Job Positions/Missions.



## 2. Platform Roles

- **Role 1: Collaborator:** Profile & skill management, CV AI parsing, AI-driven recommendations.

- **Role 2: HR / Mobility Manager:** Management of Master Skills, Job Positions, and Missions. AI-assisted staffing.

- **Role 3: System Admin:** Platform governance, Category (taxonomy) management, and global data overrides.



# Tech Stack (STRICT)

- **Backend:** Python (FastAPI, SQLAlchemy 2.0+, Pydantic v2, PostgreSQL).

- **Frontend:** React 19, TanStack Router (Client-side), TanStack Query (Strict TypeScript, Vite, Bun).



# The "Never Invent" Protocol

- **Discovery First:** Before generating any code, search the codebase (`find`, `grep`) for reusable components, utilities, or styles. **Refer to `COMPONENTS.md` first.**

- **Consistency:** Align strictly with existing folder structures. No new paradigms without justification.

- **No Reinvention:** If a pattern exists for DB access or UI state, use it.



# Frontend & UI/UX Standards

1. **Style Tokenization:** NEVER hardcode colors, backgrounds, or spacing. Always use CSS variables or theme tokens. Hardcoded hex codes or magic padding values are failures.

2. **Design Integrity:** Professional, corporate-grade UI. No "vibe-coded" AI styles.

3. **Visual Consistency:** Strict grid system for all padding, margins, and layout spacing. Pixel-perfect alignment is non-negotiable.

4. **State Management:** Choose the most pragmatic tool: Max 3-level prop drilling, React Context, or Zustand.

5. **Data Fetching:** Use TanStack Query hooks. Ensure proper stale-time and cache-key management.



# Backend & Architectural Standards

1. **Strict Decoupling:** Infrastructure layer (SQLAlchemy) must remain separate from the API layer (Pydantic). Never leak DB models to the frontend. **Refer to `SCHEMA.md` for relationships.**

2. **Type Safety:** `any` is a failure. Use strict TS generics and Pydantic strict mode.

3. **Performance:** Optimize DB interactions using `selectinload` or `joinedload` to prevent N+1 issues.

4. **Domain Driven:** Organize logic by domain (Skills, Projects, Users). Keep routers thin.



# Final Quality Gate

Every generation must pass a mental "PFE Defense" check. If the code cannot be justified in a technical graduation defense at Sofrecom, it is not production-ready. Focus on maintainability, modularity, and the total elimination of magic numbers/strings. If unsure about the current state of a model or endpoint, verify the `.md` manifests immediately.