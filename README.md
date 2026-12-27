# SofClimb

![SofClimb: skills extracted from a CV, AI-recommended candidates for a role with match scores and reasons, and a skill gap with a recommended training](docs/images/hero.png)

<p align="center"><sub>Screens show demo data.</sub></p>

**An AI-assisted platform for internal mobility and project staffing.**

SofClimb helps a company find the right people for its projects among those it already employs. It turns CVs into structured skill profiles, measures the gap between each person and each project role, and helps close that gap through staffing or training.

We designed and built it at Sofrecom Tunisia, part of the Orange Group, as our final-year bachelor's project at ISET Radès.

| 122 | 27 | 7 | 53 | 17 |
|:---:|:---:|:---:|:---:|:---:|
| API endpoints | database tables | AI agents | user stories, over 5 Scrum sprints | weeks of development |

**Contents:** [The problem](#the-problem) · [Architecture](#architecture) · [Engineering highlights](#engineering-highlights) · [Product tour](#product-tour) · [Scrum](#project-management-with-scrum) · [Testing](#testing) · [Getting started](#getting-started) · [Next steps](#limitations-and-next-steps)

## The problem

When staffing relies on spreadsheets, emails and personal contacts, good candidates are missed and decisions are hard to explain. Our question was: **how can software automate internal staffing by comparing people's skills with what each project needs, and still leave the decision to people?**

Three things make this difficult:

- **Skills are written in many ways.** "ReactJS", "React.js" and "React" must count as one skill, or no comparison is reliable.
- **Language models make things up.** An invented skill in a profile would distort every match that follows.
- **Staffing has rules.** Weekly hours, open seats and competing applications all have to be respected.

SofClimb answers with a closed loop, where each action improves the data behind the next match:

![A loop: skill profile, gap with a target role, apply for the role or take a training, review by a talent manager, verified skills and assignments, which update the profile](docs/images/closed-loop.png)

## Architecture

![The React app calls the FastAPI routers over REST. The service layer uses the CV pipeline and AI agents, the notification service, PostgreSQL and Gmail. Notifications return to the app over WebSocket](docs/images/architecture.png)

Each business domain has its own routers, services and schemas. Database models stay inside the backend, and the API returns Pydantic schemas instead. Almost all database relationships are set to `lazy="raise"`, so a query that would silently cause an N+1 problem fails during development instead of slowing down production.

## Engineering highlights

### 1. From a PDF to a structured profile

CVs come in every layout, and the model reading them is slow and fallible. The pipeline is built around both facts.

![PDF, text extraction, split into chunks, data extraction, merge and filter, match to the catalog, user review, structured profile](docs/images/cv-pipeline.png)

- **It picks the better extraction.** pdfplumber runs first, and its text is scored on length (40%), share of letters (40%) and line density (20%). Below 0.60, PyMuPDF runs too and the higher score wins.
- **It handles failure.** Chunks of 16,000 characters are processed up to five at a time. Network errors are retried after 2 and 4 seconds, and one failed chunk doesn't lose the rest.
- **It matches skills in two passes.** PostgreSQL trigram similarity resolves close spellings in a single query. Only what remains goes to the model, and its answer is rejected unless it names a skill that already exists in the catalog.
- **It never guesses in silence.** Unknown skills are shown to the user, who can request them. A talent manager then approves or declines.

![Each skill found in a CV is mapped to the company catalog, and unknown skills need approval](docs/images/cv-skill-mapping.png)

### 2. Seven AI agents, each with a safeguard

Every agent returns typed data checked against a schema. None of them can change the catalog or assign anyone on its own.

| Agent | What it does | What keeps it in check |
|---|---|---|
| CV extraction | Reads experience, education, certifications and skills | Fixed schema, noise filter, user review |
| Skill matching | Links synonyms and abbreviations to catalog skills | Answers outside the catalog are rejected |
| Skill generation | Suggests new skills for a category | Duplicates removed, talent manager edits before saving |
| Skill recommendations | Suggests what to learn next, with a reason | Each suggestion must match a catalog skill |
| Training recommendations | Explains which courses cover a gap | Courses are selected by SQL, not by the model |
| Candidate suggestions | Explains why someone fits a role | Ranked by formula, the model only writes the reason |
| Applicant ranking | Scores applicants and names missing skills | Starts from a computed score, which is used alone if the model fails |

In skill generation, for example, the AI proposes and the talent manager edits, removes or saves:

![The talent manager asks for skills, then reviews each AI suggestion before saving it to the catalog](docs/images/ai-review.png)

### 3. Matching that can be explained

The base score is the share of the role's required skills (*S*<sub>r</sub>) that the candidate holds and a talent manager has verified (*S*<sub>c</sub>):

```math
\text{score}(c, r) = \frac{|S_c \cap S_r|}{|S_r|} \times 100
```

Self-declared skills stay visible but don't count until they are verified. When applicants are ranked, the model receives this score and the missing skills, then returns a final score with a short justification.

Before suggesting candidates, a SQL query removes anyone who lacks the hours or already holds the role. Collaborators see the same comparison on each role: skills matched, skills missing, and training that would close the gap.

![Two roles with their match, the missing skills and a button to find training](docs/images/skill-gap.png)

### 4. Staffing as a state machine

![An open application is pending or under review. It can be approved, withdrawn or rejected. An assigned person can later be removed from the role](docs/images/staffing-states.png)

One approval sets off a chain of rules:

1. Check that a seat is open, that the person has enough weekly hours (40 by default) and that they don't already hold the role.
2. Create the assignment.
3. If it was the last seat, close the role and reject the remaining applicants with the reason "position filled".
4. Record the status changes in a history table and notify everyone affected.

Removing someone from a full role reopens it and publishes it again. Archiving a project frees its team and closes its applications.

![The talent pipeline, with every application stage and the actions available on a candidate](docs/images/pipeline.png)

### 5. Training that updates the profile

A collaborator enrolls, uploads proof, and a talent manager reviews it. On approval, the skills taught by the course are added to the profile as verified. If the person already has a skill, its level can only go up. If the approval is later revoked, the skills granted by that course are removed.

![Reviewing a training: open the proof, then approve and grant the skills, or reject with a reason](docs/images/training-review.png)

### 6. Real-time notifications

Browsers can't send an authorization header when they open a WebSocket. Putting the token in the URL could expose it in logs, so the client authenticates in its first message instead:

![The browser opens a WebSocket and sends its token in the first message. A valid token within 3 seconds registers the connection, otherwise it is closed. When an application is approved, the API saves the notification and pushes it to every open tab](docs/images/notifications.png)

If the connection drops, the client reconnects with exponential backoff, from 1 to 30 seconds.

### 7. Security

- **No passwords:** sign-in uses a six-digit code sent by email, valid for five minutes and deleted once used.
- **Two tokens with separate secrets:** a 15-minute access token, and a 30-day refresh token kept in an HTTP-only, same-site cookie.
- **Role-based access:** collaborator, talent manager and administrator each have their own protected routes.
- **Safe bulk import:** one invalid row in a CSV of users rejects the whole file, and the errors are listed row by row.

## Product tour

Orange arrows show what each button or link opens. Select an image to see it at full size.

| Project marketplace | Project staffing |
|---|---|
| ![Published projects; selecting one opens a preview with the match for each role](docs/images/marketplace.png) | ![A project and its roles, with the applicants for one role and the actions for another](docs/images/staffing.png) |
| **Collaborator:** browse open projects and preview the match for each role | **Talent manager:** follow each role, review its applicants or assign someone directly |
| **Talent pool** | **Skill categories** |
| ![The list of collaborators, with a menu to visit a profile or verify skills](docs/images/talent-pool.png) | ![Nested skill categories, with menus to add a subcategory or delete a category](docs/images/categories.png) |
| **Talent manager:** search collaborators and verify their skills | **Talent manager:** organize the shared catalog in nested categories |
| **Staffing dashboard** | **User management** |
| ![Team capacity, pending actions, application pipeline and open roles](docs/images/dashboard.png) | ![User accounts with filters by role, department and position, and the form to add a user](docs/images/users.png) |
| **Talent manager:** see capacity, pending actions and the biggest staffing gaps | **Administrator:** filter accounts, add users or import them from CSV |

*All screenshots show demo data.*

## Project management with Scrum

We chose Scrum for three reasons: the scope could change with feedback, the AI features needed several rounds of adjustment, and a two-person team benefits from short cycles with regular reviews.

![A cycle: product backlog of 53 user stories, sprint planning, sprint of 3 to 4 weeks with a daily stand-up, sprint review with the Product Owner, retrospective, then back to the backlog](docs/images/scrum.png)

| Scrum role | Who | Responsibility |
|---|---|---|
| Product Owner | Our supervisor at Sofrecom | Set the priorities and validated each increment |
| Scrum Master | Our academic supervisor at ISET Radès | Made sure the method was followed and helped remove obstacles |
| Development team | The two of us | Design, full-stack development, AI pipeline and testing |

Each sprint delivered a working part of the product, estimated in story points on the Fibonacci scale:

| Sprint | Goal | Duration | User stories | Points |
|:---:|---|:---:|:---:|:---:|
| 1 | Authentication and administration | 3 weeks | 8 | 38 |
| 2 | Collaborator profile and CV import | 3 weeks | 9 | 37 |
| 3 | Skill catalog and collaborator dashboard | 3 weeks | 10 | 47 |
| 4 | Project marketplace and staffing | 4 weeks | 15 | 76 |
| 5 | Training, notifications and AI recommendations | 4 weeks | 11 | 53 |
| | **Total** | **17 weeks** | **53** | **251** |

A story was done only when its API was validated with typed schemas, its interface was built, normal and edge cases were tested by hand, and nothing that already worked was broken. Each sprint closed with a retrospective on what worked, what was difficult and what to improve next.

## Testing

We documented 54 manual test scenarios across the five sprints, covering expected use and error cases such as duplicate applications, expired codes and invalid files. API behavior was checked in Postman.

AI features are the slowest part of the system. These are single measured requests:

| Request | Response time |
|---|---:|
| Rank the applicants for a role | 9.1 s |
| Generate 8 skills for a category | 18.0 s |
| Recommend skills to a collaborator | 20.6 s |
| Extract 3 sections from a CV | 38.2 s |

## Tech stack

| Part | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite, TanStack Router and Query, Zustand, Zod, Tailwind CSS, shadcn/ui |
| Backend | Python 3.14, FastAPI, SQLAlchemy 2 (async), Pydantic, Alembic |
| Database | PostgreSQL 16 with `pg_trgm` |
| AI | Pydantic AI, DeepSeek V4 Flash through OpenRouter, pdfplumber, PyMuPDF |
| Tooling | Docker Compose, uv, Bun, Ruff, Pyright |

## Getting started

You need Docker, [Bun](https://bun.sh), an [OpenRouter](https://openrouter.ai) API key, and a Gmail account with an [app password](https://support.google.com/accounts/answer/185833) to send the sign-in codes.

<details>
<summary><b>1. Create the two environment files</b></summary>

<br>

`backend/.env`

```env
PORT=8000

POSTGRES_SERVER=database
POSTGRES_PORT=5432
POSTGRES_USER=sofclimb
POSTGRES_PASSWORD=
POSTGRES_DB=sofclimb

# generate each secret with: openssl rand -hex 32
ACCESS_TOKEN_SECRET=
REFRESH_TOKEN_SECRET=
ALGORITHM=HS256

FRONTEND_ORIGINS=http://localhost:3000

EMAIL_USER=
EMAIL_PASS=

OPENROUTER_API_KEY=
```

`web/.env`

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_BACKEND_URL=http://localhost:8000
```

</details>

**2. Start the backend.** To receive the sign-in code, first change one of the account emails in `backend/seeders` to a Gmail address you can open.

```bash
cd backend
docker compose up --build -d
bash migrate_and_populate.sh
```

The script creates the tables and loads the demo data. It erases existing data, so use it only in development.

**3. Start the frontend** from the project root, in a second terminal.

```bash
cd web
bun install
bun run dev
```

Open http://localhost:3000. The interactive API documentation is at http://localhost:8000/docs.

For more detail, see the [API specification](API_SPEC.md) and the [database schema](SCHEMA.md).

## Limitations and next steps

- **Weighted skills:** every required skill counts the same in the base score. Talent managers should be able to mark some as essential.
- **Automated tests:** the manual scenarios should become an automated suite that runs on every change.
- **Matching quality:** we have not yet measured extraction and matching accuracy on a labeled set of CVs.
- **Scanned CVs:** a CV that is only a photo or scan of a page can't be read yet. Text recognition (OCR) would solve this.

## Authors

**Yahia Jouini** and **Kamel Anas Farrah**<br>
Bachelor's in Information Technology, Information Systems Development, ISET Radès, 2026
