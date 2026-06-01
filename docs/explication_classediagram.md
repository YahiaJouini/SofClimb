# Explication du Diagramme de Classes — Sprint 1

> **Sprint 1 — Fondations, Authentification et Infrastructure Admin**

---

## 1. Vue d'ensemble

Le diagramme de classes du Sprint 1 modélise les entités nécessaires pour :

- L'**authentification** par OTP (One-Time Password)
- L'**onboarding** du collaborateur (création de profil, extraction CV par IA)
- L'**administration** (gestion des utilisateurs, départements et postes)

Il contient **15 classes**, **3 énumérations** et couvre les fondations sur lesquelles reposent tous les sprints suivants.

---

## 2. Liste des classes

| # | Classe | Stéréotype | Description |
|---|---|---|---|
| 1 | User | — | Utilisateur de base du système |
| 2 | Collaborator | — | Extension de User avec profil professionnel |
| 3 | TalentManager | — | Extension de User (rôle métier) |
| 4 | OTP | — | Code temporaire pour l'authentification |
| 5 | Department | — | Département de l'entreprise |
| 6 | Position | — | Poste / fonction de travail |
| 7 | ContactInformation | — | Coordonnées du collaborateur |
| 8 | Education | — | Formation académique |
| 9 | WorkExperience | — | Expérience professionnelle |
| 10 | Certification | — | Certification obtenue |
| 11 | Training | — | Formation personnelle suivie |
| 12 | Category | — | Catégorie de compétences (hiérarchique) |
| 13 | Skill | — | Compétence du référentiel |
| 14 | CollaboratorSkill | `<<association class>>` | Lien collaborateur↔compétence avec attributs |
| 15 | CollaboratorPosition | `<<association class>>` | Historique des postes occupés |

---

## 3. Énumérations

| Enum | Utilisée par | Attribut | Valeurs |
|---|---|---|---|
| SystemRole | User | `system_role` | COLLABORATOR, TALENT_MANAGER, ADMIN |
| MobilityStatus | Collaborator | `mobility_status` | NO_STATUS, NOT_OPEN, OPEN |
| SkillOrigin | CollaboratorSkill | `origin` | MANUAL, CV_EXTRACTION, AI_RECOMMENDATION, REQUESTED, TRAINING_COMPLETION |

---

## 4. Relations détaillées

### 4.1 Héritage (Généralisation)

```
User <|-- Collaborator
User <|-- TalentManager
```

| Parent | Enfant | Type d'héritage | Signification |
|---|---|---|---|
| User | Collaborator | Joined Table Inheritance | Un Collaborateur **est un** Utilisateur avec des attributs supplémentaires (bio, CV, mobilité, compétences) |
| User | TalentManager | Joined Table Inheritance | Un Talent Manager **est un** Utilisateur. La table est préparée pour de futures extensions |

> **Note :** L'Administrateur n'a pas de table dédiée. Il est simplement un User avec `system_role = ADMIN` car il n'a aucun attribut ni relation supplémentaire.

---

### 4.2 Dépendances vers les Enums

```
User ..> SystemRole
Collaborator ..> MobilityStatus
CollaboratorSkill ..> SkillOrigin
```

La notation `..>` (dépendance UML) signifie que la classe **utilise** l'énumération comme type d'un de ses attributs. Si l'énumération est modifiée, la classe est impactée.

---

### 4.3 Associations — Organisation

| Association | Cardinalité | Lecture naturelle |
|---|---|---|
| User → Department | `* ── 0..1` | Un utilisateur appartient à **zéro ou un** département. Un département peut avoir **plusieurs** utilisateurs. |
| User → Position | `* ── 0..1` | Un utilisateur occupe **zéro ou un** poste. Un poste peut être occupé par **plusieurs** utilisateurs. |

**Justification du `0..1` :** Un utilisateur nouvellement créé par l'administrateur peut ne pas encore avoir de département ou de poste assigné.

---

### 4.4 Associations — Profil Collaborateur

| Association | Cardinalité | Lecture naturelle |
|---|---|---|
| Collaborator → ContactInformation | `1 ── 0..1` | Un collaborateur possède **au plus une** fiche de contact |
| Collaborator → Education | `1 ── *` | Un collaborateur a **zéro ou plusieurs** formations académiques |
| Collaborator → WorkExperience | `1 ── *` | Un collaborateur a **zéro ou plusieurs** expériences professionnelles |
| Collaborator → Certification | `1 ── *` | Un collaborateur a **zéro ou plusieurs** certifications |
| Collaborator → Training | `1 ── *` | Un collaborateur a **zéro ou plusieurs** formations suivies |

**Composition implicite :** La suppression d'un Collaborateur entraîne la suppression en cascade de toutes ses entités de profil (formations, expériences, certifications, contact). Cela est garanti par la contrainte `ondelete="CASCADE"` dans la base de données.

---

### 4.5 Associations — Compétences

#### Collaborator ↔ Skill (via classe d'association)

```
Collaborator "1" ──── "*" CollaboratorSkill "*" ──── "1" Skill
```

**CollaboratorSkill** est une **classe d'association** car la relation entre un Collaborateur et une Compétence porte des données propres :

| Attribut | Rôle |
|---|---|
| `proficiency_level` | Niveau de maîtrise du collaborateur (échelle 1 à 5) |
| `origin` | Comment la compétence a été ajoutée au profil (manuellement, via CV, par IA, etc.) |
| `is_verified` | Indique si le Talent Manager a validé cette compétence |

> Une simple association `*──*` ne suffirait pas car on perdrait ces informations contextuelles.

#### Skill → Category

```
Skill "*" --> "1" Category : classee dans
```

Chaque compétence **appartient obligatoirement** à une seule catégorie. Une catégorie peut contenir plusieurs compétences.

#### Skill → User (créée par)

```
Skill "*" --> "1" User : creee par
```

Chaque compétence a été créée par un utilisateur. Cette association assure la **traçabilité** de la création des compétences dans le référentiel.

#### Category → Category (auto-référence)

```
Category "0..1" --> "*" Category : sous-categories
```

| Côté | Cardinalité | Signification |
|---|---|---|
| Parent | `0..1` | Une catégorie a **zéro ou un** parent. Si pas de parent, c'est une catégorie racine. |
| Enfants | `*` | Une catégorie peut avoir **plusieurs** sous-catégories. |

Cette auto-référence permet de créer une **structure arborescente** :

```
Développement (racine, parent_id = null)
├── Frontend (parent_id = Développement)
├── Backend (parent_id = Développement)
└── DevOps (parent_id = Développement)
```

---

### 4.6 Associations — Historique des Postes

```
Collaborator "1" --> "*" CollaboratorPosition "*" --> "1" Position
```

**CollaboratorPosition** est une **classe d'association** entre Collaborator et Position avec :

| Attribut | Rôle |
|---|---|
| `start_date` | Date de début d'occupation du poste |
| `end_date` | Date de fin (null si poste actuel) |

> **Distinction importante :**
> - `User → Position` (via `job_position_id`) = le poste **actuel** de l'utilisateur
> - `Collaborator → CollaboratorPosition → Position` = l'**historique complet** de tous les postes occupés

---

### 4.7 OTP (classe isolée)

La classe OTP n'a **aucune relation formelle** (pas de clé étrangère) avec les autres classes. Elle est liée conceptuellement à User par le champ `email`, mais :

- Un OTP peut être demandé avant que l'utilisateur existe formellement dans le système
- Un OTP est **éphémère** : créé, utilisé, puis supprimé
- C'est une table technique de sécurité, pas une entité métier

---

## 5. Résumé des types de relations

| Notation UML | Type | Signification | Exemple |
|---|---|---|---|
| `──▷` (triangle vide) | Généralisation | "Est un" | Collaborator est un User |
| `──>` (flèche pleine) | Association navigable | "A un" / "Appartient à" | User appartient à Department |
| `..>` (flèche pointillée) | Dépendance | "Utilise" | User utilise SystemRole |
| `<<association class>>` | Classe d'association | Relation avec attributs propres | CollaboratorSkill entre Collaborator et Skill |
| Auto-association | Réflexive | Hiérarchie interne | Category parent/enfant |

---

## 6. Schéma récapitulatif

```
                    SystemRole
                       ▲
                       ┊ (dépendance)
                       │
Department ◄─── User ───► Position
                 │
         ┌───────┴───────┐
         ▼               ▼
    Collaborator    TalentManager
         │
    ┌────┼─────┬──────────┬───────────┬────────���─────┐
    ▼    ▼     ▼          ▼           ▼              ▼
Contact Educ WorkExp   Certif    Training    CollaboratorSkill
                                                     │
                                                     ▼
                                          Skill ──► Category
                                            │         ▲│
                                            ▼         └┘ (auto-ref)
                                      User (created_by)
```

---

## 7. Conformité UML 2.5

| Règle UML 2.5 | Application dans ce diagramme |
|---|---|---|
| Notation des attributs : `visibilité nom : Type` | ✅ Tous les attributs suivent le format `+nom : Type` |
| Stéréotypes sur classes spéciales | ✅ `<<enumeration>>` et `<<association class>>` |
| Dépendances pour les types utilisés | ✅ Flèches pointillées vers les enums |
| Cardinalités aux deux extrémités | ✅ Toujours indiquées (`"1"`, `"*"`, `"0..1"`) |
| Labels sémantiques sur les associations | ✅ Rôles en français (appartient à, classée dans, etc.) |
| Pas de clés étrangères dans les classes associées | ✅ Seuls les attributs métier sont exposés |
| Généralisation avec triangle vide | ✅ Notation standard `<\|--` |
