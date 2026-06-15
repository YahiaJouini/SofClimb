# 🎓 Révision Soutenance Backend — Questions & Réponses

---

## 🔴 PRIORITÉ HAUTE — Questions quasi-certaines

---

### THÈME 1 : ARCHITECTURE GÉNÉRALE

#### Q1. Rôle de chaque couche (routers, services, schemas, models) ?
**Fichier :** `backend/app/` (structure globale)

> **Réponse :**
> - **Routers** → reçoit la requête HTTP, valide le body avec Pydantic, appelle le service, retourne la réponse. Aucune logique métier.
> - **Services** → toute la logique métier. Ne connaît pas HTTP.
> - **Schemas** → contrat d'interface entre front et back. Définit ce qui entre et ce qui sort.
> - **Models** → structure la DB (tables, colonnes, relations). Ne sort jamais vers le frontend.
>
> "Le router est mince. Si demain on remplace REST par GraphQL, seule la couche router change — la logique métier reste intacte. C'est la séparation des préoccupations."

---

#### Q2. Pourquoi séparer Pydantic et SQLAlchemy ?
**Fichier :** `backend/app/schemas/` vs `backend/app/database/models/`

> **Réponse :**
> 1. **Sécurité** — Le modèle DB contient des champs sensibles. Si on le renvoie directement, on fuite des données.
> 2. **Flexibilité** — Le schéma de création n'a pas les mêmes champs que le schéma de réponse.
> 3. **Validation automatique** — Pydantic valide avant l'exécution. SQLAlchemy ne valide qu'au commit (trop tard).
> 4. **Évolution indépendante** — On peut changer la DB sans impacter l'API publique.

---

#### Q3. Dependency Injection — pourquoi `Depends()` ?
**Fichier :** `backend/app/api/dependencies/auth.py`

> **Réponse :**
> 1. **Découplage** — L'endpoint ne sait pas comment la session DB est créée.
> 2. **Cycle de vie automatique** — `get_session` utilise `yield` : FastAPI ouvre la session avant, la ferme après.
> 3. **Testabilité** — En tests, on override la dépendance avec un mock.
> 4. **Chaînage** — FastAPI résout l'arbre de dépendances automatiquement.

---

#### Q4. Exception handlers vs middleware catch-all ?
**Fichier :** `backend/app/app.py` (lignes 42-85)

> **Réponse :**
> - **Exception handlers** → erreurs prévisibles (IntegrityError→409, HTTPException→code variable, ValidationError→422)
> - **Middleware catch-all** → filet de sécurité pour les erreurs imprévues → 500
>
> "C'est du defense-in-depth : chaque couche attrape ce que la précédente a laissé passer."

---

#### Q5. Pourquoi l'asynchrone (AsyncSession) ?
**Fichier :** `backend/app/database/database.py`

> **Réponse :**
> "L'asynchrone permet au serveur de ne pas bloquer pendant les opérations I/O. Pendant qu'on attend la réponse du LLM (5-10 secondes), le serveur peut traiter d'autres requêtes. FastAPI est nativement async — on exploite pleinement son event loop."

---

### THÈME 2 : AUTHENTIFICATION (OTP + JWT)

#### Q6. Expliquez le flux OTP complet.
**Fichiers :** `backend/app/api/routers/auth.py` + `backend/app/services/auth.py`

> **Réponse :**
> 1. `POST /auth/otp/request` → vérifie domaine corporate → vérifie user existe → génère code 6 chiffres → sauvegarde en DB → envoie par email
> 2. `POST /auth/otp/verify` → compare le code → vérifie expiration (5 min) → supprime l'OTP → génère access + refresh tokens
> 3. `POST /auth/token` → lit refresh depuis cookie → vérifie → génère nouvelle paire (rotation)

---

#### Q7. Pourquoi OTP et pas un mot de passe ?
**Fichier :** `backend/app/services/auth.py`

> **Réponse :**
> "Plateforme interne corporate. Les employés ont déjà un email vérifié par l'entreprise. L'OTP élimine les mots de passe faibles, la réutilisation entre sites, et le 'forgot password'. L'onboarding est instantané."

---

#### Q8. Brute-force sur le code 6 chiffres ?
**Fichier :** `backend/app/services/auth.py` (lignes 55-93)

> **Réponse :**
> 1. **Expiration 5 min** — fenêtre d'attaque trop courte
> 2. **Usage unique** — supprimé après vérification
> 3. **Domaine corporate** — l'attaquant doit connaître un email valide
> 4. *Amélioration identifiée :* "En production, j'ajouterais un rate-limiting (max 5 tentatives/email/10min)."

---

#### Q9. Pourquoi deux tokens (access + refresh) ?
**Fichier :** `backend/app/core/security.py`

> **Réponse :**
> - **Access token (15 min)** — dans le header Authorization. Court = si volé, dommage limité.
> - **Refresh token (30 jours)** — dans un cookie HttpOnly. Invisible au JavaScript (anti-XSS). Sert à renouveler l'access token sans re-demander l'OTP.
>
> "Deux secrets séparés = compartimentation. Si un secret fuite, l'autre reste protégé."

---

#### Q10. Pourquoi cookie HttpOnly et pas localStorage ?
**Fichier :** `backend/app/api/routers/auth.py` (lignes 24-34)

> **Réponse :**
> "localStorage est accessible depuis n'importe quel script JS. Une faille XSS = vol immédiat. Un cookie HttpOnly est invisible au JavaScript — seul le navigateur le gère. + `Secure` (HTTPS only) + `SameSite=Strict` (anti-CSRF)."

---

#### Q11. CORS + credentials — pourquoi pas `origins=*` ?
**Fichier :** `backend/app/app.py` (lignes 88-94)

> **Réponse :**
> "Restriction du navigateur : `origins=*` + `credentials=True` = le navigateur refuse. Sinon n'importe quel site pourrait envoyer des requêtes authentifiées au nom de l'utilisateur (CSRF). On doit lister explicitement les origines autorisées."

---

### THÈME 3 : PIPELINE CV (IA)

#### Q12. Les 5 étapes du pipeline CV ?
**Fichier :** `backend/app/cv_pipeline/pipeline.py`

> **Réponse :**
> 1. **PDF → Texte** (pdfplumber + PyMuPDF fallback)
> 2. **Texte → Chunks** (16 000 chars, overlap 200)
> 3. **Chunks → LLM en parallèle** (asyncio.gather, structured output)
> 4. **Merge + filtre pollution** (langues, soft skills)
> 5. **Skill mapping** (trigram + DB canonique → mapped/unmapped)

---

#### Q13. Pourquoi chunker le texte ?
**Fichier :** `backend/app/cv_pipeline/chunker.py`

> **Réponse :**
> "Les LLMs ont une limite de contexte. Si le CV est trop long, on le découpe en chunks de 16 000 caractères avec 200 chars d'overlap pour ne pas couper le contexte aux frontières. Les chunks sont traités en parallèle — ça divise le temps de réponse."

---

#### Q14. Pourquoi deux extracteurs PDF ?
**Fichier :** `backend/app/cv_pipeline/extractor.py`

> **Réponse :**
> - **pdfplumber (principal)** — meilleure fidélité de lecture, extrait les tableaux nativement
> - **PyMuPDF (fallback)** — plus robuste sur les layouts cassés, colonnes complexes, polices embarquées
>
> "On calcule un score de qualité. Si pdfplumber a un score < 0.60 ou texte < 200 chars → on essaie PyMuPDF → on garde le meilleur."

---

#### Q15. Temperature = 0, pourquoi ?
**Fichier :** `backend/app/cv_pipeline/agent.py` (ligne 188)

> **Réponse :**
> "Zéro créativité. C'est de l'extraction de faits, pas de la génération. Le même CV doit toujours donner le même résultat — c'est la reproductibilité."

---

#### Q16. Qu'est-ce que NativeOutput ?
**Fichier :** `backend/app/cv_pipeline/agent.py` (ligne 186)

> **Réponse :**
> "NativeOutput exploite le structured output natif du modèle via function calling. Le LLM est contraint par le schéma Pydantic — il ne peut retourner QUE des champs valides avec les bons types. Pas de parsing JSON manuel fragile."

---

#### Q17. PDF scanné (image) — que se passe-t-il ?
**Fichier :** `backend/app/cv_pipeline/extractor.py` (lignes 170-175)

> **Réponse :**
> "Les deux extracteurs retournent un texte vide. Le pipeline lève une RuntimeError explicite : 'The PDF may be scanned/image-only and requires OCR.' Le frontend affiche un message clair. On ne fait pas d'OCR — dans le contexte corporate, les CVs sont des exports Word/PDF avec text layer."

---

#### Q18. Filtre pollution (langues, soft skills) — pourquoi hardcodé ?
**Fichier :** `backend/app/cv_pipeline/pipeline.py` (lignes 80-100)

> **Réponse :**
> 1. **Fiabilité 100%** — une comparaison `if skill in blocklist` ne se trompe jamais
> 2. **Vitesse** — 0ms vs 3-5s pour un appel LLM
> 3. **Coût** — zéro token consommé
>
> "Le prompt dit déjà au LLM de ne pas extraire ces termes. Le filtre est un filet de sécurité derrière. On ne fait jamais confiance à 100% à un LLM."

---

#### Q19. Skill mapping — pourquoi ne pas garder les skills du LLM telles quelles ?
**Fichier :** `backend/app/cv_pipeline/skill_mapper.py`

> **Réponse :**
> "Le LLM peut retourner 'ReactJS', 'React.js', 'React 18' — c'est la même skill. Le mapping résout ça : trigram matching (similarité textuelle) puis validation DB. Résultat : mapped_skills (connues) + unmapped_skills (file d'attente pour le Talent Manager). C'est le principe de zero free-text skills."

---

### THÈME 4 : STAFFING / MATCHING IA

#### Q20. Les deux étapes du staffing ?
**Fichier :** `backend/app/services/talent_manager/project/staffing.py`

> **Réponse :**
> - **Stage 1 (math, rapide)** — Score = |skills_communs| / |skills_requis| × 100. Tri décroissant → Top 5.
> - **Stage 2 (LLM, lent)** — Envoie les Top 5 avec contexte au LLM → justification 1-2 phrases par candidat.
>
> "Le math fait le tri, le LLM fait le sens."

---

#### Q21. Pourquoi ne pas tout déléguer au LLM ?
**Fichier :** `backend/app/services/talent_manager/project/staffing.py`

> **Réponse :**
> 1. **Fiabilité** — Le score math est déterministe et vérifiable
> 2. **Performance** — Math = 2ms pour 100 candidats. LLM = 3-5s pour 5 candidats.
> 3. **Coût** — On n'envoie que 5 candidats au LLM, pas 100.
> 4. **Graceful degradation** — Si LLM tombe, le classement math reste disponible.

---

#### Q22. Que se passe-t-il si le LLM échoue ?
**Fichier :** `backend/app/services/talent_manager/project/staffing.py` (méthode `_call_staffing_agent`)

> **Réponse :**
> "Graceful degradation. `_call_staffing_agent()` retourne `None` via le try/except. Le service retourne les résultats mathématiques avec `ai_justification=""`. Le Talent Manager reçoit toujours son classement — juste sans les phrases. Le LLM est un enrichissement, pas une dépendance critique."

---

#### Q23. Contraintes A et B avant le scoring ?
**Fichier :** `backend/app/services/talent_manager/project/staffing.py` (méthode `_build_base_filters`)

> **Réponse :**
> - **Contrainte A** — Le collaborateur ne doit pas être déjà assigné à ce rôle (NOT EXISTS)
> - **Contrainte B** — `capacité_hebdo - charge_actuelle ≥ heures_du_rôle` (pas de surcharge)
>
> "Fait au niveau SQL (pas Python) pour la performance — on ne charge que les candidats éligibles en mémoire."

---

#### Q24. Pourquoi only `is_verified = True` dans le scoring ?
**Fichier :** `backend/app/services/talent_manager/project/staffing.py` (méthode `_load_full_pool_with_skills`)

> **Réponse :**
> "Les skills non-vérifiées n'ont pas été validées par le Talent Manager — elles peuvent être incorrectes ou exagérées. Le matching ne doit jamais reposer sur des données non-auditées. C'est data quality over data quantity."

---

### THÈME 5 : RECOMMENDATIONS IA

#### Q25. Comment fonctionne la recommandation de skills ?
**Fichier :** `backend/app/services/collaborator/recommendations.py`

> **Réponse :**
> 1. Charge le profil complet (poste, skills, éducation, expériences, certifications, trainings)
> 2. Vérifie suffisance (minimum 2 sections remplies)
> 3. Charge toutes les skills canoniques SAUF celles déjà possédées
> 4. Envoie profil + liste canonique au LLM → retourne 5-12 recommandations avec justification
> 5. Valide chaque suggestion par trigram matching contre la DB (zero hallucination)
> 6. Retourne les skills validées avec catégorie + raison
>
> "Le LLM ne peut recommander QUE des skills qui existent dans notre base. S'il invente, le trigram matcher rejette."

---

## 🟡 PRIORITÉ MOYENNE — Questions probables

---

### THÈME 6 : BASE DE DONNÉES & PERFORMANCE

#### Q26. selectinload vs joinedload ?
**Fichier :** Utilisé dans `staffing.py`, `recommendations.py`, etc.

> **Réponse :**
> - **joinedload** — JOIN SQL unique. Bon quand la relation est 1:1 ou qu'on charge peu d'éléments.
> - **selectinload** — Requête SELECT séparée avec `WHERE id IN (...)`. Bon pour les relations 1:N (listes) car un JOIN duplique les lignes parentes.
>
> "On combine les deux : `joinedload(User)` (1:1) + `selectinload(skills)` (1:N). Ça évite le problème N+1."

---

#### Q27. Qu'est-ce que le problème N+1 ?
**Fichier :** Partout où il y a des relations

> **Réponse :**
> "Si on charge 50 collaborateurs, puis qu'on accède à `collab.skills` un par un, SQLAlchemy fait 50 requêtes supplémentaires (1 + N). Avec `selectinload`, il fait UNE seule requête `SELECT * FROM skills WHERE collaborator_id IN (1,2,3,...50)`. De 51 requêtes → 2 requêtes."

---

### THÈME 7 : SÉCURITÉ & PRODUCTION

#### Q28. Risques d'envoyer des CVs à un LLM externe ?
**Fichier :** `backend/app/cv_pipeline/agent.py`

> **Réponse :**
> 1. Fuite de données personnelles
> 2. Rétention par le fournisseur
>
> *Mesures :* Header `X-OR-No-Fallback`, texte brut envoyé (pas le PDF complet), appel stateless. Architecture provider-agnostic → changer `base_url` dans le `.env` pour un modèle self-hosted suffit, zéro changement de code.

---

#### Q29. Changement de modèle LLM — combien de fichiers à modifier ?
**Fichier :** `backend/app/core/config.py` (settings)

> **Réponse :**
> "Zéro fichier Python. Uniquement le `.env` : `LLM_MODEL`, `OPENROUTER_BASE_URL`, `OPENROUTER_API_KEY`. Tous les services lisent depuis la config centralisée. C'est une architecture provider-agnostic — le format OpenAI-compatible est un standard."

---

#### Q30. Défis en production avec 500 collaborateurs ?
> **Réponse :**
> 1. **Latence** — LLM = 3-10s. Solution : cache, queue async pour le pipeline CV.
> 2. **Confidentialité** — Migrer vers un modèle self-hosted (Ollama, vLLM) sur l'infra interne.
> 3. **Coût** — Modèle open-source hébergé en interne → coût fixe au lieu de coût par token.

---

## 🟢 PRIORITÉ BASSE — Questions bonus

---

#### Q31. Pourquoi Argon2 et pas Bcrypt seul ?
**Fichier :** `backend/app/core/security.py` (lignes 21-27)

> **Réponse :**
> "Argon2 est le gagnant du Password Hashing Competition. Il est memory-hard (résiste aux GPU/ASIC). Bcrypt en fallback pour la compatibilité avec d'anciens hash."

---

#### Q32. Human-in-the-loop — les données du CV sont-elles sauvées automatiquement ?
**Fichier :** `backend/app/api/routers/collaborator/cv_parse.py`

> **Réponse :**
> "Non. Le pipeline retourne les données au frontend. Le collaborateur valide section par section, peut corriger, puis confirme. Chaque section est envoyée via des requêtes API séparées. L'IA propose, l'humain dispose."

---

#### Q33. Unmapped skills — qui décide ?
**Fichier :** `backend/app/services/talent_manager/` (gestion skills)

> **Réponse :**
> "Le Talent Manager est le garant de la taxonomie. Il reçoit les demandes de confirmation. Il peut approuver (ajout à la liste canonique + profil) ou rejeter/mapper vers une skill existante. C'est de la gouvernance centralisée."

---

## 📌 MÉMO RAPIDE — 10 phrases à retenir

| # | Phrase |
|---|--------|
| 1 | "Graceful degradation — si le LLM tombe, le math prend le relais" |
| 2 | "Score = intersection / requis × 100 — déterministe" |
| 3 | "Temperature 0 = reproductibilité" |
| 4 | "NativeOutput = structured output via function calling natif" |
| 5 | "Cookie HttpOnly = invisible au JavaScript — anti-XSS" |
| 6 | "OTP expire en 5 min — fenêtre trop courte pour du brute-force" |
| 7 | "Filtrage SQL, pas Python — push-down filtering pour la performance" |
| 8 | "Skills non-vérifiées exclues = data quality over data quantity" |
| 9 | "Overlap 200 chars = pas de perte de contexte aux frontières" |
| 10 | "Provider-agnostic — changer le .env suffit, zéro code modifié" |

---

## ⚠️ PIÈGES À ÉVITER

| Ne dis PAS | Dis plutôt |
|-----------|------------|
| "Je ne sais pas" | "Le problème qu'on résout ici c'est..." |
| "On est en train de développer X" (si ça n'existe pas) | "L'architecture permet de..." ou "En production j'ajouterais..." |
| "Le refresh token dure 15 min" | "L'ACCESS token dure 15 min, le REFRESH dure 30 jours" |
| "Modèle développé par Sofrecom" | "Modèle open-source déployé sur l'infra Sofrecom" |
| "PDF scanné = mauvais format" | "PDF scanné = pas de text layer → RuntimeError explicite" |
| "NativeOutput = output normal sans structuration" | "NativeOutput = contraint le LLM via function calling" |
