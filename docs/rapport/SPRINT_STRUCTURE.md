# 🎓 SofClimb — Documentation du Projet Scrum

> **Plateforme Interne de Mobilité des Talents & Staffing Automatisé** — Sofrecom Tunisie / Orange Group

---

## 1. 📋 Présentation du Projet

| Champ | Détail |
|-------|--------|
| **Nom du projet** | SofClimb |
| **Type** | Projet de Fin d'Études (PFE) |
| **Entreprise d'accueil** | Sofrecom Tunisie / Orange Group |
| **Mission** | Automatiser la mobilité interne des talents en alignant les profils de compétences des collaborateurs avec les besoins des projets de l'entreprise, grâce à une analyse des écarts assistée par IA |
| **Méthodologie** | Scrum (Cadre Agile) |
| **Durée totale** | 4 mois (17 semaines) |
| **Stack Technique** | Python (FastAPI · SQLAlchemy 2.0 · Pydantic v2 · PostgreSQL) · TypeScript (React 19 · TanStack Router · TanStack Query · Vite · Bun) · Docker |

---

## 2. 👥 Équipe Scrum

| Rôle | Personne | Responsabilité |
|------|----------|----------------|
| Product Owner | Encadrant entreprise (Sofrecom) | Définit et priorise le Backlog Produit ; valide les livrables selon la valeur métier |
| Scrum Master | Encadrant académique | Veille à l'application des pratiques Scrum ; lève les obstacles |
| Équipe de développement | Étudiant (Vous) | Implémentation full-stack : backend Python/FastAPI + frontend React/TypeScript |

---

## 3. 📅 Cérémonies Scrum

| Cérémonie | Fréquence | Durée | Objectif |
|-----------|-----------|-------|----------|
| Sprint Planning | Début de chaque sprint | 2 heures | Sélectionner les éléments du backlog, définir l'objectif du sprint, estimer l'effort |
| Daily Standup | Quotidien | 15 min | Synchronisation sur l'avancement, les blocages, le plan du jour |
| Sprint Review | Fin de chaque sprint | 1 heure | Démonstration du logiciel fonctionnel au Product Owner |
| Sprint Rétrospective | Fin de chaque sprint | 45 min | Réflexion sur les améliorations du processus |
| Backlog Refinement | Milieu de sprint | 1 heure | Affinage et ré-estimation des éléments à venir |

---

## 4. 📐 Définition de Terminé (DoD)

Une User Story est considérée comme **Terminée** lorsque TOUTES les conditions suivantes sont remplies :

- ✅ L'endpoint backend est implémenté et validé avec les schémas Pydantic v2
- ✅ Les interactions base de données utilisent SQLAlchemy 2.0+ sans requêtes N+1
- ✅ Le composant frontend est implémenté en TypeScript strict (sans `any`)
- ✅ Le hook TanStack Query est configuré avec les bonnes clés de cache et le stale-time approprié
- ✅ L'interface respecte le système de design Orange Group (sans couleurs ni espacements codés en dur)
- ✅ La fonctionnalité est testée manuellement (scénario nominal + cas limites)
- ✅ Le code est revu et fusionné dans la branche main
- ✅ Aucune régression sur les fonctionnalités précédemment livrées

---

## 5. 🗓️ Vue d'Ensemble des Sprints

| Sprint | Objectif | Durée | Points |
|--------|----------|-------|--------|
| Sprint 1 | Fondations, Authentification & Infrastructure Admin | 3 semaines | 33 pts |
| Sprint 2 | Construction du Profil Collaborateur | 3 semaines | 38 pts |
| Sprint 3 | Écosystème des Compétences, Gestion des Catégories & Tableau de Bord Collaborateur | 3 semaines | 47 pts |
| Sprint 4 | Marketplace de Projets, Entonnoir de Staffing & Tableau de Bord TM | 4 semaines | 73 pts |
| Sprint 5 | Catalogue de Formations, Notifications, IA & Vivier de Talents | 4 semaines | 54 pts |
| **Total** | | **17 semaines ≈ 4 mois** | **245 pts** |

> 📏 L'estimation utilise les **Points de Story Fibonacci** : 1 · 2 · 3 · 5 · 8 · 13

---

## 6. 🏃 Détail des Sprints

---

### ✅ Sprint 1 — Fondations, Authentification & Infrastructure Admin

> **Objectif :** « Un nouvel utilisateur peut se connecter via OTP, compléter l'onboarding, et un administrateur peut gérer les utilisateurs, les départements et les postes. »
>
> **Durée :** 3 semaines | **Total :** 33 points de story

#### 📋 Backlog du Sprint 1

| ID | User Story | Rôle | Points |
|----|-----------|------|--------|
| US-01 | En tant qu'utilisateur, je veux recevoir un OTP par e-mail pour me connecter de manière sécurisée | Tous | 3 |
| US-02 | En tant qu'utilisateur, je veux vérifier mon OTP et recevoir un token JWT pour accéder à la plateforme | Tous | 3 |
| US-03 | En tant qu'utilisateur, je veux que ma session soit rafraîchie automatiquement pour ne pas être déconnecté inopinément | Tous | 2 |
| US-04 | En tant qu'utilisateur, je veux me déconnecter et invalider ma session | Tous | 1 |
| US-05 | En tant que nouveau collaborateur, je veux compléter un assistant d'onboarding (configuration manuelle) pour que mon profil soit correctement initialisé | Collaborateur | 8 |
| US-06 | En tant que nouveau collaborateur, je veux télécharger mon CV pendant l'onboarding pour que mon profil soit auto-complété par l'IA | Collaborateur | 8 |
| US-07 | En tant qu'administrateur, je veux créer, modifier, supprimer et importer des utilisateurs en masse via un fichier CSV | Admin | 5 |
| US-08 | En tant qu'administrateur, je veux gérer les départements et les postes de travail | Admin | 3 |

#### 🔧 Endpoints Backend

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `POST` | `/api/v1/auth/otp/request` | Demander un OTP par e-mail |
| `POST` | `/api/v1/auth/otp/verify` | Vérifier l'OTP, recevoir le JWT |
| `POST` | `/api/v1/auth/token` | Rafraîchir le token d'accès |
| `POST` | `/api/v1/auth/logout` | Déconnexion, invalidation de la session |
| `POST` | `/api/v1/upload/` | Télécharger un fichier (images, CV) |
| `GET` | `/api/v1/users/me` | Récupérer les infos de l'utilisateur courant |
| `PATCH` | `/api/v1/users/me` | Mettre à jour les infos utilisateur |
| `DELETE` | `/api/v1/users/me` | Supprimer le compte |
| `PATCH` | `/api/v1/users/me/onboard` | Compléter l'étape d'onboarding |
| `POST` | `/api/v1/collaborator/cv/parse` | Analyse IA du CV téléchargé |
| `GET` | `/api/v1/admin/users` | Lister les utilisateurs (recherche, filtres) |
| `POST` | `/api/v1/admin/users` | Créer un utilisateur |
| `POST` | `/api/v1/admin/users/batch` | Création en masse d'utilisateurs |
| `PATCH` | `/api/v1/admin/users/{user_id}` | Modifier un utilisateur |
| `DELETE` | `/api/v1/admin/users/{user_id}` | Supprimer un utilisateur |
| `GET` | `/api/v1/admin/departments` | Lister les départements |
| `POST` | `/api/v1/admin/departments` | Créer un département |
| `PATCH` | `/api/v1/admin/departments/{department_id}` | Modifier un département |
| `DELETE` | `/api/v1/admin/departments/{department_id}` | Supprimer un département |
| `GET` | `/api/v1/admin/positions` | Lister les postes |
| `POST` | `/api/v1/admin/positions` | Créer un poste |
| `PATCH` | `/api/v1/admin/positions/{position_id}` | Modifier un poste |
| `DELETE` | `/api/v1/admin/positions/{position_id}` | Supprimer un poste |

#### 🖥️ Composants Frontend

<details>
<summary><strong>Authentification</strong></summary>

- `web/src/components/auth/AuthImagePattern.tsx`
- `web/src/components/auth/Header.tsx`
- `web/src/components/auth/Verification.tsx`

</details>

<details>
<summary><strong>Onboarding</strong></summary>

- `web/src/components/onboarding/SetupChoiceStep.tsx`
- `web/src/components/onboarding/BasicInfoStep.tsx`
- `web/src/components/onboarding/CvUploadStep.tsx`
- `web/src/components/onboarding/SkillMappingStep.tsx`
- `web/src/components/onboarding/ProfileReviewStep.tsx`
- `web/src/components/onboarding/FinalizationStep.tsx`
- `web/src/components/onboarding/OnboardingFooter.tsx`
- `web/src/components/onboarding/OnboardingSidebar.tsx`

</details>

<details>
<summary><strong>Administration</strong></summary>

- `web/src/components/admin/users/UsersContent.tsx`
- `web/src/components/admin/users/UserDialog.tsx`
- `web/src/components/admin/users/CsvImportDialog.tsx`
- `web/src/components/admin/users/columns.tsx`
- `web/src/components/admin/departments/DepartmentDialog.tsx`
- `web/src/components/admin/departments/columns.tsx`
- `web/src/components/admin/positions/PositionDialog.tsx`
- `web/src/components/admin/positions/columns.tsx`

</details>

<details>
<summary><strong>Tableau de Bord Admin</strong></summary>

- `web/src/components/admin/overview/AdminOverview.tsx`
- `web/src/components/admin/overview/AdminOverviewSkeleton.tsx`
- `web/src/components/admin/overview/UsersByRoleChart.tsx`
- `web/src/components/admin/overview/UsersByDepartmentChart.tsx`
- `web/src/components/admin/overview/OnboardingProgress.tsx`
- `web/src/components/admin/overview/RegistrationTrend.tsx`

</details>

<details>
<summary><strong>Shell Global (Partagé)</strong></summary>

- `web/src/components/global/Sidebar.tsx`
- `web/src/components/global/UserMenu.tsx`
- `web/src/components/global/ThemeToggle.tsx`
- `web/src/components/global/Logo.tsx`
- `web/src/components/global/NotificationsDropdown.tsx`
- `web/src/components/global/PageHeader.tsx`
- `web/src/components/global/UserAvatar.tsx`
- `web/src/components/global/AnimatedDropdown.tsx`
- `web/src/components/global/CvDropZone.tsx`
- `web/src/components/global/CvBasicInfoFormBody.tsx`
- `web/src/components/global/CvSkillMappingBody.tsx`
- `web/src/components/global/CvProfileReviewBody.tsx`
- `web/src/components/global/InputField.tsx`
- `web/src/components/global/SubmitButton.tsx`
- `web/src/components/global/BaseDialog.tsx`
- `web/src/components/global/ConfirmDialog.tsx`
- `web/src/components/global/Pagination.tsx`
- `web/src/components/global/DatePickerField.tsx`
- `web/src/components/global/SearchInput.tsx`
- `web/src/components/global/DataTableLoader.tsx`
- `web/src/components/global/DialogFormActions.tsx`
- `web/src/components/global/FormSectionDivider.tsx`
- `web/src/components/global/TableCell.tsx`
- `web/src/components/global/UnderConstruction.tsx`
- `web/src/components/svg/Loader.tsx`
- `web/src/components/theme-provider.tsx`

</details>

#### 🔁 Rétrospective Sprint 1

| ✅ Ce qui s'est bien passé | ⚠️ Ce qui a été difficile | 🔄 À améliorer | 📌 Éléments reportés |
|---------------------------|--------------------------|----------------|---------------------|
| | | | |

---

### ✅ Sprint 2 — Construction du Profil Collaborateur

> **Objectif :** « Un collaborateur peut construire un profil professionnel complet avec sa biographie, son statut de mobilité, ses informations de contact, toutes ses sections de carrière, et une gestion de CV assistée par IA. »
>
> **Durée :** 3 semaines | **Total :** 38 points de story

#### 📋 Backlog du Sprint 2

| ID | User Story | Rôle | Points |
|----|-----------|------|--------|
| US-09 | En tant que collaborateur, je veux modifier ma biographie et mon statut de mobilité | Collaborateur | 3 |
| US-10 | En tant que collaborateur, je veux gérer mes informations de contact (LinkedIn, GitHub, téléphone, adresse) | Collaborateur | 2 |
| US-11 | En tant que collaborateur, je veux ajouter, modifier et supprimer mes entrées de formation académique | Collaborateur | 3 |
| US-12 | En tant que collaborateur, je veux ajouter, modifier et supprimer mes expériences professionnelles | Collaborateur | 3 |
| US-13 | En tant que collaborateur, je veux ajouter, modifier et supprimer mes certifications | Collaborateur | 3 |
| US-14 | En tant que collaborateur, je veux ajouter, modifier et supprimer mon historique de formations personnelles | Collaborateur | 3 |
| US-15 | En tant que collaborateur, je veux télécharger et supprimer mon document CV | Collaborateur | 3 |
| US-16 | En tant que collaborateur, je veux mettre à jour mon profil via un nouveau CV avec sélection de sections et révision assistée par IA | Collaborateur | 13 |
| US-17 | En tant que Talent Manager ou collaborateur, je veux consulter la page de profil public de n'importe quel collaborateur | TM / Collab | 5 |

> ⚠️ **Note :** Le champ `weekly_capacity_hours` est géré par le système — il n'est pas modifiable par le collaborateur. Le formulaire `EditAboutDialog` n'expose que `bio` et `mobility_status`.

#### 🔧 Endpoints Backend

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/collaborator/profile/me` | Récupérer le profil collaborateur |
| `PATCH` | `/api/v1/collaborator/profile/me` | Mettre à jour la biographie et le statut de mobilité |
| `PATCH` | `/api/v1/collaborator/profile/contact` | Mettre à jour les informations de contact |
| `POST` | `/api/v1/collaborator/profile/cv` | Télécharger le document CV |
| `DELETE` | `/api/v1/collaborator/profile/cv` | Supprimer le document CV |
| `POST` | `/api/v1/collaborator/cv/parse` | Analyse IA du CV (extraction par section) |
| `GET` | `/api/v1/collaborator/education` | Récupérer les formations académiques |
| `POST` | `/api/v1/collaborator/education` | Ajouter une formation académique |
| `PATCH` | `/api/v1/collaborator/education/{edu_id}` | Modifier une formation académique |
| `DELETE` | `/api/v1/collaborator/education/{edu_id}` | Supprimer une formation académique |
| `GET` | `/api/v1/collaborator/work-experience` | Récupérer les expériences professionnelles |
| `POST` | `/api/v1/collaborator/work-experience` | Ajouter une expérience professionnelle |
| `PATCH` | `/api/v1/collaborator/work-experience/{exp_id}` | Modifier une expérience professionnelle |
| `DELETE` | `/api/v1/collaborator/work-experience/{exp_id}` | Supprimer une expérience professionnelle |
| `GET` | `/api/v1/collaborator/certification` | Récupérer les certifications |
| `POST` | `/api/v1/collaborator/certification` | Ajouter une certification |
| `PATCH` | `/api/v1/collaborator/certification/{cert_id}` | Modifier une certification |
| `DELETE` | `/api/v1/collaborator/certification/{cert_id}` | Supprimer une certification |
| `GET` | `/api/v1/collaborator/training` | Récupérer l'historique de formations personnelles |
| `POST` | `/api/v1/collaborator/training` | Ajouter une formation personnelle |
| `PATCH` | `/api/v1/collaborator/training/{trn_id}` | Modifier une formation personnelle |
| `DELETE` | `/api/v1/collaborator/training/{trn_id}` | Supprimer une formation personnelle |
| `GET` | `/api/v1/profiles/{collaborator_id}` | Récupérer le profil public complet |
| `GET` | `/api/v1/profiles/{collaborator_id}/tiny` | Récupérer le profil allégé (pour aperçus) |

#### 🖥️ Composants Frontend

<details>
<summary><strong>Page de Profil</strong></summary>

- `web/src/components/collaborator/profile/ProfileCard.tsx`
- `web/src/components/collaborator/profile/AboutCard.tsx`
- `web/src/components/collaborator/profile/ContactCard.tsx`
- `web/src/components/collaborator/profile/CvCard.tsx`
- `web/src/components/collaborator/profile/LeftSection.tsx`
- `web/src/components/collaborator/profile/StatBadge.tsx`
- `web/src/components/collaborator/profile/ProfileSectionCard.tsx`
- `web/src/components/collaborator/profile/ProfileItemCard.tsx`
- `web/src/components/collaborator/profile/SectionHeader.tsx`

</details>

<details>
<summary><strong>Boîtes de Dialogue d'Édition</strong></summary>

- `web/src/components/collaborator/profile/EditAboutDialog.tsx` *(bio + statut de mobilité uniquement)*
- `web/src/components/collaborator/profile/EditContactDialog.tsx`
- `web/src/components/collaborator/profile/EditProfileDialog.tsx`

</details>

<details>
<summary><strong>Sections du Profil</strong></summary>

- `web/src/components/collaborator/profile/education/Education.tsx`
- `web/src/components/collaborator/profile/education/EducationItem.tsx`
- `web/src/components/collaborator/profile/education/EducationDialog.tsx`
- `web/src/components/collaborator/profile/experience/Experience.tsx`
- `web/src/components/collaborator/profile/experience/ExperienceItem.tsx`
- `web/src/components/collaborator/profile/experience/ExperienceDialog.tsx`
- `web/src/components/collaborator/profile/certification/Certification.tsx`
- `web/src/components/collaborator/profile/certification/CertificationItem.tsx`
- `web/src/components/collaborator/profile/certification/CertificationDialog.tsx`
- `web/src/components/collaborator/profile/training/Training.tsx`
- `web/src/components/collaborator/profile/training/TrainingItem.tsx`
- `web/src/components/collaborator/profile/training/TrainingDialog.tsx`

</details>

<details>
<summary><strong>Assistant de Mise à Jour du CV</strong></summary>

- `web/src/components/collaborator/profile/CvUpdateModal.tsx`
- `web/src/components/collaborator/profile/cv-update/UpdateUploadStep.tsx`
- `web/src/components/collaborator/profile/cv-update/UpdateSectionSelectStep.tsx`
- `web/src/components/collaborator/profile/cv-update/UpdateBasicInfoStep.tsx`
- `web/src/components/collaborator/profile/cv-update/UpdateSkillMappingStep.tsx`
- `web/src/components/collaborator/profile/cv-update/UpdateReviewStep.tsx`
- `web/src/components/collaborator/profile/cv-update/UpdateFinalizeStep.tsx`

</details>

<details>
<summary><strong>Profil Public (Global)</strong></summary>

- `web/src/components/global/CollaboratorProfilePage.tsx`
- `web/src/components/global/CollaboratorPreviewDialog.tsx`
- `web/src/components/global/MediaAttachmentManager.tsx`
- `web/src/components/global/MediaAttachmentList.tsx`
- `web/src/components/global/MediaAttachmentTile.tsx`
- `web/src/components/global/MediaViewer.tsx`
- `web/src/components/global/SkillPillList.tsx`
- `web/src/components/skeleton/ProfileSkeleton.tsx`

</details>

#### 🔁 Rétrospective Sprint 2

| ✅ Ce qui s'est bien passé | ⚠️ Ce qui a été difficile | 🔄 À améliorer | 📌 Éléments reportés |
|---------------------------|--------------------------|----------------|---------------------|
| | | | |

---

### ✅ Sprint 3 — Écosystème des Compétences, Gestion des Catégories & Tableau de Bord Collaborateur

> **Objectif :** « Le Talent Manager gouverne l'ensemble de la taxonomie des compétences ; les collaborateurs gèrent leur portefeuille de compétences ; un tableau de bord collaborateur offre une visibilité immédiate sur les écarts de compétences et la santé du profil. »
>
> **Durée :** 3 semaines | **Total :** 47 points de story

#### 📋 Backlog du Sprint 3

| ID | User Story | Rôle | Points |
|----|-----------|------|--------|
| US-18 | En tant que Talent Manager, je veux créer et gérer les catégories de compétences selon une structure hiérarchique en arbre | Talent Manager | 5 |
| US-19 | En tant que Talent Manager, je veux créer, modifier et supprimer des compétences dans les catégories | Talent Manager | 5 |
| US-20 | En tant que Talent Manager, je veux générer par IA un lot de compétences pour une catégorie donnée | Talent Manager | 8 |
| US-21 | En tant que collaborateur, je veux parcourir le catalogue de compétences filtré par catégorie | Collaborateur | 3 |
| US-22 | En tant que collaborateur, je veux ajouter des compétences à mon profil et définir mes niveaux de maîtrise | Collaborateur | 5 |
| US-23 | En tant que collaborateur, je veux retirer des compétences de mon profil | Collaborateur | 2 |
| US-24 | En tant que collaborateur, je veux soumettre une demande d'ajout d'une nouvelle compétence à la plateforme | Collaborateur | 3 |
| US-25 | En tant que Talent Manager, je veux approuver ou rejeter les demandes de compétences des collaborateurs | Talent Manager | 3 |
| US-26 | En tant que Talent Manager, je veux activer ou désactiver le statut de vérification d'une compétence pour un collaborateur | Talent Manager | 5 |
| US-27 | En tant que collaborateur, je veux un tableau de bord d'aperçu affichant mon radar d'écarts de compétences, la complétion de mon profil, le résumé des compétences, mon affectation actuelle, le statut de mes candidatures et les recommandations de formation | Collaborateur | 8 |

#### 🔧 Endpoints Backend

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/category` | Récupérer toutes les catégories (avec comptage optionnel de compétences) |
| `GET` | `/api/v1/skills` | Lister les compétences (paginé, recherche, filtre catégorie) |
| `GET` | `/api/v1/skills/cascading-search` | Recherche en cascade par catégorie parente |
| `GET` | `/api/v1/skills/collaborator/browse` | Parcourir les compétences (vue collaborateur) |
| `GET` | `/api/v1/collaborator/skills` | Récupérer mes compétences (paginé, filtre catégorie/recherche) |
| `POST` | `/api/v1/collaborator/skills` | Ajouter des compétences au profil |
| `DELETE` | `/api/v1/collaborator/skills` | Retirer des compétences du profil |
| `PATCH` | `/api/v1/collaborator/skills/{skill_id}` | Mettre à jour le niveau de maîtrise d'une compétence |
| `GET` | `/api/v1/collaborator/skill-requests` | Lister mes demandes de compétences |
| `POST` | `/api/v1/collaborator/skill-requests` | Soumettre une demande de nouvelle compétence |
| `DELETE` | `/api/v1/collaborator/skill-requests/{request_id}` | Annuler une demande de compétence |
| `GET` | `/api/v1/collaborator/overview` | Récupérer les données du tableau de bord collaborateur |
| `GET` | `/api/v1/talent-manager/categories/tree` | Récupérer l'arbre des catégories (paginé, recherche) |
| `GET` | `/api/v1/talent-manager/categories` | Lister les catégories (vue TM) |
| `POST` | `/api/v1/talent-manager/categories` | Créer une catégorie |
| `PATCH` | `/api/v1/talent-manager/categories/{category_id}` | Modifier une catégorie |
| `DELETE` | `/api/v1/talent-manager/categories/{category_id}` | Supprimer une catégorie |
| `GET` | `/api/v1/talent-manager/skills` | Lister les compétences (vue TM) |
| `POST` | `/api/v1/talent-manager/skills` | Créer une compétence |
| `PATCH` | `/api/v1/talent-manager/skills/{skill_id}` | Modifier une compétence |
| `DELETE` | `/api/v1/talent-manager/skills/{skill_id}` | Supprimer une compétence |
| `POST` | `/api/v1/talent-manager/skills/bulk-delete` | Suppression en masse de compétences |
| `POST` | `/api/v1/talent-manager/skills/bulk` | Création en masse de compétences |
| `POST` | `/api/v1/talent-manager/skills/ai-generate` | Génération IA de compétences pour une catégorie |
| `POST` | `/api/v1/talent-manager/skill-requests/{request_id}/approve` | Approuver une demande de compétence |
| `POST` | `/api/v1/talent-manager/skill-requests/{request_id}/reject` | Rejeter une demande de compétence |
| `PATCH` | `/api/v1/talent-manager/collaborators/{collaborator_id}/skills/{skill_id}/verify` | Basculer l'état de vérification d'une compétence |

#### 🖥️ Composants Frontend

<details>
<summary><strong>TM — Catégories</strong></summary>

- `web/src/components/talent-manager/categories/CategoriesContent.tsx`
- `web/src/components/talent-manager/categories/CategoryCard.tsx`
- `web/src/components/talent-manager/categories/CategoryDialog.tsx`
- `web/src/components/talent-manager/categories/CategoryCardSkeleton.tsx`

</details>

<details>
<summary><strong>TM — Compétences</strong></summary>

- `web/src/components/talent-manager/skills/SkillsContent.tsx`
- `web/src/components/talent-manager/skills/SkillDialog.tsx`
- `web/src/components/talent-manager/skills/AIGenerateModal.tsx`
- `web/src/components/talent-manager/skills/StagingTable.tsx`
- `web/src/components/talent-manager/skills/columns.tsx`

</details>

<details>
<summary><strong>TM — Demandes de Compétences</strong></summary>

- `web/src/components/talent-manager/skill-requests/SkillRequestsContent.tsx`
- `web/src/components/talent-manager/skill-requests/ApproveSkillDialog.tsx`
- `web/src/components/talent-manager/skill-requests/columns.tsx`

</details>

<details>
<summary><strong>TM — Utilisateurs (Vérification de Compétences)</strong></summary>

- `web/src/components/talent-manager/users/UsersContent.tsx`
- `web/src/components/talent-manager/users/VerifySkillsDialog.tsx`
- `web/src/components/talent-manager/users/columns.tsx`

</details>

<details>
<summary><strong>Collaborateur — Compétences</strong></summary>

- `web/src/components/collaborator/skills/MySkillsTab.tsx`
- `web/src/components/collaborator/skills/BrowseGrid.tsx`
- `web/src/components/collaborator/skills/RecommendationsTab.tsx`
- `web/src/components/collaborator/skills/RequestedSkillsTab.tsx`
- `web/src/components/collaborator/skills/SkillPill.tsx`
- `web/src/components/collaborator/skills/SkillPillBase.tsx`
- `web/src/components/collaborator/skills/ProficiencyDrawer.tsx`
- `web/src/components/collaborator/skills/SelectionChipBar.tsx`
- `web/src/components/collaborator/skills/my-skills-columns.tsx`
- `web/src/components/collaborator/skills/recommendations-columns.tsx`
- `web/src/components/collaborator/skills/requested-skills-columns.tsx`

</details>

<details>
<summary><strong>Collaborateur — Tableau de Bord d'Aperçu</strong></summary>

- `web/src/components/collaborator/overview/CollaboratorOverview.tsx`
- `web/src/components/collaborator/overview/CollaboratorOverviewSkeleton.tsx`
- `web/src/components/collaborator/overview/ProfileCompletionCard.tsx`
- `web/src/components/collaborator/overview/SkillsSummaryCard.tsx`
- `web/src/components/collaborator/overview/SkillGapRadar.tsx`
- `web/src/components/collaborator/overview/ApplicationsStatusCard.tsx`
- `web/src/components/collaborator/overview/CurrentAssignmentCard.tsx`
- `web/src/components/collaborator/overview/TrainingRecommendationsCard.tsx`

</details>

<details>
<summary><strong>Global (Partagé)</strong></summary>

- `web/src/components/global/CategorySidebar.tsx`
- `web/src/components/global/CategoryBreadcrumb.tsx`
- `web/src/components/global/CategorizedResourceLayout.tsx`
- `web/src/components/global/AsyncSearchMultiSelect.tsx`
- `web/src/components/global/AsyncSearchSelect.tsx`
- `web/src/components/skeleton/CategorySidebarSkeleton.tsx`
- `web/src/components/skeleton/MySkillsSkeleton.tsx`
- `web/src/components/skeleton/SkillGridSkeleton.tsx`

</details>

#### 🔁 Rétrospective Sprint 3

| ✅ Ce qui s'est bien passé | ⚠️ Ce qui a été difficile | 🔄 À améliorer | 📌 Éléments reportés |
|---------------------------|--------------------------|----------------|---------------------|
| | | | |

---

### ✅ Sprint 4 — Marketplace de Projets, Entonnoir de Staffing & Tableau de Bord TM

> **Objectif :** « Le Talent Manager publie des besoins de projet et utilise l'IA pour classer les candidatures ; les collaborateurs découvrent et postulent aux rôles ; le tableau de bord TM offre une visibilité opérationnelle complète sur le staffing. »
>
> **Durée :** 4 semaines | **Total :** 73 points de story

#### 📋 Backlog du Sprint 4

| ID | User Story | Rôle | Points |
|----|-----------|------|--------|
| US-28 | En tant que Talent Manager, je veux créer, modifier et archiver des projets | Talent Manager | 5 |
| US-29 | En tant que Talent Manager, je veux définir des rôles au sein d'un projet avec les compétences requises, l'effectif et les dates | Talent Manager | 8 |
| US-30 | En tant que Talent Manager, je veux publier ou dépublier des rôles de projet sur la marketplace | Talent Manager | 3 |
| US-31 | En tant que collaborateur, je veux parcourir les rôles de projets ouverts dans une marketplace | Collaborateur | 5 |
| US-32 | En tant que collaborateur, je veux consulter le détail complet d'un projet et de ses rôles | Collaborateur | 3 |
| US-33 | En tant que collaborateur, je veux postuler à un rôle de projet | Collaborateur | 3 |
| US-34 | En tant que collaborateur, je veux retirer ma candidature | Collaborateur | 2 |
| US-35 | En tant que collaborateur, je veux voir toutes mes candidatures et leurs statuts | Collaborateur | 3 |
| US-36 | En tant que collaborateur, je veux voir mes affectations de projets actives et passées | Collaborateur | 3 |
| US-37 | En tant que Talent Manager, je veux examiner les candidatures et les approuver ou rejeter avec un motif | Talent Manager | 8 |
| US-38 | En tant que Talent Manager, je veux utiliser l'IA pour classer et scorer automatiquement les candidatures en attente pour un rôle | Talent Manager | 8 |
| US-39 | En tant que Talent Manager, je veux affecter directement un collaborateur à un rôle | Talent Manager | 5 |
| US-40 | En tant que Talent Manager, je veux désaffecter un collaborateur d'un rôle | Talent Manager | 2 |
| US-41 | En tant que Talent Manager, je veux visualiser l'entonnoir de staffing de tous les projets et rôles | Talent Manager | 5 |
| US-42 | En tant que Talent Manager, je veux un tableau de bord avec des graphiques sur la capacité, les rôles ouverts, le vivier de talents, la distribution des projets, l'écart de demande de compétences, l'entonnoir de candidatures et les actions en attente | Talent Manager | 13 |

#### 🔧 Endpoints Backend

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/collaborator/projects` | Parcourir les projets publiés |
| `GET` | `/api/v1/collaborator/projects/{project_id}` | Détail d'un projet |
| `POST` | `/api/v1/collaborator/projects/roles/{role_id}/apply` | Postuler à un rôle |
| `DELETE` | `/api/v1/collaborator/projects/applications/{application_id}` | Retirer une candidature |
| `GET` | `/api/v1/collaborator/projects/applications` | Lister mes candidatures |
| `GET` | `/api/v1/collaborator/my-projects` | Récupérer mes affectations de projets |
| `POST` | `/api/v1/talent-manager/projects/` | Créer un projet |
| `GET` | `/api/v1/talent-manager/projects/` | Lister tous les projets |
| `GET` | `/api/v1/talent-manager/projects/{project_id}` | Détail d'un projet (vue TM) |
| `PATCH` | `/api/v1/talent-manager/projects/{project_id}` | Modifier un projet |
| `DELETE` | `/api/v1/talent-manager/projects/{project_id}` | Archiver un projet |
| `GET` | `/api/v1/talent-manager/projects/{project_id}/roster` | Récupérer le roster du projet |
| `POST` | `/api/v1/talent-manager/projects/{project_id}/roles` | Créer un rôle de projet |
| `PATCH` | `/api/v1/talent-manager/projects/roles/{role_id}` | Modifier un rôle de projet |
| `DELETE` | `/api/v1/talent-manager/projects/roles/{role_id}` | Supprimer un rôle de projet |
| `GET` | `/api/v1/talent-manager/projects/applications` | Lister toutes les candidatures (filtrable) |
| `GET` | `/api/v1/talent-manager/projects/roles/{role_id}/applications` | Lister les candidatures pour un rôle |
| `PATCH` | `/api/v1/talent-manager/projects/applications/{application_id}/review` | Approuver ou rejeter une candidature |
| `POST` | `/api/v1/talent-manager/projects/roles/{role_id}/rank-applications` | Classement IA des candidatures pour un rôle |
| `POST` | `/api/v1/talent-manager/projects/roles/{role_id}/assignments` | Affecter directement un collaborateur |
| `DELETE` | `/api/v1/talent-manager/projects/roles/{role_id}/assignments/by-collaborator/{collaborator_id}` | Désaffecter un collaborateur |
| `GET` | `/api/v1/talent-manager/collaborators` | Rechercher des collaborateurs |
| `GET` | `/api/v1/talent-manager/collaborators/talent-pool` | Lister le vivier de talents complet |
| `GET` | `/api/v1/talent-manager/collaborators/{collaborator_id}` | Récupérer le profil d'un collaborateur |

#### 🖥️ Composants Frontend

<details>
<summary><strong>Collaborateur — Marketplace</strong></summary>

- `web/src/components/collaborator/projects/marketplace/MarketplaceContent.tsx`
- `web/src/components/collaborator/projects/marketplace/MarketplaceProjectCard.tsx`
- `web/src/components/collaborator/projects/marketplace/MarketplaceDetailContent.tsx`
- `web/src/components/collaborator/projects/marketplace/MarketplaceRoleCard.tsx`
- `web/src/components/collaborator/projects/marketplace/MarketplaceQuickViewDialog.tsx`
- `web/src/components/collaborator/projects/marketplace/RoleSummaryList.tsx`

</details>

<details>
<summary><strong>Collaborateur — Candidatures</strong></summary>

- `web/src/components/collaborator/projects/applications/MyApplicationsContent.tsx`
- `web/src/components/collaborator/projects/applications/ApplicationDetailsDialog.tsx`
- `web/src/components/collaborator/projects/applications/columns.tsx`

</details>

<details>
<summary><strong>Collaborateur — Mes Projets</strong></summary>

- `web/src/components/collaborator/projects/my-projects/MyProjectsContent.tsx`
- `web/src/components/collaborator/projects/my-projects/ProjectCard.tsx`
- `web/src/components/collaborator/projects/my-projects/LedProjectCard.tsx`
- `web/src/components/collaborator/projects/my-projects/SummaryBar.tsx`
- `web/src/components/collaborator/projects/my-projects/shared.tsx`

</details>

<details>
<summary><strong>TM — Projets</strong></summary>

- `web/src/components/talent-manager/projects/ProjectsContent.tsx`
- `web/src/components/talent-manager/projects/ProjectDialog.tsx`
- `web/src/components/talent-manager/projects/CollaboratorSelect.tsx`
- `web/src/components/talent-manager/projects/columns.tsx`

</details>

<details>
<summary><strong>TM — Détail Projet</strong></summary>

- `web/src/components/talent-manager/projects/details/ProjectDetailsContent.tsx`
- `web/src/components/talent-manager/projects/details/ProjectDetailHeader.tsx`
- `web/src/components/talent-manager/projects/details/ProjectRolesList.tsx`
- `web/src/components/talent-manager/projects/details/ProjectRoleCard.tsx`
- `web/src/components/talent-manager/projects/details/RoleDialog.tsx`
- `web/src/components/talent-manager/projects/details/ApplicationsDialog.tsx`
- `web/src/components/talent-manager/projects/details/DirectAssignDialog.tsx`
- `web/src/components/talent-manager/projects/details/RejectionDialog.tsx`
- `web/src/components/talent-manager/projects/details/TeamRosterTab.tsx`
- `web/src/components/talent-manager/projects/details/TeamRosterDialog.tsx`
- `web/src/components/talent-manager/projects/details/SkillMultiSelect.tsx`

</details>

<details>
<summary><strong>TM — Entonnoir de Staffing</strong></summary>

- `web/src/components/talent-manager/applications/StaffingFunnelContent.tsx`
- `web/src/components/talent-manager/applications/columns.tsx`

</details>

<details>
<summary><strong>TM — Tableau de Bord</strong></summary>

- `web/src/components/talent-manager/overview/TMOverview.tsx`
- `web/src/components/talent-manager/overview/TMOverviewSkeleton.tsx`
- `web/src/components/talent-manager/overview/TalentPoolStats.tsx`
- `web/src/components/talent-manager/overview/CapacityGauge.tsx`
- `web/src/components/talent-manager/overview/ApplicationsFunnel.tsx`
- `web/src/components/talent-manager/overview/OpenRolesChart.tsx`
- `web/src/components/talent-manager/overview/SkillDemandGap.tsx`
- `web/src/components/talent-manager/overview/PendingActionsCard.tsx`
- `web/src/components/talent-manager/overview/ProjectsDistribution.tsx`

</details>

<details>
<summary><strong>Global (Partagé)</strong></summary>

- `web/src/components/global/dashboard/StatCard.tsx`
- `web/src/components/global/dashboard/ChartCard.tsx`
- `web/src/components/global/dashboard/ProgressRing.tsx`
- `web/src/components/skeleton/MarketplaceProjectSkeleton.tsx`
- `web/src/components/skeleton/TableSkeleton.tsx`

</details>

#### 🔁 Rétrospective Sprint 4

| ✅ Ce qui s'est bien passé | ⚠️ Ce qui a été difficile | 🔄 À améliorer | 📌 Éléments reportés |
|---------------------------|--------------------------|----------------|---------------------|
| | | | |

---

### ✅ Sprint 5 — Catalogue de Formations, Notifications, IA & Vivier de Talents

> **Objectif :** « Les collaborateurs s'inscrivent à des formations pour combler leurs écarts de compétences, reçoivent des notifications en temps réel et bénéficient des recommandations IA ; le Talent Manager gère le cycle de vie complet des inscriptions et le vivier de talents. »
>
> **Durée :** 4 semaines | **Total :** 54 points de story

#### 📋 Backlog du Sprint 5

| ID | User Story | Rôle | Points |
|----|-----------|------|--------|
| US-43 | En tant que Talent Manager, je veux créer et publier des programmes de formation liés à des compétences | Talent Manager | 5 |
| US-44 | En tant que Talent Manager, je veux gérer les demandes de vérification d'inscriptions (approbation/rejet avec révision des preuves jointes) | Talent Manager | 8 |
| US-45 | En tant que collaborateur, je veux parcourir le catalogue de formations filtré par catégorie, type de formation et disponibilité immédiate | Collaborateur | 3 |
| US-46 | En tant que collaborateur, je veux m'inscrire à un programme de formation | Collaborateur | 3 |
| US-47 | En tant que collaborateur, je veux soumettre une preuve de complétion de formation | Collaborateur | 5 |
| US-48 | En tant que collaborateur, je veux annuler mon inscription à une formation | Collaborateur | 2 |
| US-49 | En tant qu'utilisateur, je veux recevoir des notifications pour les événements clés de la plateforme | Tous | 5 |
| US-50 | En tant que collaborateur, je veux marquer les notifications comme lues individuellement ou toutes à la fois | Collaborateur | 2 |
| US-51 | En tant que collaborateur, je veux des recommandations de compétences générées par IA basées sur mes écarts de compétences | Collaborateur | 8 |
| US-52 | En tant que collaborateur, je veux des recommandations de formations générées par IA lors de la consultation d'un rôle | Collaborateur | 8 |
| US-53 | En tant que Talent Manager, je veux parcourir et gérer le vivier de talents complet avec filtrage et tri | Talent Manager | 5 |

> ⚠️ **Note sur US-45 :** Les filtres du composant `CatalogBrowseContent` sont : `categoryId` (via la barre latérale de catégories), `search`, `trainingType` (INTERNE / EXTERNE) et le toggle `openNow`. Il n'y a pas de filtre par compétence dans le frontend.

#### 🔧 Endpoints Backend

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/api/v1/collaborator/training-catalog` | Parcourir le catalogue (filtres : catégorie, recherche, type, disponibilité) |
| `POST` | `/api/v1/collaborator/training-catalog/{catalog_id}/enroll` | S'inscrire à une formation |
| `PATCH` | `/api/v1/collaborator/training-catalog/enrollments/{enrollment_id}/submit` | Soumettre une preuve de complétion |
| `DELETE` | `/api/v1/collaborator/training-catalog/enrollments/{enrollment_id}` | Annuler une inscription |
| `GET` | `/api/v1/collaborator/training-catalog/enrollments` | Lister mes inscriptions |
| `GET` | `/api/v1/collaborator/recommendations/skills` | Recommandations IA de compétences |
| `GET` | `/api/v1/collaborator/projects/roles/{role_id}/training-recommendations` | Recommandations IA de formations pour un rôle |
| `GET` | `/api/v1/notifications/dropdown` | Récupérer les dernières notifications (dropdown) |
| `GET` | `/api/v1/notifications` | Lister les notifications paginées |
| `PATCH` | `/api/v1/notifications/read-all` | Marquer toutes les notifications comme lues |
| `PATCH` | `/api/v1/notifications/{notification_id}/read` | Marquer une notification comme lue |
| `GET` | `/api/v1/talent-manager/training-catalog` | Lister le catalogue de formations (vue TM) |
| `POST` | `/api/v1/talent-manager/training-catalog` | Créer une entrée au catalogue |
| `PATCH` | `/api/v1/talent-manager/training-catalog/{catalog_id}` | Modifier une entrée du catalogue |
| `DELETE` | `/api/v1/talent-manager/training-catalog/{catalog_id}` | Supprimer une entrée du catalogue |
| `GET` | `/api/v1/talent-manager/training-catalog/{catalog_id}/enrollments` | Lister les inscriptions pour une formation |
| `GET` | `/api/v1/talent-manager/training-catalog/verifications` | Lister les demandes de vérification en attente |
| `PATCH` | `/api/v1/talent-manager/training-catalog/verifications/{enrollment_id}` | Examiner une inscription (approbation/rejet) |
| `GET` | `/api/v1/talent-manager/collaborators/talent-pool` | Parcourir le vivier de talents (recherche, filtre, tri) |

#### 🖥️ Composants Frontend

<details>
<summary><strong>Collaborateur — Catalogue de Formations</strong></summary>

- `web/src/components/collaborator/training-catalog/CatalogBrowseContent.tsx`
- `web/src/components/collaborator/training-catalog/CatalogCard.tsx`
- `web/src/components/collaborator/training-catalog/MyEnrollmentsContent.tsx`
- `web/src/components/collaborator/training-catalog/SubmitCompletionDialog.tsx`
- `web/src/components/collaborator/training-catalog/enrollment-columns.tsx`

</details>

<details>
<summary><strong>TM — Catalogue de Formations</strong></summary>

- `web/src/components/talent-manager/training-catalog/TrainingCatalogContent.tsx`
- `web/src/components/talent-manager/training-catalog/TrainingCatalogDialog.tsx`
- `web/src/components/talent-manager/training-catalog/EnrolledCollaboratorsDialog.tsx`
- `web/src/components/talent-manager/training-catalog/columns.tsx`

</details>

<details>
<summary><strong>TM — Vérifications</strong></summary>

- `web/src/components/talent-manager/verifications/VerificationsContent.tsx`
- `web/src/components/talent-manager/verifications/VerificationReviewDialog.tsx`
- `web/src/components/talent-manager/verifications/AttachmentsViewerDialog.tsx`
- `web/src/components/talent-manager/verifications/columns.tsx`

</details>

<details>
<summary><strong>Notifications</strong></summary>

- `web/src/components/global/NotificationsDropdown.tsx`
- `web/src/components/global/AnimatedDropdown.tsx`

</details>

#### 🔁 Rétrospective Sprint 5

| ✅ Ce qui s'est bien passé | ⚠️ Ce qui a été difficile | 🔄 À améliorer | 📌 Éléments reportés |
|---------------------------|--------------------------|----------------|---------------------|
| | | | |

---

## 7. 📊 Graphique de Vélocité & Calendrier

```
         Mois 1             Mois 2             Mois 3             Mois 4
┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
│    Sprint 1      │ │    Sprint 2      │ │    Sprint 3      │ │    Sprint 4      │
│   (3 semaines)   │ │   (3 semaines)   │ │   (3 semaines)   │ │   (4 semaines)   │
│     33 pts       │ │     38 pts       │ │     47 pts       │ │     73 pts       │
└──────────────────┘ └──────────────────┘ └──────────────────┘ └──────────────────┘
                                                               ┌──────────────────┐
                                                               │    Sprint 5      │
                                                               │   (4 semaines)   │
                                                               │     54 pts       │
                                                               └──────────────────┘
```

```
Sprint 1  █████████████████████████████████                      33 pts  (3 sem.)
Sprint 2  ██████████████████████████████████████                 38 pts  (3 sem.)
Sprint 3  ███████████████████████████████████████████████        47 pts  (3 sem.)
Sprint 4  █████████████████████████████████████████████████████████████████████████  73 pts  (4 sem.)
Sprint 5  ██████████████████████████████████████████████████████ 54 pts  (4 sem.)
          0        10        20        30        40        50        60        70        80
```

> **Total : 245 pts / 17 semaines ≈ 4 mois**

---

## 8. 🗃️ Référence des Rôles Plateforme

| Valeur Enum | Intitulé | Responsabilité |
|-------------|----------|----------------|
| `COLLABORATOR` | Collaborateur | Offre de talents — gère son profil, postule aux rôles, s'inscrit aux formations |
| `TALENT_MANAGER` | Talent Manager | Autorité métier — gouverne la taxonomie, gère les projets, pilote le staffing |
| `ADMIN` | Administrateur Système | Propriétaire de l'infrastructure — provisionnement des utilisateurs, départements, postes |
