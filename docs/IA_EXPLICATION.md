# Explication complète : Comment SofClimb utilise l'IA

## Le problème fondamental

Un PDF (CV d'un collaborateur) → extraire des données structurées (compétences, expériences, formations, certifications) → les mettre dans PostgreSQL.
Un PDF = texte brut sans structure. L'IA fait le travail d'interprétation qu'un humain ferait.

---

## Les 3 principes méthodologiques

### 1. Pipeline ETL (Extract – Transform – Load)

```
Extract  = Prendre le texte brut du PDF
Transform = Le découper, l'envoyer à l'IA, fusionner les résultats
Load     = Enregistrer les données structurées en BDD
```

Pipeline en étapes séquentielles, chacune avec une responsabilité unique. Si une étape échoue, on sait exactement où.

### 2. Prompt Engineering itératif

Le "prompt" = l'instruction donnée au LLM. Exemple :
> "Voici un texte de CV. Extrais les compétences, formations, expériences et certifications au format JSON suivant : {...}"

"Itératif" = ajusté plusieurs fois pendant le développement. Choix clés :
- **Température 0.0** : le modèle ne "crée" rien, déterministe
- **Sortie Pydantic** : format JSON exact forcé (si déviation → erreur)
- **DeepSeek V4 Flash** : choisi pour rapport qualité/coût + capacité à suivre instructions strictes

### 3. Validation par ancrage (Grounding)

Risque des LLM : **hallucinations** (inventer "QuantumReactFlux").

Solution : **aucune compétence n'entre en BDD sans validation contre le référentiel canonique.**

- **Passe 1 — Trigram (pg_trgm)** : Extension PostgreSQL, similarité textuelle. "ReactJS" vs "React" → 0.85 → match.
- **Passe 2 — LLM fallback** : Si trigram échoue, 2e appel IA tente résolution ("React.js" = "React" ?). Si pas de match → **rejeté**.

Résultat : zéro donnée inventée en BDD.

---

## Les 4 étapes du pipeline d'extraction

### Étape 1 : Extraction du texte brut

```
CV.pdf → texte brut
```

- **Deux** bibliothèques : `pdfplumber` et `PyMuPDF`
- Les deux extraient indépendamment
- Score de qualité compare → le meilleur est gardé
- Pourquoi deux ? Certains PDFs mieux traités par l'un (tableaux, colonnes, scans)

### Étape 2 : Segmentation en chunks

```
texte brut (10 pages) → [chunk 1] [chunk 2] [chunk 3]
```

- LLM a fenêtre de contexte limitée → pas 50 000 chars d'un coup
- Morceaux de **16 000 caractères**
- **Overlap de 200 chars** : début du chunk 2 reprend fin du chunk 1 (ne pas couper une phrase)
- Découpage respecte frontières naturelles (paragraphe, phrase)

### Étape 3 : Analyse LLM concurrente

```
[chunk 1] → DeepSeek → {compétences: [...], expériences: [...]}
[chunk 2] → DeepSeek → {compétences: [...], formations: [...]}
[chunk 3] → DeepSeek → {certifications: [...]}
```

- Chaque chunk envoyé **en parallèle** à DeepSeek V4 Flash (via OpenRouter)
- **Sémaphore de 5** : max 5 appels simultanés (ne pas surcharger l'API)
- Retourne objet **Pydantic typé** (`NativeOutput`) — pas du texte libre
- Mauvais format → erreur automatique, pas de donnée corrompue

### Étape 4 : Fusion + Validation

```
résultats chunks → fusion → déduplication → validation trigram → BDD
```

- Résultats fusionnés (même skill dans 2 chunks → gardé une fois)
- **Déduplication** : "React" trouvé 3 fois → une seule entrée
- **Cartographie bipartite** :
  - Passe 1 : trigram en PostgreSQL (rapide, exact)
  - Passe 2 : LLM pour synonymes non résolus (lent, sémantique)
- Seules les compétences **validées** entrent dans le profil

---

## Temps d'exécution

- CV classique (2-3 pages) : **20 à 30 secondes**
- Asynchrone — l'interface ne bloque pas, spinner puis résultats

---

## Le rôle de PydanticAI

**PydanticAI** est le framework d'orchestration qui pilote tous les agents IA de SofClimb. Ce n'est PAS Pydantic (la lib de validation) — c'est un framework séparé spécialisé pour construire des agents LLM typés.

### Ce que PydanticAI apporte concrètement :

| Fonctionnalité | Sans PydanticAI | Avec PydanticAI |
|----------------|-----------------|-----------------|
| Appel au LLM | Tu fais un `requests.post()` brut à l'API | Tu définis un `Agent` avec un prompt système et un schéma de sortie |
| Format de réponse | Tu parses le JSON à la main (risque d'erreur) | PydanticAI force le LLM à répondre dans ton schéma Pydantic exact |
| Gestion d'erreurs | Tu gères toi-même les retries, timeouts | PydanticAI gère automatiquement |
| Type safety | Aucune — c'est un `dict` | La réponse est un objet Python typé (`NativeOutput`, `SkillRecommendation`, etc.) |

### Comment ça marche dans SofClimb :

```python
# Tu définis un agent avec :
# 1. Un modèle (DeepSeek V4 Flash via OpenRouter)
# 2. Un prompt système (instructions strictes)
# 3. Un schéma de sortie (Pydantic model)

agent = Agent(
    model="openrouter:deepseek/deepseek-chat",
    system_prompt="Tu es un extracteur de CV. Extrais les données...",
    result_type=NativeOutput  # ← schéma Pydantic strict
)

# Quand tu appelles l'agent :
result = await agent.run(texte_du_chunk)
# result.data est DIRECTEMENT un objet NativeOutput typé
# Pas de parsing JSON, pas de try/except, pas de "maybe it returned garbage"
```

### Pourquoi c'est important :

1. **Élimine les réponses malformées** : Si le LLM ne respecte pas le schéma → PydanticAI réessaie automatiquement ou lève une erreur propre
2. **Type safety de bout en bout** : Du prompt jusqu'à la BDD, tout est typé (pas de `dict["skills"]` qui peut être `None` sans prévenir)
3. **Testable et observable** : Tu peux mocker l'agent dans les tests, logger chaque appel, mesurer les latences
4. **Découplage** : Si demain tu changes de modèle (GPT-4, Claude, Llama), tu changes UNE ligne — le reste du code ne bouge pas

### En résumé :

PydanticAI = le **chef d'orchestre** qui :
- Envoie le bon prompt au bon modèle
- Force la réponse dans le bon format
- Gère les erreurs et retries
- Retourne un objet Python propre et typé

Sans PydanticAI, tu aurais du code spaghetti avec des `json.loads()`, des `try/except`, des `if "skills" in response` partout.

---

## Les 6 agents IA de SofClimb

| # | Agent | Ce qu'il fait | Quand | Validation |
|---|-------|---------------|-------|------------|
| 1 | Extraction de CV | PDF → compétences, formations, expériences, certifications | Onboarding (Sprint 1) + MAJ profil (Sprint 2) | Trigram + LLM fallback |
| 2 | Mapping de compétences | Résout les synonymes ("ReactJS" → "React") | Après extraction | Similarité trigram (pg_trgm) |
| 3 | Génération de compétences | TM demande des skills pour une catégorie → IA propose | Sprint 3 (US-20) | Vérification unicité BDD |
| 4 | Recommandations de compétences | Analyse profil → suggère 5-12 skills à acquérir + justification | Sprint 5 (US-51) | Trigram anti-hallucination |
| 5 | Recommandations de formations | Identifie formations couvrant les skill gaps pour un rôle | Sprint 5 (US-52) | Correspondance directe skill gap |
| 6 | Staffing IA (classement + assignation) | Classe les candidatures + justifie les recommandations d'assignation | Sprint 4 (US-38, US-39) | Score math + justification LLM |

Tous partagent : température 0.0 + Pydantic strict + validation contre référentiel canonique.

---

## Détail de chaque agent

### Agent 1 : Extraction de CV

**Fichier code :** `backend/app/cv_pipeline/agent.py`

**Quand il est appelé :**
- Onboarding (Sprint 1) : le collaborateur uploade son CV pour la première fois
- Mise à jour profil (Sprint 2) : le collaborateur re-uploade un CV pour synchroniser son profil

**Entrée :** Texte brut du CV (un chunk de max 16K caractères)

**Sortie (schéma Pydantic `CVRawExtraction`) :**
```
{
  first_name, last_name, email, phone, bio,
  linkedin_url, github_url,
  educations: [{degree, school, start_year, end_year}],
  experiences: [{title, company, start_date, end_date, description}],
  certifications: [{name, issuer, date}],
  trainings: [{title, hours, provider}],
  raw_skills: ["React", "Docker", "Python", ...]
}
```

**Post-traitement (après le LLM) :**
1. **Filtre par sections** : Si tu demandes uniquement les skills (ex: mise à jour), les autres champs sont mis à zéro (pas de re-extraction inutile)
2. **Blocklist de pollution** : Enlève automatiquement les langues parlées ("French", "Arabic", "English") et les soft skills génériques ("teamwork", "leadership", "communication") — ce ne sont pas des compétences techniques
3. **Fusion multi-chunks** : Si le CV fait plusieurs chunks :
   - Champs simples (nom, email) : "premier non-vide gagne"
   - Listes (skills, expériences) : union + déduplication

**Température :** 0.0 | **Retries réseau :** 2 (uniquement pour erreurs httpx, PAS pour erreurs de validation)

---

### Agent 2 : Mapping de compétences (Skill Mapper)

**Fichier code :** `backend/app/cv_pipeline/skill_mapper.py`

**Quand il est appelé :** Immédiatement après l'Agent 1. Les `raw_skills` extraits sont des noms bruts ("ReactJS", "Node.js", "AWS Cloud") qu'il faut mapper sur le référentiel canonique.

**Stratégie en 2 passes :**

**Passe 1 — Trigram PostgreSQL :**
```sql
SELECT id, name, similarity(name, 'ReactJS') as sim
FROM skills
WHERE similarity(name, 'ReactJS') > 0.3
ORDER BY sim DESC LIMIT 1;
-- Résultat : skill_id=42, name="React", similarity=0.85
```
- Rapide (quelques ms)
- Résout ~80% des cas

**Passe 2 — LLM fallback (pour les cas restants) :**
- On envoie au LLM : les noms non résolus + la liste canonique complète
- Le LLM retourne : `{extracted: "AWS Cloud", canonical: "Amazon Web Services"}`
- **Garde-fou** : si le `canonical_name` retourné n'existe PAS en BDD → rejeté (le LLM ne peut pas inventer)

**Sécurités supplémentaires :**
- Si plus de 20 skills non résolus → le LLM n'est pas appelé (protection coût)
- Confiance fixe de 0.75 pour les matchs LLM (vs. scores variables du trigram)
- Si 2 skills bruts matchent le même skill canonique → on garde celui avec le meilleur score

**Température :** 0.0 | **Retries :** 0

---

### Agent 3 : Génération de compétences (Taxonomy Generator)

**Fichier code :** `backend/app/services/talent_manager/ai_generate.py`

**Quand il est appelé :** Le Talent Manager va dans la gestion du catalogue → sélectionne une catégorie → clique "Générer des compétences par IA".

**Entrée envoyée au LLM :**
- Nom de la catégorie (ex: "DevOps")
- Description RH de la catégorie (optionnelle)
- Liste des catégories existantes (pour que le LLM puisse attribuer un `category_id`)
- **Liste d'exclusion** : skills déjà existants (pour ne pas proposer de doublons)

**Sortie :**
```
{skills: [
  {name: "Docker", category_id: 7, justification: "Essentiel pour la conteneurisation"},
  {name: "Kubernetes", category_id: 7, justification: "Orchestration de conteneurs"},
  ...
]}
```

**Post-traitement :**
1. `category_id` n'est pas un ID valide → skill rejeté
2. Le nom existe déjà en BDD → rejeté
3. Doublon dans le même batch → rejeté
4. **Oversampling** : on demande `count + 4` au LLM, puis on coupe à `count` après filtrage

**Température :** 0.3 (légère créativité pour proposer des skills variés) | **Retries :** 0

**Particularité :** C'est le SEUL agent avec température > 0. Tous les autres sont à 0.0.

---

### Agent 4 : Recommandations de compétences

**Fichier code :** `backend/app/services/collaborator/recommendations.py`

**Quand il est appelé :** Le collaborateur va sur son dashboard → onglet "Recommandations IA" → le système analyse son profil et suggère des compétences à acquérir.

**Entrée (profil holistique du collaborateur) :**
- Poste actuel (ex: "Full-Stack Developer")
- Bio
- Compétences déjà possédées (pour ne pas les re-proposer)
- Formations académiques
- Expériences professionnelles
- Certifications
- La liste canonique complète (MOINS les skills déjà possédés)

**Sortie :**
```
{recommendations: [
  {skill_name: "Docker", reason: "Complémentaire à vos compétences en déploiement et essentiel pour le poste de DevOps Engineer"},
  {skill_name: "Kubernetes", reason: "Suite logique après Docker pour l'orchestration de conteneurs"},
  ...
]}
```

**Post-traitement (le plus strict de tous les agents) :**
1. **Gate de suffisance** : Si le profil a < 2 sections remplies → retourne `[]` avec `profile_sufficient=false`. Pas de recommandation à partir de rien.
2. **Trigram validation** : CHAQUE `skill_name` suggéré est vérifié par `trigram_match_skills(threshold=0.5)`. Si ça ne matche rien en BDD → **rejeté silencieusement**.
3. Double exclusion des skills déjà possédés (dans le prompt ET après en Python)
4. Enrichissement avec le `category_name` depuis la BDD
5. Hard cap à 12 recommandations max

**Température :** 0.0 | **Retries :** 0

---

### Agent 5 : Recommandations de formations

**Fichier code :** `backend/app/services/collaborator/training_recommendation.py`

**Quand il est appelé :** Le collaborateur consulte un rôle dans la marketplace → le système identifie son skill gap → propose des formations pour combler les lacunes.

**IMPORTANT : L'IA ne CHOISIT PAS les formations. La BDD le fait.**

**Flux :**
1. Le backend calcule le skill gap (compétences requises par le rôle MOINS compétences du collaborateur)
2. Le backend cherche en BDD les formations dont les `linked_skills` chevauchent le skill gap
3. Tri par nombre de compétences gap couvertes → **top 3**
4. Ces 3 formations sont envoyées au LLM avec le contexte (rôle cible, skills du collaborateur, skills manquantes)
5. Le LLM écrit une **justification personnalisée** pour chaque formation

**Sortie du LLM :**
```
{justifications: [
  {training_id: "uuid-123", justification: "Cette formation couvre Docker et Kubernetes, les deux compétences manquantes pour le rôle DevOps Lead."},
  ...
]}
```

**Post-traitement :**
- Seules les justifications dont le `training_id` correspond à un ID réel (pré-fetché) sont gardées
- **Dégradation gracieuse** : Si le LLM échoue → les formations sont retournées quand même avec `ai_justification=""` (pas de 500)

**Température :** 0.0 | **Retries :** 0

---

### Agent 6 : Staffing IA (Classement + Assignation directe)

**Fichier code :** `backend/app/services/talent_manager/project/staffing.py`

Cet agent a **deux modes** dans le même fichier :

#### Mode A — Classement des candidatures (US-38)

**Quand :** Le TM clique "Classement IA" sur les candidatures reçues pour un rôle.

**Entrée :** Toutes les candidatures PENDING/UNDER_REVIEW avec pour chacune :
- Nom, poste, % match mathématique, skills matchées, skills manquantes

**Sortie :**
```
{rankings: [
  {application_id: 12, match_score: 87, missing_critical_skills: ["Docker"], justification: "Excellent profil avec 4/5 compétences requises..."},
  ...
]}
```

**Post-traitement :**
- `application_id` doit correspondre à une vraie candidature → sinon ignoré
- Score clampé : `max(0, min(100, score))`
- Justification tronquée à 300 caractères
- Tri final par score DESC (le LLM ne décide pas de l'ordre)
- **Fallback** : Si LLM échoue → score mathématique + justification générique

#### Mode B — Recommandation d'assignation directe (US-39)

**Quand :** Le TM veut assigner directement quelqu'un (sans candidature) → le système propose les meilleurs candidats.

**Entrée :** Top 5 candidats (pré-classés par score mathématique, filtrés par capacité horaire et non-assignation)

**Sortie :**
```
{results: [
  {collaborator_id: "uuid-456", justification: "Profil idéal : possède 4/5 compétences requises et 15h/semaine disponibles."},
  ...
]}
```

**Post-traitement :**
- Seules les justifications dont le `collaborator_id` (UUID) correspond à un vrai candidat du top 5 sont gardées
- Capacité vérifiée au niveau SQL AVANT le LLM
- **Dégradation gracieuse** : justifications vides si LLM échoue

**Température :** 0.0 | **Retries :** 2 (plus critique car action TM directe)

---

## Le pattern architectural commun à TOUS les agents

```
[Données d'entrée]
    ↓
[Pré-traitement / Calcul math / Filtrage BDD]  ← Étape déterministe
    ↓
[Appel LLM via PydanticAI]  ← Étape non-déterministe (mais contrôlée)
    ↓
[Validation post-LLM]  ← Garde-fous (trigram, ID-matching, clamping)
    ↓
[Résultat final typé]
```

**Philosophie fondamentale : Le LLM n'a JAMAIS le dernier mot.**

- **Extraction** : résultat validé par trigram contre BDD
- **Mapping** : canonical_name vérifié en BDD
- **Génération** : unicité vérifiée en BDD
- **Recommandations skills** : trigram threshold 0.5
- **Recommandations formations** : LLM ne choisit pas, il justifie un choix BDD
- **Staffing** : LLM justifie un classement mathématique, ne le détermine pas

**C'est la différence entre "faire confiance aveuglément à l'IA" et "utiliser l'IA comme un outil contrôlé dans un pipeline de données fiable".**

---

## Dégradation gracieuse (Graceful Degradation)

Si OpenRouter/DeepSeek est down ou répond mal :
- Agents 1-2 (extraction/mapping) : retournent erreur 503, l'utilisateur peut réessayer
- Agent 3 (génération) : retourne erreur, le TM réessaie
- Agent 4 (reco skills) : retourne liste vide
- Agent 5 (reco formations) : retourne les formations sans justification
- Agent 6 (staffing) : retourne le classement mathématique sans justifications IA

**Aucun agent ne cause un crash 500 de l'application.** Le système fonctionne toujours, juste avec moins d'enrichissement textuel.

---

## Phrase de soutenance

> "Le pipeline IA suit une architecture ETL avec extraction duale PDF, segmentation en chunks de 16K caractères, analyse concurrente par DeepSeek V4 Flash via PydanticAI, et validation par ancrage trigram sur le référentiel canonique PostgreSQL — garantissant zéro hallucination dans les données persistées."

---

## Questions potentielles du jury + réponses

**Q : Pourquoi DeepSeek et pas GPT-4 ou Claude ?**
> Rapport qualité/coût. DeepSeek V4 Flash via OpenRouter offre des performances comparables pour l'extraction structurée à un coût 10x inférieur. La température 0.0 et le prompt strict compensent toute différence de capacité.

**Q : Que se passe-t-il si l'API OpenRouter est down ?**
> Le pipeline retourne une erreur 503 (Service Unavailable). Le traitement est asynchrone et peut être relancé. L'utilisateur est notifié via le système de notifications.

**Q : Comment vous assurez-vous que l'IA ne produit pas de résultats erronés ?**
> Politique de zéro tolérance aux hallucinations : validation par ancrage trigram sur le référentiel canonique. Si une compétence suggérée par l'IA ne matche rien en BDD (ni par trigram, ni par LLM fallback), elle est silencieusement rejetée.

**Q : Pourquoi 16 000 caractères par chunk ?**
> C'est un compromis entre la fenêtre de contexte du modèle (128K tokens pour DeepSeek) et la qualité de l'extraction. Un chunk trop grand dilue l'attention du modèle. 16K offre assez de contexte pour une section complète de CV sans perte de précision.

**Q : Le sémaphore de 5, pourquoi pas plus ?**
> Rate limiting de l'API OpenRouter. 5 requêtes concurrentes maximisent le débit sans déclencher les limites de taux. C'est configurable.
