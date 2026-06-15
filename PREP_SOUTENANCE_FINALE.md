# 🎓 Guide de Préparation — Soutenance Technique SofClimb
> Durée : **1h30** | Jury : Prof IA/BDD + Prof Symfony

---

## 📋 STRUCTURE PROPOSÉE (1h30)

| Temps | Phase | Responsable |
|-------|-------|-------------|
| 0:00 – 0:05 | Introduction : contexte, problème, solution en 3 phrases | Toi ou binôme |
| 0:05 – 0:50 | **Démo live de l'application** (45 min) | Les deux |
| 0:50 – 1:30 | **Questions du jury** (40 min) | Les deux |

---

## 🎬 PARTIE 1 — DÉMO (45 minutes)

### Script de démo recommandé (ordre logique)

#### 🔵 [5 min] Pitch d'ouverture (binôme 1 parle)
> "SofClimb est une plateforme interne de mobilité talent pour Sofrecom Tunisia, une filiale d'Orange Group.
> Le problème : la RH ne sait pas quels employés ont les compétences pour un projet donné. Le matching se fait manuellement via Excel.
> Notre solution : une plateforme IA qui calcule automatiquement le delta compétences, recommande les meilleurs candidats, et gère tout le cycle de vie d'une candidature projet."

---

#### 🟠 [5 min] Démo : Connexion OTP (toi ou binôme)
1. Ouvrir la page de login
2. Entrer un email corporate
3. Montrer le code OTP reçu
4. Se connecter

> **Phrase clé à dire :** *"On a choisi OTP plutôt qu'un mot de passe car c'est une plateforme corporate. Les employés ont déjà un email vérifié par l'entreprise. Ça élimine les mots de passe faibles, la réutilisation, et le 'forgot password'. L'onboarding est instantané."*

---

#### 🟢 [8 min] Démo : Parcours Collaborateur (binôme 2)
1. Profil vide → uploader un CV PDF
2. Attendre le traitement IA (20-30s, spinner visible)
3. Montrer les données extraites : compétences, expériences, formations, certifications
4. Valider section par section ("human-in-the-loop")
5. Naviguer vers les recommandations IA de compétences

> **Phrase clé :** *"L'IA propose, l'humain dispose. Le collaborateur valide chaque section avant persistance. Aucune donnée n'est sauvée automatiquement — c'est du human-in-the-loop."*
>
> **Sur les recommandations :** *"Le LLM ne peut recommander QUE des compétences qui existent dans notre référentiel canonique. S'il invente une compétence, le trigram matcher la rejette — zéro hallucination en base."*

---

#### 🔴 [8 min] Démo : Parcours Talent Manager (binôme 1)
1. Se connecter en tant que Talent Manager
2. Créer un besoin projet (ex: "2 devs React, 3 mois")
3. Définir les compétences requises
4. Lancer le matching IA → montrer les résultats (top 5 + justifications)
5. Approuver/Rejeter une candidature

> **Phrase clé sur le matching :** *"Le matching est en deux étapes : d'abord un score mathématique — intersection des compétences divisée par les compétences requises — puis le LLM enrichit les top 5 avec une justification en langue naturelle. Le math fait le tri, le LLM fait le sens."*
>
> **Phrase clé sur la robustesse :** *"Si le LLM est indisponible, le service retourne les résultats mathématiques. Le LLM est un enrichissement, pas une dépendance critique."*

---

#### 🟣 [5 min] Démo : Gestion des compétences (Talent Manager)
1. Montrer la liste canonique des compétences
2. Montrer les skills non-mappées (queue d'approbation)
3. Approuver une compétence extraite d'un CV

> **Phrase clé :** *"Tolérance zéro pour les compétences en texte libre. Chaque compétence du système est validée par le Talent Manager. C'est une gouvernance centralisée de la taxonomie."*

---

#### ⚙️ [4 min] Démo : Panneau Admin (optionnel / si temps)
1. Créer un utilisateur manuellement
2. Importer via CSV
3. Montrer la gestion des rôles/départements

---

#### 🏗️ [10 min] Présentation architecture (toi ou binôme, avec slide/schéma)
Structure à montrer :
```
Frontend (React 19 + TanStack)
        ↓ HTTP/REST JSON
Backend FastAPI (Routers → Services → Models)
        ↓ SQLAlchemy AsyncSession
PostgreSQL (pg_trgm, UUID, Enum)
        ↓ (pipeline IA)
DeepSeek V4 Flash via OpenRouter
```

> Points à souligner :
> - Séparation stricte Pydantic (API) / SQLAlchemy (DB)
> - Architecture domain-driven (`skills/`, `projects/`, `users/`)
> - Async bout-en-bout (FastAPI + AsyncSession + asyncio)
> - Provider-agnostic LLM (`.env` suffit pour changer de modèle)

---

## ❓ PARTIE 2 — QUESTIONS DU JURY

---

## 👩‍🏫 PROF IA & BASE DE DONNÉES — Questions probables

### 🤖 Sur l'IA / Pipeline CV

**Q: Comment fonctionne votre pipeline d'extraction de CV ?**
> 5 étapes :
> 1. **PDF → Texte** : deux extracteurs (pdfplumber + PyMuPDF), score de qualité, meilleur gardé
> 2. **Texte → Chunks** : 16 000 chars, overlap de 200 chars (pas de perte de contexte aux frontières)
> 3. **Chunks → LLM en parallèle** : asyncio.gather, sémaphore de 5, structured output Pydantic
> 4. **Merge + filtre** : déduplication, filtrage des soft skills et langues
> 5. **Skill mapping** : trigram pg_trgm + LLM fallback → zéro skill inventée en base

**Q: Qu'est-ce que la température 0 ?**
> "Zéro créativité. C'est de l'extraction de faits, pas de la génération créative. Le même CV doit toujours donner le même résultat — reproductibilité absolue."

**Q: Comment évitez-vous les hallucinations du LLM ?**
> Deux mécanismes :
> - **NativeOutput** (structured output) : le LLM est contraint par un schéma Pydantic via function calling — il ne peut retourner que des champs valides avec les bons types
> - **Trigram matching + validation DB** : chaque compétence extraite est confrontée au référentiel canonique. Si pas de match → rejetée. Si match flou → deuxième passe LLM pour confirmation. Résultat : zéro donnée inventée en base.

**Q: Pourquoi DeepSeek V4 Flash et pas GPT-4 ?**
> Rapport qualité/coût optimal. DeepSeek V4 Flash suit très bien les instructions strictes (structured output) à un coût 10x inférieur à GPT-4. De plus, l'architecture est **provider-agnostic** — changer de modèle ne nécessite que de modifier le `.env`, zéro changement de code Python.

**Q: Pourquoi deux extracteurs PDF (pdfplumber + PyMuPDF) ?**
> Certains PDFs (colonnes multiples, tableaux, polices embarquées) sont mieux traités par l'un ou l'autre. On calcule un score de qualité (longueur + densité du texte). Si pdfplumber retourne < 200 chars ou score < 0.60, on essaie PyMuPDF. On garde le meilleur. C'est une stratégie de redondance intelligente.

**Q: PDF scanné (image) — que se passe-t-il ?**
> "Les deux extracteurs retournent un texte vide. Le pipeline lève une RuntimeError explicite avec un message clair. On ne fait pas d'OCR — dans un contexte corporate, les CVs sont des exports Word/PDF avec text layer."

**Q: Comment fonctionne le matching de compétences (staffing) ?**
> Deux étapes :
> - **Stage 1 (mathématique, 2ms)** : Score = `|compétences_communes| / |compétences_requises| × 100`. Filtre SQL d'abord (capacité hebdomadaire, pas déjà assigné). Top 5 retenus.
> - **Stage 2 (LLM, 3-5s)** : Les top 5 sont envoyés avec contexte au LLM qui génère une justification 1-2 phrases par candidat.
>
> "Le math fait le tri, le LLM fait le sens."

**Q: Pourquoi ne pas tout déléguer au LLM pour le matching ?**
> 1. Fiabilité : le score math est déterministe et auditable
> 2. Performance : math = 2ms pour 100 candidats vs LLM = 3-5s pour 5 candidats
> 3. Coût : on ne consomme des tokens que pour 5 candidats, pas 100
> 4. Graceful degradation : si le LLM tombe, le classement reste disponible

**Q: C'est quoi le trigram matching ?**
> pg_trgm est une extension PostgreSQL qui découpe les chaînes en trigrammes (sous-séquences de 3 caractères) et calcule un indice de similarité entre 0 et 1. "ReactJS" vs "React" → 0.85. C'est du fuzzy matching côté base de données, sans passer par Python. Ultra-rapide car indexé côté DB.

---

### 🗄️ Sur la Base de Données

**Q: Pourquoi PostgreSQL et pas MySQL ?**
> Trois raisons techniques :
> 1. **pg_trgm** : extension native pour le trigram matching — essentiel pour notre skill mapping
> 2. **UUID natif** : meilleur support, types natifs, pas d'auto-increment exposable
> 3. **Types avancés** : Enum natifs, JSONB, meilleure conformité SQL standard
> 4. **Async SQLAlchemy** : asyncpg driver (PostgreSQL) est plus mature et performant que les alternatives MySQL async

**Q: Pourquoi UUID et pas INTEGER auto-increment pour les IDs ?**
> Pour les entités sensibles (utilisateurs, collaborateurs) :
> - Pas d'énumération d'IDs possible (IDOR protection)
> - Génération côté application (pas besoin d'un round-trip DB pour connaître l'ID)
> - Meilleur pour les systèmes distribués
>
> Pour les entités non-sensibles (categories, skills, departments) → INTEGER suffit.

**Q: Expliquez vos choix de relations entre tables**
> Exemples :
> - `collaborators` étend `users` via FK sur `users.id` → héritage par composition (un user peut être un collaborateur)
> - `collaborator_skills` est une table de jointure enrichie (avec proficiency_level, origin, is_verified) → pas une simple M:N
> - `project_applications` a un `project_application_history` → audit trail complet des changements de statut

**Q: selectinload vs joinedload — quand utiliser lequel ?**
> - `joinedload` : relations 1:1 ou N:1 (ex: user → department). Un seul JOIN SQL.
> - `selectinload` : relations 1:N (ex: collaborateur → skills). Un JOIN duplique les lignes parentes → problème cartésien. selectinload fait une requête séparée `WHERE id IN (...)`.
>
> On combine les deux pour éviter le problème N+1 : de 51 requêtes → 2 requêtes pour 50 collaborateurs.

**Q: Qu'est-ce que le problème N+1 ?**
> Si on charge 50 collaborateurs puis qu'on accède à `collab.skills` un par un, SQLAlchemy exécute 50 requêtes supplémentaires (1 + N = 51). Avec selectinload : 1 requête pour les collaborateurs + 1 requête `SELECT * FROM skills WHERE collaborator_id IN (id1, id2, ..., id50)` = **2 requêtes au lieu de 51**.

**Q: Pourquoi Alembic pour les migrations ?**
> Alembic est le standard de facto pour SQLAlchemy. Il versionne le schéma de la DB, permet le rollback, et génère automatiquement les migrations diff entre le modèle et l'état actuel. C'est l'équivalent de `git` pour le schéma de base de données.

---

### 🔐 Sur la Sécurité

**Q: Pourquoi OTP plutôt qu'un mot de passe classique ?**
> Plateforme interne corporate. Les employés ont un email d'entreprise vérifié. L'OTP élimine :
> - Les mots de passe faibles
> - La réutilisation de mots de passe
> - La gestion "forgot password"
> L'onboarding est instantané. La sécurité est plus forte (secret unique, usage unique, expire en 5 min).

**Q: Vulnérabilité brute-force sur le code 6 chiffres ?**
> 1. Expiration 5 min — fenêtre d'attaque trop courte
> 2. Usage unique — supprimé après vérification
> 3. Domaine corporate — l'attaquant doit connaître un email valide interne
> 4. *(Amélioration production)* : rate-limiting côté Redis — max 5 tentatives/email/10min

**Q: Pourquoi deux tokens (access + refresh) ?**
> - **Access token (15 min)** : dans le header Authorization. Court = si intercepté, dommage limité dans le temps.
> - **Refresh token (30 jours)** : dans un cookie HttpOnly. Invisible au JavaScript → impossible à voler via XSS. Sert à renouveler l'access token silencieusement.
>
> "Deux secrets séparés = compartimentation. Si un fuite, l'autre reste protégé."

**Q: Pourquoi cookie HttpOnly et pas localStorage ?**
> localStorage est lisible depuis n'importe quel script JS. Une faille XSS → vol immédiat du token. Un cookie HttpOnly est invisible au JavaScript — seul le navigateur le gère. Combiné avec `Secure` (HTTPS only) et `SameSite=Strict` (anti-CSRF), c'est la meilleure pratique de l'industrie.

---

## 👩‍🏫 PROF SYMFONY — Questions probables

> La prof Symfony connaît très bien l'architecture MVC, l'injection de dépendances, les ORMs (Doctrine), les migrations, les bundles, les services, et les bonnes pratiques backend. Elle va chercher les équivalences avec ce qu'elle connaît.

**Q: Votre architecture ressemble à quoi par rapport à Symfony ?**

| Concept Symfony | Équivalent SofClimb |
|-----------------|---------------------|
| Controller (thin) | FastAPI Router |
| Service Layer | `app/services/` (domain-driven) |
| Entity (Doctrine) | SQLAlchemy Model |
| DTO / Form Type | Pydantic Schema |
| Dependency Injection Container | `Depends()` de FastAPI |
| Doctrine Migrations | Alembic |
| Bundle/Module | Dossier par domaine (`skills/`, `projects/`) |
| Doctrine QueryBuilder | SQLAlchemy AsyncSession + selectinload |
| Serializer | Pydantic `model_dump()` / `model_validate()` |
| Event Listener | Middleware FastAPI |

**Q: Pourquoi FastAPI plutôt que Django ou Flask ?**
> 1. **Performances** : FastAPI est basé sur Starlette (ASGI), async natif. Django = WSGI synchrone (moins adapté aux I/O-bound comme les appels LLM).
> 2. **Type safety** : Intégration native Pydantic — validation automatique des types à l'entrée. Django/DRF require beaucoup de boilerplate.
> 3. **Documentation auto** : OpenAPI/Swagger générée automatiquement sans plugin.
> 4. **Async LLM** : On fait des appels API LLM en parallèle avec asyncio — FastAPI en async natif est parfait pour ça.

**Q: Pourquoi Python et pas PHP/Symfony pour le backend ?**
> Choix stratégique lié au domaine IA :
> - L'écosystème IA/ML est Python-dominant (LangChain, OpenAI SDK, pdfplumber, PyMuPDF, Pydantic AI)
> - Les bibliothèques de NLP et de traitement de documents sont matures uniquement en Python
> - FastAPI + asyncio est parfaitement adapté aux workloads I/O-bound (appels LLM asynchrones)
> - Symfony aurait nécessité des bridges Python pour l'IA ou des microservices séparés — complexité architecturale inutile

**Q: Votre injection de dépendances — comment ça marche ?**
> FastAPI utilise `Depends()` — un système déclaratif similaire au container IoC de Symfony.
> ```python
> @router.get("/me")
> async def get_me(
>     session: AsyncSession = Depends(get_session),  # DB injectée
>     current_user: User = Depends(get_current_user)  # Auth injectée
> ):
> ```
> FastAPI résout l'arbre de dépendances automatiquement. `get_session` utilise `yield` — FastAPI ouvre la session avant la requête, la ferme après (comme un `finally`). En tests, on override les dépendances avec des mocks — testabilité parfaite.

**Q: Comment vous gérez les migrations de base de données ?**
> Alembic — l'équivalent de Doctrine Migrations pour SQLAlchemy.
> - `alembic revision --autogenerate` détecte le diff entre les modèles Python et la DB
> - `alembic upgrade head` applique les migrations
> - Versionné en Git, rollback possible via `alembic downgrade`
> - Le fichier `alembic.ini` + `env.py` configurent la connexion

**Q: Comment vous gérez les erreurs HTTP ?**
> Deux niveaux :
> 1. **Exception handlers déclarés dans `app.py`** : `IntegrityError → 409`, `HTTPException → code variable`, `ValidationError → 422` — erreurs prévisibles avec réponse structurée
> 2. **Middleware catch-all** : pour les erreurs imprévues → 500 propre
>
> "Defense-in-depth : chaque couche attrape ce que la précédente a laissé passer."

**Q: Votre ORM — comment vous évitez le lazy loading problématique ?**
> SQLAlchemy en mode async interdit le lazy loading (les relations sont levées en erreur si on n'a pas préchargé explicitement). On doit déclarer toutes les relations à charger dans la requête : `selectinload` ou `joinedload`. C'est plus verbeux mais ça rend chaque requête prédictible et optimisable.

**Q: Comment est structuré votre routing ?**
> Domain-driven. Chaque domaine a son propre router :
> ```
> api/routers/
>   auth.py
>   collaborator/
>     profile.py
>     skills.py
>     cv_parse.py
>   talent_manager/
>     projects.py
>     staffing.py
>   admin/
>     users.py
> ```
> Les routers sont enregistrés dans `app.py` avec préfixes (`/api/v1/...`). Équivalent de `config/routes.yaml` en Symfony.

**Q: Votre frontend — pourquoi React et pas Vue/Angular ?**
> - React 19 avec Server Components et les dernières optimisations de rendu
> - TanStack Router : routing type-safe, file-based, sans magic string dans les routes
> - TanStack Query : gestion de cache serveur, invalidation intelligente, états loading/error automatiques
> - TypeScript strict : équivalent du type system PHP 8.x mais plus expressif
> - Vite + Bun : temps de build et de développement très rapides

---

## 🔥 QUESTIONS PIÈGES — Réponses préparées

**Q: C'est quoi la vraie valeur ajoutée de votre IA par rapport à un simple filtre SQL ?**
> "Le filtre SQL dit qui a React. L'IA dit pourquoi ce candidat est le meilleur pour CE projet spécifique — en tenant compte de son expérience, de ses formations, de sa progression. C'est la différence entre un moteur de recherche et un conseiller RH."

**Q: Si votre LLM retourne n'importe quoi, que se passe-t-il ?**
> "Deux garde-fous : NativeOutput force le LLM dans un schéma Pydantic strict via function calling — il ne peut pas retourner un champ invalide. Et le trigram matcher valide chaque compétence contre la DB avant persistance. Si une compétence n'existe pas → rejetée. Le pire cas : le LLM tombe → graceful degradation vers les résultats mathématiques."

**Q: Pourquoi pas de microservices ?**
> "C'est un projet PFE avec une équipe de 2. Les microservices apportent de la complexité opérationnelle (service discovery, load balancing, distributed tracing) qui n'est pas justifiée à cette échelle. Notre architecture est domain-driven mais monolithique — chaque domaine est isolé dans son module, la migration vers des microservices serait possible sans refactoring majeur."

**Q: Comment vous gérez la confidentialité des CVs envoyés au LLM externe ?**
> 1. On envoie le texte brut extrait (pas le fichier PDF avec métadonnées)
> 2. Header `X-OR-No-Fallback` : OpenRouter ne reroute pas vers d'autres providers
> 3. Architecture provider-agnostic : migrer vers un modèle self-hosted (Ollama) ne nécessite que de changer le `.env`
> 4. Appels stateless : aucune donnée n'est stockée côté API

**Q: Votre plateforme passe-t-elle à l'échelle ?**
> "Pour 500 collaborateurs, les bottlenecks identifiés :
> 1. Pipeline CV (LLM) → queue async avec Celery/Redis
> 2. Confidentialité → modèle self-hosted vLLM sur infra interne
> 3. Performance DB → indexes sur collaborator_id, skill_id déjà en place"

**Q: Pourquoi pas de tests automatisés visibles dans votre démo ?**
> *(Si cette question arrive)* "La stratégie de tests est définie : tests unitaires sur les services (mock des sessions DB via Depends()), tests d'intégration sur les routes FastAPI avec TestClient. En PFE, la priorité a été de livrer toutes les features. Les tests de la logique critique (staffing score, skill mapping) sont une amélioration identifiée pour la mise en production."

---

## 📊 ARCHITECTURE EN UN SCHÉMA (à dessiner au tableau si demandé)

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  React 19 + TypeScript + TanStack Router + TanStack Query + Vite │
└─────────────────────────────┬───────────────────────────────────┘
                              │ REST JSON (JWT Bearer)
┌─────────────────────────────▼───────────────────────────────────┐
│                          BACKEND                                 │
│              FastAPI (ASGI, async, Python 3.12)                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────────┐  │
│  │ Routers  │→ │ Services │→ │ Models   │  │ Pydantic       │  │
│  │(HTTP)    │  │(Business)│  │(SQLAlch.)│  │ Schemas (API)  │  │
│  └──────────┘  └──────────┘  └──────────┘  └────────────────┘  │
│                     │              │                             │
│            ┌────────▼──────────────▼──────────┐                 │
│            │     AsyncSession (asyncpg)         │                │
└────────────┼──────────────────────────────────┼─────────────────┘
             │                                  │
┌────────────▼──────────┐            ┌──────────▼──────────────┐
│     PostgreSQL         │            │  DeepSeek V4 Flash       │
│  (pg_trgm, UUID, Enum) │            │  via OpenRouter          │
│  Alembic Migrations    │            │  (provider-agnostic)     │
└────────────────────────┘            └─────────────────────────┘
```

---

## 📌 10 PHRASES À AVOIR EN BOUCHE

1. *"Le math fait le tri, le LLM fait le sens"* — staffing matching
2. *"L'IA propose, l'humain dispose"* — human-in-the-loop CV parsing
3. *"Zéro compétence inventée en base — le trigram matcher valide tout"* — anti-hallucination
4. *"Temperature 0 = reproductibilité, pas de créativité"* — LLM config
5. *"Cookie HttpOnly — invisible au JavaScript, anti-XSS"* — sécurité
6. *"Graceful degradation — si le LLM tombe, le classement math reste"* — robustesse
7. *"Provider-agnostic — changer de modèle LLM = modifier le .env uniquement"* — architecture
8. *"Router mince, service épais — séparation des préoccupations"* — architecture
9. *"Overlap 200 chars — pas de perte de contexte aux frontières de chunk"* — pipeline CV
10. *"Data quality over data quantity — only is_verified=True pour le scoring"* — intégrité

---

## ⚠️ PIÈGES CLASSIQUES À ÉVITER

| ❌ Ne dis PAS | ✅ Dis plutôt |
|--------------|--------------|
| "Je ne sais pas" | "Le problème qu'on résout ici c'est..." puis revenir dessus |
| "On est en train de développer X" | "L'architecture prévoit X, en production j'ajouterais..." |
| "Le refresh token dure 15 min" | "L'ACCESS token dure 15 min, le REFRESH dure 30 jours" |
| "Modèle développé par nous" | "Modèle open-source DeepSeek déployé via OpenRouter" |
| "NativeOutput = JSON normal" | "NativeOutput = function calling natif — le LLM est contraint par un schéma Pydantic" |
| "PDF scanné ne marche pas" | "PDF scanné = pas de text layer → RuntimeError explicite avec message clair" |
| Débattre une question de la prof Symfony sur Symfony | "En Symfony l'équivalent serait... et notre approche résout le même problème en..." |

---

## 🎯 CHECKLIST AVANT LA SOUTENANCE

- [ ] Application démarrée et fonctionnelle (backend + frontend + DB)
- [ ] Données de démonstration chargées (seeders)
- [ ] Comptes de démo prêts : 1 Collaborateur + 1 Talent Manager + 1 Admin
- [ ] CV de test prêt (PDF texte, pas scanné)
- [ ] Projet avec besoins définis + candidats disponibles dans la DB
- [ ] Slides architecture préparées (optionnel mais recommandé)
- [ ] Avoir relu REVISION_SOUTENANCE.md (questions/réponses détaillées)
- [ ] Savoir dessiner le schéma architecture au tableau
- [ ] Connaître les numéros de lignes des fichiers clés (au cas où on demande du code)
- [ ] Répartition claire des parties entre toi et ton binôme

---

## 📁 FICHIERS CLÉS À CONNAÎTRE (si on demande "montrez le code")

| Sujet | Fichier |
|-------|---------|
| Pipeline CV complet | `backend/app/cv_pipeline/pipeline.py` |
| Extraction PDF | `backend/app/cv_pipeline/extractor.py` |
| Agent LLM + NativeOutput | `backend/app/cv_pipeline/agent.py` |
| Skill mapper (trigram) | `backend/app/cv_pipeline/skill_mapper.py` |
| Staffing matching | `backend/app/services/talent_manager/project/staffing.py` |
| Authentification OTP | `backend/app/services/auth.py` |
| Sécurité JWT | `backend/app/core/security.py` |
| Architecture app | `backend/app/app.py` |
| Config DB async | `backend/app/database/database.py` |
| Recommandations IA | `backend/app/services/collaborator/recommendations.py` |
