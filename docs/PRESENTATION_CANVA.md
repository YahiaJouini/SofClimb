# 🎓 Plan de Présentation Canva — Soutenance PFE SofClimb

> **Durée estimée :** 20-25 minutes  
> **Template Canva recommandé :** "Professional Business Presentation" — couleur dominante **Orange (#FF6600)** + gris foncé (#323232)  
> **Police recommandée :** Poppins (titres) + Inter (corps)

---

## SLIDE 1 — Page de Garde

**Visuel :** Logo Orange + logo SofClimb (si disponible), fond gradient orange → blanc

**Contenu :**
```
SofClimb
Plateforme de Mobilité Interne & Staffing Automatisé par IA

Projet de Fin d'Études — DSI 2024-2026
Sofrecom Tunisie / Groupe Orange

Réalisé par : CHOUKANI Halim & LOUNISSI Montassar
Encadrant entreprise : [Nom]
Encadrant académique : [Nom]

Année universitaire : 2025-2026
```

---

## SLIDE 2 — Plan de la Présentation

**Visuel :** Timeline verticale ou numérotée avec icônes

```
1. Contexte & Problématique
2. Étude de l'existant & Solution proposée
3. Méthodologie & Architecture
4. Réalisation (Sprints 1 à 5)
5. Pipeline IA & Innovations
6. Démo
7. Bilan & Perspectives
```

---

## SLIDE 3 — Organisme d'Accueil

**Visuel :** Logo Orange + carte mondiale (présence dans 26 pays), chiffres clés

```
🟠 Groupe Orange
• 4ᵉ opérateur télécom mondial
• 136 000 collaborateurs dans 26 pays
• CA : 43,5 milliards € (2023)

🟠 Sofrecom Tunisie
• Filiale conseil & expertise télécom
• ~300 consultants à Tunis
• Expertise : transformation digitale, SI, réseaux
```

---

## SLIDE 4 — Problématique

**Visuel :** Icônes de problèmes (fichier Excel, horloge, point d'interrogation), fond rouge clair

```
❌ Processus RH actuels :
• Fichiers Excel & emails pour le staffing
• Évaluations subjectives (biais cognitifs)
• Aucun lien structuré : compétences ↔ projets ↔ formations
• Sous-exploitation des talents internes
• Constitution d'équipes = semaines de négociations informelles

💡 Question : Comment automatiser l'alignement entre
   les compétences disponibles et les besoins projets ?
```

---

## SLIDE 5 — Étude de l'Existant

**Visuel :** Tableau comparatif avec logos (LinkedIn, Workday, 365Talents)

| Critère | LinkedIn Insights | Workday HCM | 365Talents | **SofClimb** |
|---------|:-:|:-:|:-:|:-:|
| Mobilité interne | ❌ | ✅ | ✅ | ✅ |
| IA extraction CV | ❌ | ❌ | ✅ | ✅ |
| Staffing automatisé | ❌ | Partiel | ❌ | ✅ |
| Taxonomie maîtrisée | ❌ | ✅ | ❌ | ✅ |
| Déployable on-premise | ❌ | ❌ | ❌ | ✅ |
| Coût | $$$ | $$$$ | $$$ | Open |

---

## SLIDE 6 — Solution Proposée : SofClimb

**Visuel :** Schéma à 3 colonnes (les 3 rôles) + flèches vers le centre "IA"

```
🎯 SofClimb = Plateforme closed-loop de mobilité interne

┌─────────────┐    ┌──────────────────┐    ┌─────────────────┐
│ Collaborateur│    │  Talent Manager  │    │  System Admin   │
│             │    │                  │    │                 │
│ • Profil    │    │ • Taxonomie      │    │ • Provisioning  │
│ • CV → IA   │◄──►│ • Projets/Rôles  │    │ • Config IA     │
│ • Candidater│    │ • Staffing IA    │    │ • Audit         │
│ • Reco IA   │    │ • Approbations   │    │                 │
└─────────────┘    └──────────────────┘    └─────────────────┘
                          │
                    ┌─────▼─────┐
                    │   IA/LLM  │
                    │ Gap Analysis│
                    └───────────┘
```

---

## SLIDE 7 — Architecture Technique (Vue Globale)

**Visuel :** Diagramme d'architecture en couches, style tech moderne

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND                              │
│   React 19 • TypeScript Strict • TanStack Router/Query  │
│   Vite • Bun runtime                                    │
└──────────────────────────┬──────────────────────────────┘
                           │ REST API (JSON)
┌──────────────────────────▼──────────────────────────────┐
│                    BACKEND                               │
│   FastAPI (async) • Pydantic v2 • SQLAlchemy 2.0        │
│   JWT + OTP Auth • WebSocket (notifications)            │
├─────────────────────┬───────────────────────────────────┤
│   PostgreSQL        │      LLM (DeepSeek V4 Flash)      │
│   (données)         │      via OpenRouter API           │
└─────────────────────┴───────────────────────────────────┘
```

---

## SLIDE 8 — Architecture Backend (Couches)

**Visuel :** 4 blocs empilés avec flèches descendantes

```
┌─────────────────────────────┐
│  🔵 ROUTERS (API Layer)      │  ← Reçoit HTTP, valide, retourne
├─────────────────────────────┤
│  🟢 SERVICES (Business)     │  ← Toute la logique métier
├─────────────────────────────┤
│  🟡 SCHEMAS (Pydantic)      │  ← Contrat d'interface (DTO)
├─────────────────────────────┤
│  🔴 MODELS (SQLAlchemy)     │  ← Structure DB, relations
└─────────────────────────────┘

Principes :
• Strict decoupling : Models ≠ Schemas
• Routers minces → logique dans Services
• Domain-Driven Design (skills/, projects/, users/)
```

---

## SLIDE 9 — Méthodologie Scrum

**Visuel :** Timeline horizontale avec les 5 sprints, couleur gradient orange

```
SCRUM — 5 sprints • 17 semaines • 251 story points

Sprint 1 ──── Sprint 2 ──── Sprint 3 ──── Sprint 4 ──── Sprint 5
 3 sem         3 sem         3 sem         4 sem         4 sem
 38 SP         37 SP         47 SP         76 SP         53 SP

S1: Auth & Admin
S2: Profil & CV IA
S3: Skills & Dashboard
S4: Marketplace & Staffing IA
S5: Formations, Notifs & Reco IA
```

---

## SLIDE 10 — Sprint 1 : Authentification & Administration

**Visuel :** Diagramme de séquence OTP simplifié + captures d'écran

```
🔐 Système OTP (sans mot de passe)

Collaborateur          Backend           Email
    │── POST /auth/otp/request ──►│
    │                             │── Code 6 chiffres ──►│
    │◄── Email reçu ─────────────────────────────────────│
    │── POST /auth/otp/verify ───►│
    │◄── Access Token (15min) ────│
    │◄── Refresh Token (cookie HttpOnly, 30j)

✅ Pourquoi OTP ?
• Plateforme corporate → email déjà vérifié
• Élimine mots de passe faibles / réutilisés
• Onboarding instantané

🛡️ Sécurité : HttpOnly + Secure + SameSite=Strict
```

---

## SLIDE 11 — Sprint 1 : Administration (suite)

**Visuel :** Captures d'écran du dashboard admin

```
👤 System Admin :
• Provisioning utilisateurs (CSV batch / manuel)
• Gestion départements & postes
• Configuration plateforme

📊 Fonctionnalités clés :
• Import CSV avec validation
• Attribution rôle + département + poste
• Onboarding automatique post-création
```

---

## SLIDE 12 — Sprint 2 : Profil Collaborateur & Pipeline CV IA

**Visuel :** Schéma pipeline en 5 étapes avec icônes

```
📄 Pipeline IA d'Extraction de CV (5 étapes)

  PDF ──► Texte ──► Chunks ──► LLM ──► Skills Mapping
   │         │         │         │           │
pdfplumber  Split    asyncio   DeepSeek   Trigram +
+ PyMuPDF  16K chars  .gather   V4 Flash   DB canonique
(fallback) overlap200  (‖)    temp=0       ↓
                              NativeOutput  mapped / unmapped

🎯 Résultat :
• Skills reconnues → ajoutées au profil
• Skills inconnues → queue Talent Manager
• Zero free-text skills (gouvernance stricte)
```

---

## SLIDE 13 — Sprint 2 : Innovations IA du Pipeline

**Visuel :** 3 cards avec icônes tech

```
🧠 Choix techniques clés :

1️⃣ Dual Extractor (pdfplumber + PyMuPDF)
   Score qualité → fallback automatique

2️⃣ Temperature = 0
   Reproductibilité : même CV = même résultat

3️⃣ NativeOutput (Structured Output)
   LLM contraint par schéma Pydantic
   → Zéro parsing JSON fragile

4️⃣ Filtre Pollution (hardcodé)
   Langues + soft skills → blocklist O(1)
   "Le LLM propose, le filtre impose"

5️⃣ Human-in-the-Loop
   IA propose → Collaborateur valide section par section
```

---

## SLIDE 14 — Sprint 3 : Écosystème des Compétences

**Visuel :** Hiérarchie catégorie → skills + captures d'écran

```
📊 Taxonomie hiérarchique :
   Catégorie (ex: "Cloud Computing")
       └── Skill (ex: "AWS", "Docker", "Kubernetes")

👨‍💼 Talent Manager :
• CRUD catégories & skills
• Approuve les skills extraites par IA
• Gouvernance centralisée (zero duplicates)

👤 Collaborateur :
• Sélectionne skills depuis la liste canonique
• Définit niveau de proficiency (1-5)
• Demande ajout de nouvelles skills

✅ Dashboard collaborateur :
• Vue d'ensemble du profil
• Radar chart des compétences
• Statut de mobilité
```

---

## SLIDE 15 — Sprint 4 : Marketplace & Staffing IA

**Visuel :** Schéma en 2 étapes (Math → LLM) + capture marketplace

```
🏪 Marketplace de Projets :
• Talent Manager crée projets + rôles + skills requises
• Collaborateurs explorent & candidatent
• IA classe les candidatures

🤖 Algorithme de Staffing en 2 étapes :

┌────────────────────────────────────────────────────┐
│ STAGE 1 — Mathématique (déterministe, 2ms)        │
│                                                    │
│ Score = |skills_communs| / |skills_requis| × 100  │
│ Tri décroissant → Top 5 candidats                 │
└─────────────────────────┬──────────────────────────┘
                          ▼
┌────────────────────────────────────────────────────┐
│ STAGE 2 — LLM (justification, 3-5s)              │
│                                                    │
│ Envoie Top 5 + contexte → Justification par       │
│ candidat (1-2 phrases)                            │
└────────────────────────────────────────────────────┘

⚡ Graceful Degradation : si LLM tombe → résultats math disponibles
```

---

## SLIDE 16 — Sprint 4 : Contraintes Staffing

**Visuel :** Filtres en entonnoir

```
🔍 Filtres SQL avant scoring :

100 collaborateurs
    │
    ▼ Contrainte A : pas déjà assigné au rôle
   80
    │
    ▼ Contrainte B : capacité hebdo ≥ heures du rôle
   45
    │
    ▼ Only is_verified = True (data quality)
   30
    │
    ▼ Stage 1 : Score math → Top 5
    5
    │
    ▼ Stage 2 : LLM justification
    5 candidats classés avec explication

💡 "Le math fait le tri, le LLM fait le sens"
```

---

## SLIDE 17 — Sprint 5 : Recommandations IA & Formations

**Visuel :** Diagramme flux + notifications WebSocket

```
🎯 Recommandations IA (Skills) :
1. Charge profil complet (poste, skills, formations, XP)
2. Vérifie suffisance (min 2 sections remplies)
3. Exclut skills déjà possédées
4. LLM → 5-12 recommandations + justification
5. Validation trigram matching (anti-hallucination)
6. Retourne skills validées + catégorie + raison

📚 Catalogue de Formations :
• Cycle complet d'inscription
• Lien avec gap analysis

🔔 Notifications Temps Réel :
• WebSocket bidirectionnel
• Alertes : candidature, approbation, nouveau projet
```

---

## SLIDE 18 — Sécurité & Bonnes Pratiques

**Visuel :** Shield icon + checklist verte

```
🛡️ Sécurité :

✅ Auth : JWT + OTP (pas de mots de passe)
✅ Cookie HttpOnly + Secure + SameSite=Strict
✅ CORS strict (pas de origins=*)
✅ Argon2 (memory-hard) pour hashing
✅ Rate limiting identifié pour production
✅ Données CV : header X-OR-No-Fallback

🏗️ Production-ready :
✅ Provider-agnostic : changer le .env suffit
✅ Architecture async (non-bloquante)
✅ Exception handlers + middleware catch-all
✅ selectinload/joinedload → anti N+1
✅ Push-down filtering (SQL, pas Python)
```

---

## SLIDE 19 — Diagramme de Déploiement

**Visuel :** Architecture Docker

```
┌─────────────────────────────────────────┐
│            Docker Compose               │
├──────────────┬──────────────────────────┤
│  PostgreSQL  │   FastAPI (Uvicorn)      │
│  Port 5432   │   Port 8000             │
│              │   + Alembic migrations   │
├──────────────┴──────────────────────────┤
│        Vite Dev Server (React)          │
│        Port 5173                        │
└─────────────────────────────────────────┘
         │
         ▼ API calls
┌─────────────────────────────────────────┐
│   OpenRouter (LLM externe)             │
│   DeepSeek V4 Flash                    │
│   → Migratable vers self-hosted        │
└─────────────────────────────────────────┘
```

---

## SLIDE 20 — Démo (Transition)

**Visuel :** Grande icône "Play" ou screenshot de l'app, fond sombre

```
🎬 Démonstration Live

Scénarios :
1. Connexion OTP
2. Upload CV → Extraction IA
3. Gestion des compétences
4. Création projet & staffing automatisé
5. Recommandations IA
```

---

## SLIDE 21 — Bilan & Chiffres

**Visuel :** Infographie avec chiffres clés en gros

```
📊 Bilan du projet :

• 5 sprints / 17 semaines
• 251 story points livrés
• 53 user stories implémentées
• 3 modules IA (CV, Staffing, Recommandations)
• Architecture full async
• 0 mot de passe stocké

🏆 Proposition de valeur :
"L'alignement automatisé entre les aspirations
 des talents et les besoins de l'organisation"
```

---

## SLIDE 22 — Perspectives & Améliorations

**Visuel :** Roadmap future avec icônes

```
🔮 Perspectives :

Court terme :
• Rate limiting (brute-force protection)
• OCR pour PDFs scannés
• Analytics avancées (dashboard TM)

Moyen terme :
• Modèle LLM self-hosted (Ollama/vLLM)
  → Confidentialité totale des données
• Matching multi-critères (localisation, séniorité)
• Intégration SIRH existant (SAP, Workday)

Long terme :
• Prédiction d'attrition (churn collaborateur)
• Parcours de carrière automatisés
• Extension multi-filiales Orange
```

---

## SLIDE 23 — Conclusion

**Visuel :** Logo SofClimb + citation impactante, fond gradient orange

```
✅ Objectifs atteints :
• Plateforme fonctionnelle de mobilité interne
• IA intégrée à chaque étape du cycle RH
• Architecture modulaire & production-ready
• Approche provider-agnostic (pas de vendor lock-in)

💬 "Le processus de staffing passe de semaines
    de négociations informelles à quelques secondes
    d'analyse algorithmique."
```

---

## SLIDE 24 — Merci & Questions

**Visuel :** Fond épuré, coordonnées, QR code (optionnel)

```
Merci pour votre attention

🙋 Questions ?

CHOUKANI Halim & LOUNISSI Montassar
Sofrecom Tunisie — Groupe Orange
2025-2026
```

---

## 📝 CONSEILS CANVA

### Design :
- **Palette :** Orange (#FF6600), Gris foncé (#323232), Blanc, Bleu accent (#4A90D9)
- **Max 6 lignes de texte par slide** — le reste à l'oral
- **Icônes :** Utiliser les icônes Canva (shield, brain, chart, code)
- **Screenshots :** Insérer des captures d'écran réelles de l'app pour les slides Sprint

### Timing suggéré :
| Section | Durée |
|---------|-------|
| Slides 1-2 (Intro) | 1 min |
| Slides 3-5 (Contexte) | 3 min |
| Slides 6-8 (Solution & Archi) | 3 min |
| Slide 9 (Scrum) | 1 min |
| Slides 10-17 (Sprints) | 8 min |
| Slides 18-19 (Sécu & Deploy) | 2 min |
| Slide 20 (Démo) | 5 min |
| Slides 21-24 (Bilan) | 2 min |

### Phrases clés à dire à l'oral :
1. "Graceful degradation — si le LLM tombe, le math prend le relais"
2. "Temperature 0 = reproductibilité totale"
3. "Cookie HttpOnly = invisible au JavaScript — anti-XSS"
4. "Le LLM est un enrichissement, pas une dépendance critique"
5. "Provider-agnostic — changer le .env suffit, zéro code modifié"
6. "Data quality over data quantity — skills non-vérifiées exclues"
7. "Push-down filtering : filtrage SQL, pas Python"
8. "Le math fait le tri, le LLM fait le sens"
9. "L'IA propose, l'humain dispose (human-in-the-loop)"
10. "Zero free-text skills — gouvernance centralisée de la taxonomie"
