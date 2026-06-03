# SofClimb — Documentation Scrum du Projet

> **Plateforme Interne de Mobilité des Talents & Staffing Automatisé** — Sofrecom Tunisie / Orange Group

---

## 1. Présentation du Projet

| Champ | Détail |
|-------|--------|
| **Nom du projet** | SofClimb |
| **Type** | Projet de Fin d’Études (PFE) |
| **Entreprise d’accueil** | Sofrecom Tunisie / Orange Group |
| **Mission** | Automatiser la mobilité interne des talents en alignant les profils de compétences des collaborateurs avec les besoins des projets, via une analyse des écarts assistée par IA |
| **Méthodologie** | Scrum |
| **Durée totale** | 4 mois (17 semaines) |
| **Stack technique** | Python (FastAPI, SQLAlchemy 2.0, Pydantic v2, PostgreSQL) — TypeScript (React 19, TanStack Router, TanStack Query, Vite, Bun) — Docker |

---

## 2. Équipe Scrum

| Rôle | Personne | Responsabilité |
|------|----------|----------------|
| Product Owner | Encadrant entreprise (Sofrecom) | Définit et priorise le Backlog Produit ; valide les livrables |
| Scrum Master | Encadrant académique | Veille à l’application des pratiques Scrum ; lève les obstacles |
| Équipe de développement | Étudiant | Implémentation full-stack : backend Python/FastAPI + frontend React/TypeScript |

---

## 3. Cérémonies Scrum

| Cérémonie | Fréquence | Durée | Objectif |
|-----------|-----------|-------|----------|
| Sprint Planning | Début de chaque sprint | 2 heures | Sélectionner les éléments du backlog et définir l’objectif du sprint |
| Daily Standup | Quotidien | 15 min | Synchronisation sur l’avancement et les blocages |
| Sprint Review | Fin de chaque sprint | 1 heure | Démonstration du logiciel fonctionnel au Product Owner |
| Sprint Rétrospective | Fin de chaque sprint | 45 min | Réflexion sur les améliorations du processus |
| Backlog Refinement | Milieu de sprint | 1 heure | Affinage et ré-estimation des éléments à venir |

---

## 4. Définition de Terminé (DoD)

Une User Story est considérée comme **Terminée** lorsque toutes les conditions suivantes sont remplies :

- L’endpoint backend est implémenté avec validation Pydantic v2
- Les interactions base de données utilisent SQLAlchemy 2.0 sans requêtes N+1
- Le composant frontend est implémenté en TypeScript strict
- Le hook TanStack Query est configuré avec les bonnes clés de cache
- L’interface respecte le système de design (tokens CSS, pas de valeurs codées en dur)
- La fonctionnalité est testée manuellement (scénario nominal + cas limites)
- Le code est fusionné dans la branche main
- Aucune régression sur les fonctionnalités précédentes

---

## 5. Vue d’Ensemble des Sprints

| Sprint | Objectif | Durée | Points |
|--------|----------|-------|--------|
| Sprint 1 | Fondations, Authentification et Infrastructure Admin | 3 semaines | 38 |
| Sprint 2 | Construction du Profil Collaborateur | 3 semaines | 37 |
| Sprint 3 | Écosystème des Compétences et Tableau de Bord Collaborateur | 3 semaines | 47 |
| Sprint 4 | Marketplace de Projets et Staffing | 4 semaines | 76 |
| Sprint 5 | Catalogue de Formations, Notifications et Recommandations IA | 4 semaines | 53 |
| **Total** | | **17 semaines** | **251** |

> Estimation en **Points de Story Fibonacci** : 1, 2, 3, 5, 8, 13

---

## 6. Sprint Backlogs

---

### Sprint 1 — Fondations, Authentification et Infrastructure Admin

> **Objectif :** « Un utilisateur peut se connecter via OTP, compléter l’onboarding, et un administrateur peut gérer les utilisateurs, les départements et les postes. »
>
> **Durée :** 3 semaines | **Total :** 38 points

| User Story | Tâche | Critères d’acceptation | SP |
|---|---|---|:---:|
| En tant qu'utilisateur, je veux recevoir un code OTP par e-mail pour me connecter de manière sécurisée. | Implémenter l'endpoint de demande d'OTP avec envoi d'e-mail | L'utilisateur saisit son adresse e-mail et reçoit un code OTP à 6 chiffres. Si l'adresse n'existe pas, une erreur 404 est retournée. Le code expire après un délai défini. | 2 |
| | Développer le formulaire de connexion (saisie e-mail) | | 1 |
| En tant qu’utilisateur, je veux vérifier mon OTP et recevoir un token d’accès pour utiliser la plateforme. | Implémenter l’endpoint de vérification OTP avec génération JWT | L’utilisateur saisit le code OTP reçu. Si le code est valide, un token d’accès et un refresh token (cookie httpOnly) sont délivrés. Si le code est invalide ou expiré, un message d’erreur explicite s’affiche. | 2 |
| | Développer l’interface de vérification du code OTP | | 1 |
| En tant qu’utilisateur, je veux que ma session soit rafraîchie automatiquement pour ne pas être déconnecté. | Implémenter l’endpoint de rafraîchissement du token via cookie httpOnly | La session est prolongée automatiquement sans intervention de l’utilisateur. Si le refresh token est invalide, l’utilisateur est redirigé vers la page de connexion. | 1 |
| | Configurer l’intercepteur frontend pour le renouvellement automatique | | 1 |
| En tant qu'utilisateur, je veux me déconnecter pour mettre fin à ma session. | Implémenter l'endpoint de déconnexion avec suppression du cookie | Le bouton de déconnexion dans le menu utilisateur met fin à la session. Le cookie httpOnly contenant le refresh token est supprimé. L'utilisateur est redirigé vers la page de connexion. | 1 |
| En tant que nouveau collaborateur, je veux compléter un assistant d'onboarding pour initialiser mon profil. | Implémenter l'endpoint d'onboarding atomique (profil complet en une requête) | L'assistant guide le collaborateur à travers les étapes : informations de base, compétences, formations, expériences. L'utilisateur peut naviguer entre les étapes avant de finaliser. Le profil est créé intégralement à la soumission finale. | 3 |
| | Développer l'assistant multi-étapes (SetupChoiceStep, CvUploadStep, BasicInfoStep, SkillMappingStep, ProfileReviewStep, FinalizationStep) | | 3 |
| | Créer le composant de barre latérale de progression de l'onboarding | | 2 |
| En tant que nouveau collaborateur, je veux télécharger mon CV pendant l’onboarding pour que mon profil soit auto-complété par l’IA. | Implémenter le pipeline IA d’extraction de CV (PDF vers données structurées) | Le collaborateur peut télécharger un fichier PDF. L’IA extrait automatiquement les informations de base, les formations, les expériences, les certifications et les compétences. Les compétences extraites sont mappées au référentiel existant ou signalées comme non reconnues. L’utilisateur peut réviser et corriger les données avant validation. | 8 |
| | Développer le composant de téléchargement CV et l’étape de révision des résultats IA | | 5 |
| En tant qu'administrateur, je veux créer, modifier, supprimer et importer des utilisateurs en masse via CSV. | Implémenter les endpoints CRUD utilisateurs et l'import CSV en lot | L'administrateur peut créer un utilisateur en renseignant e-mail, rôle, département et poste. La liste des utilisateurs est paginée avec recherche et filtres par rôle et département. L'import CSV effectue une validation atomique : si une seule ligne est invalide, l'intégralité du lot est rejetée. La suppression d'un utilisateur est définitive après confirmation. | 2 |
| | Développer le tableau des utilisateurs avec filtres et pagination | | 2 |
| | Développer le formulaire de création/édition et le dialogue d’import CSV | | 1 |
| En tant qu'administrateur, je veux gérer les départements et les postes de travail. | Implémenter les endpoints CRUD pour départements et postes | L'administrateur peut créer, modifier et supprimer des départements et des postes. La suppression applique un SET NULL en cascade : les utilisateurs rattachés voient leur référence mise à NULL. Les listes sont consultables avec recherche. | 1 |
| | Développer les interfaces de gestion des départements et des postes | | 2 |


#### Endpoints Backend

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

#### Composants Frontend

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

#### Rétrospective Sprint 1

| Ce qui s'est bien passé | Ce qui a été difficile | À améliorer | Éléments reportés |
|---------------------------|--------------------------|----------------|---------------------|
| | | | |

---

### Sprint 2 — Construction du Profil Collaborateur

> **Objectif :** « Un collaborateur peut construire un profil professionnel complet avec sa biographie, ses contacts, ses sections de carrière et une mise à jour de profil assistée par IA via CV. »
>
> **Durée :** 3 semaines | **Total :** 37 points

| User Story | Tâche | Critères d’acceptation | SP |
|---|---|---|:---:|
| En tant que collaborateur, je veux modifier ma biographie et mon statut de mobilité. | Implémenter l’endpoint de mise à jour du profil (bio, statut de mobilité) | Le collaborateur peut modifier sa biographie en texte libre et sélectionner un statut de mobilité parmi les options disponibles. Les modifications sont sauvegardées et reflétées immédiatement dans le profil. | 1 |
| | Développer le dialogue d’édition « À propos » | | 2 |
| En tant que collaborateur, je veux gérer mes informations de contact. | Implémenter l'endpoint de mise à jour des contacts (téléphone, LinkedIn, GitHub) | Le collaborateur peut renseigner son numéro de téléphone, son URL LinkedIn et son URL GitHub en texte libre. Les champs non fournis ne sont pas modifiés. | 1 |
| | Développer le dialogue d’édition des contacts | | 1 |
| En tant que collaborateur, je veux ajouter, modifier et supprimer mes entrées de formation académique. | Implémenter les endpoints CRUD pour les formations académiques | Le collaborateur peut ajouter une formation avec diplôme, établissement, dates de début et de fin. Les entrées sont triées par date de fin décroissante. La modification et la suppression sont accessibles depuis chaque entrée. | 1 |
| | Développer le composant de liste et le dialogue de formulaire des formations | | 2 |
| En tant que collaborateur, je veux ajouter, modifier et supprimer mes expériences professionnelles. | Implémenter les endpoints CRUD pour les expériences professionnelles | Le collaborateur peut ajouter une expérience avec poste, entreprise, description et dates. L’expérience en cours peut ne pas avoir de date de fin. | 1 |
| | Développer le composant de liste et le dialogue de formulaire des expériences | | 2 |
| En tant que collaborateur, je veux ajouter, modifier et supprimer mes certifications. | Implémenter les endpoints CRUD pour les certifications | Le collaborateur peut ajouter une certification avec titre, organisme émetteur, date d’obtention et date d’expiration optionnelle. | 1 |
| | Développer le composant de liste et le dialogue de formulaire des certifications | | 2 |
| En tant que collaborateur, je veux ajouter, modifier et supprimer mon historique de formations suivies. | Implémenter les endpoints CRUD pour les formations personnelles | Le collaborateur peut enregistrer les formations suivies avec titre, organisme et dates. | 1 |
| | Développer le composant de liste et le dialogue de formulaire des formations personnelles | | 2 |
| En tant que collaborateur, je veux télécharger et supprimer mon document CV. | Implémenter les endpoints de téléchargement et suppression du CV (PDF uniquement) | Le collaborateur peut télécharger un fichier CV au format PDF. Le fichier précédent est remplacé. La suppression retire le document du profil. | 1 |
| | Développer la carte CV avec téléchargement et suppression | | 1 |
| En tant que collaborateur, je veux mettre à jour mon profil via un nouveau CV avec sélection de sections et révision IA. | Implémenter le parsing CV avec paramètre de sections sélectives | Le collaborateur choisit les sections à mettre à jour (informations, formations, expériences, certifications, compétences). Le pipeline IA extrait uniquement les sections demandées. Les résultats sont présentés pour révision avant application. Les compétences sont mappées au référentiel canonique. Les données existantes ne sont pas écrasées sans consentement. | 5 |
| | Développer l'assistant de mise à jour multi-étapes (sélection de sections, upload, informations de base, révision, cartographie des compétences, finalisation) | | 8 |
| En tant que Talent Manager ou collaborateur, je veux consulter la page de profil public d'un collaborateur. | Implémenter les endpoints de récupération du profil public (complet et allégé) | La page de profil affiche les informations de base, les compétences avec niveaux, les formations, les expériences et les certifications. Le profil allégé retourne nom, poste, département, avatar et nombre de compétences pour les aperçus rapides. | 2 |
| | Développer la page de profil public et le dialogue d’aperçu rapide | | 3 |


> **Note :** Le champ `weekly_capacity_hours` est géré par le système — il n'est pas modifiable par le collaborateur. Le formulaire `EditAboutDialog` n'expose que `bio` et `mobility_status`.

#### Endpoints Backend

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

#### Composants Frontend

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

#### Rétrospective Sprint 2

| Ce qui s'est bien passé | Ce qui a été difficile | À améliorer | Éléments reportés |
|---------------------------|--------------------------|----------------|---------------------|
| | | | |

---

### Sprint 3 — Écosystème des Compétences et Tableau de Bord Collaborateur

> **Objectif :** « Le Talent Manager gouverne la taxonomie des compétences ; les collaborateurs gèrent leur portefeuille de compétences ; un tableau de bord offre une visibilité sur la santé du profil. »
>
> **Durée :** 3 semaines | **Total :** 47 points

| User Story | Tâche | Critères d’acceptation | SP |
|---|---|---|:---:|
| En tant que Talent Manager, je veux créer et gérer les catégories de compétences selon une structure hiérarchique. | Implémenter les endpoints CRUD des catégories avec support parent-enfant | Le Talent Manager peut créer des catégories racines et des sous-catégories. L’arbre des catégories est paginé et consultable avec recherche. La suppression d’une catégorie parente supprime ses enfants en cascade. | 2 |
| | Développer l’interface de gestion des catégories avec affichage en grille | | 3 |
| En tant que Talent Manager, je veux créer, modifier et supprimer des compétences dans les catégories. | Implémenter les endpoints CRUD des compétences avec suppression en masse | Le Talent Manager peut créer une compétence en lui assignant un nom et un category\_id. La liste des compétences est paginée avec filtres par catégorie et recherche textuelle. La suppression en masse est disponible via sélection multiple. | 2 |
| | Développer le tableau de compétences avec formulaire et sélection multiple | Le tableau affiche les compétences avec pagination et recherche. La sélection multiple via checkboxes permet la suppression en masse. Le formulaire d'ajout/édition valide l'unicité du nom dans la catégorie. | 3 |
| En tant que Talent Manager, je veux générer par IA un lot de compétences pour une catégorie donnée. | Implémenter l'endpoint de génération IA qui propose des compétences à partir du contexte de la catégorie | Le Talent Manager sélectionne une catégorie et lance la génération. L'IA propose une liste de compétences pertinentes (timeout 60 secondes). Le Talent Manager peut réviser, modifier ou supprimer chaque suggestion dans un tableau intermédiaire avant de confirmer l'ajout en masse. | 3 |
| | Développer le dialogue de génération IA avec tableau de staging pour révision | | 5 |
| En tant que collaborateur, je veux parcourir le catalogue de compétences filtré par catégorie. | Implémenter l'endpoint de navigation des compétences avec filtre catégorie en cascade | Le collaborateur peut naviguer dans le catalogue via la barre latérale de catégories en drill-down (navigation par pile avec bouton retour). La sélection d'une catégorie parente affiche aussi les compétences des sous-catégories. Les compétences déjà dans le profil sont exclues du catalogue. | 1 |
| | Développer la grille de navigation avec barre latérale de catégories | | 2 |
| En tant que collaborateur, je veux ajouter des compétences à mon profil et définir mes niveaux de maîtrise. | Implémenter les endpoints d'ajout en lot et de mise à jour du niveau de maîtrise (échelle 1-5) | Le collaborateur peut sélectionner plusieurs compétences et les ajouter à son profil en une action. Le niveau de maîtrise est défini sur une échelle de 1 à 5 via un tiroir dédié avec une liste de boutons (chaque niveau affiché avec une icône distincte). La modification du niveau est immédiate. | 2 |
| | Développer les composants de sélection de compétences et le tiroir de niveau de maîtrise | | 3 |
| En tant que collaborateur, je veux retirer des compétences de mon profil. | Implémenter l'endpoint de suppression de compétences en lot | Le collaborateur peut supprimer une ou plusieurs compétences de son profil. Si aucune des compétences spécifiées n'est trouvée, une erreur 404 est retournée. La suppression est confirmée par un dialogue affichant le nombre de compétences sélectionnées. | 1 |
| | Intégrer la suppression dans l’interface existante | | 1 |
| En tant que collaborateur, je veux soumettre une demande d'ajout d'une compétence au référentiel. | Implémenter les endpoints de soumission et d'annulation de demande | Le collaborateur peut proposer une compétence absente du référentiel via un formulaire en saisissant uniquement le nom de la compétence. La demande apparaît dans un onglet « Mes demandes » avec son statut (en attente, approuvée, refusée). Le collaborateur peut annuler une demande en attente. | 1 |
| | Développer l’onglet des demandes de compétences avec formulaire de soumission | | 2 |
| En tant que Talent Manager, je veux approuver ou rejeter les demandes de compétences des collaborateurs. | Implémenter les endpoints d'approbation individuelle et de refus en masse | Le Talent Manager consulte la file des demandes en attente. L'approbation est individuelle (le TM assigne une catégorie et confirme le nom) et crée la compétence dans le référentiel. Le refus en masse permet de traiter plusieurs demandes simultanément. | 2 |
| | Développer l’interface de file de demandes avec dialogue d’approbation | | 1 |
| En tant que Talent Manager, je veux vérifier ou invalider une compétence d'un collaborateur. | Implémenter l'endpoint de basculement de l'état de vérification d'une compétence | Le Talent Manager peut consulter la liste des collaborateurs et accéder à leurs compétences. Il peut basculer l'état is\_verified d'une compétence (simple toggle booléen). L'état vérifié est visible sur le profil du collaborateur. | 2 |
| | Développer le dialogue de vérification des compétences dans la liste des collaborateurs | | 3 |
| En tant que collaborateur, je veux un tableau de bord affichant mon radar de compétences, la complétion de mon profil et mes candidatures. | Implémenter l'endpoint d'overview collaborateur (agrégation des statistiques) | Le tableau de bord affiche : le pourcentage de complétion du profil, un résumé des compétences par niveau de maîtrise, un graphique des compétences par rapport aux exigences du poste, le statut des candidatures en cours, l'affectation de projet active et les recommandations de formations. | 3 |
| | Développer les composants du tableau de bord (radar, complétion, résumé, candidatures, affectation) | | 5 |


#### Endpoints Backend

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

#### Composants Frontend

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

#### Rétrospective Sprint 3

| Ce qui s'est bien passé | Ce qui a été difficile | À améliorer | Éléments reportés |
|---------------------------|--------------------------|----------------|---------------------|
| | | | |

---

### Sprint 4 — Marketplace de Projets et Staffing

> **Objectif :** « Le Talent Manager publie des besoins de projet et utilise l’IA pour évaluer les candidatures ; les collaborateurs découvrent et postulent aux rôles ; le tableau de bord TM offre une visibilité opérationnelle sur le staffing. »
>
> **Durée :** 4 semaines | **Total :** 76 points

| User Story | Tâche | Critères d’acceptation | SP |
|---|---|---|:---:|
| En tant que Talent Manager, je veux créer, modifier et archiver des projets. | Implémenter les endpoints CRUD projets avec archivage | Le Talent Manager peut créer un projet avec nom, description, chef de projet (lead), dates de début et de fin. La liste des projets est paginée avec recherche. L'archivage retire le projet de la vue active sans le supprimer. | 2 |
| | Développer le tableau de projets et le formulaire de création/édition | Le tableau affiche les projets avec colonnes : nom, chef de projet, statut, progression staffing et timeline. Un formulaire modal permet la création/édition avec sélection du chef de projet et validation des dates. Un bouton archiver avec confirmation retire le projet de la vue active. | 3 |
| En tant que Talent Manager, je veux définir des rôles au sein d’un projet avec les compétences requises et l’effectif. | Implémenter les endpoints CRUD des rôles de projet avec liaison de compétences | Le Talent Manager peut ajouter un rôle avec titre, description, compétences requises (sélection depuis le référentiel), effectif cible et capacité horaire. Les compétences requises sont affichées sous forme de badges. La modification et la suppression sont accessibles depuis la page de détail du projet. | 3 |
| | Développer le dialogue de création de rôle avec sélection multiple de compétences | | 5 |
| En tant que Talent Manager, je veux publier ou dépublier des rôles de projet. | Implémenter l’endpoint de basculement de l’état de publication (brouillon/publié) | Le Talent Manager peut publier un rôle pour le rendre visible dans la marketplace. La dépublication retire le rôle de la marketplace sans supprimer les candidatures existantes. | 1 |
| | Intégrer le bouton de publication dans la carte de rôle | | 1 |
| En tant que collaborateur, je veux parcourir les rôles de projets ouverts dans une marketplace. | Implémenter l’endpoint de la marketplace avec pagination et recherche | La marketplace affiche uniquement les projets ayant au moins un rôle publié. Chaque carte projet indique le nombre de rôles ouverts et les compétences demandées. La recherche textuelle filtre par nom de projet ou de rôle. | 2 |
| | Développer la page marketplace avec cartes de projets et aperçu rapide | | 3 |
| En tant que collaborateur, je veux consulter le détail d’un projet et de ses rôles. | Implémenter l’endpoint de détail projet avec calcul de l’écart de compétences | La page de détail affiche la description du projet, les dates, et la liste des rôles avec leurs compétences requises. Pour chaque rôle, l’écart de compétences du collaborateur est calculé et affiché. | 2 |
| | Développer la page de détail projet avec cartes de rôles et indicateurs d'écart | Chaque carte montre les compétences requises avec indicateur visuel (vert=correspondance 100%, ambre=correspondance ≥50%, gris=correspondance <50%). Un pourcentage de correspondance est affiché. | 3 |
| En tant que collaborateur, je veux postuler à un rôle de projet. | Implémenter l'endpoint de candidature | Le collaborateur peut postuler à un rôle publié en un clic. Une seule candidature par rôle est autorisée. La candidature est enregistrée avec un statut « en attente ». Le collaborateur ne peut pas postuler si sa capacité horaire hebdomadaire est insuffisante. | 1 |
| | Intégrer le bouton de candidature dans la carte de rôle | | 1 |
| En tant que collaborateur, je veux retirer ma candidature. | Implémenter l'endpoint de retrait de candidature | Le collaborateur peut retirer une candidature en attente ou en cours de revue. Les candidatures en statut terminal (acceptées, rejetées, affectées) ne peuvent pas être retirées. Le retrait est confirmé par un dialogue. | 1 |
| | Intégrer l’action de retrait dans l’interface des candidatures | | 1 |
| En tant que collaborateur, je veux voir toutes mes candidatures et leurs statuts. | Implémenter l’endpoint de listing des candidatures personnelles | Le collaborateur accède à un tableau listant toutes ses candidatures avec le nom du projet, le rôle, la date de candidature et le statut (en attente, acceptée, rejetée, retirée). | 1 |
| | Développer le tableau des candidatures avec colonnes et dialogue de détail | | 2 |
| En tant que collaborateur, je veux voir mes affectations de projets actives et passées. | Implémenter l’endpoint de récupération des projets affectés | Le collaborateur voit ses projets actifs avec le rôle occupé, les dates et le statut. Les projets terminés sont affichés dans une section séparée. | 1 |
| | Développer la page « Mes projets » avec cartes d’affectation | | 2 |
| En tant que Talent Manager, je veux examiner les candidatures et les approuver ou rejeter avec motif. | Implémenter l'endpoint de revue de candidature (acceptation/rejet avec motif) | Le Talent Manager accède aux candidatures par rôle depuis la page de détail projet. Il peut accepter une candidature (ce qui crée une affectation) ou la rejeter avec un motif obligatoire. Si l'effectif cible est atteint, le rôle se ferme automatiquement. | 5 |
| | Développer le dialogue de candidatures avec actions d’acceptation et de rejet | | 3 |
| En tant que Talent Manager, je veux utiliser l'IA pour classer les candidatures en attente pour un rôle. | Implémenter l'endpoint de classement IA (score 0-100 par candidat avec justification) | Le Talent Manager peut lancer un classement IA sur les candidatures en attente d'un rôle. Chaque candidat reçoit un score de 0 à 100 basé sur la correspondance de compétences. Une justification en une à deux phrases est générée pour chaque candidat. Les candidats sont triés par score décroissant. | 5 |
| | Intégrer l’affichage du classement IA dans le dialogue des candidatures | | 3 |
| En tant que Talent Manager, je veux affecter directement un collaborateur à un rôle. | Implémenter l'endpoint d'affectation directe (sans candidature) | Le Talent Manager peut rechercher un collaborateur et l'affecter directement à un rôle. L'affectation vérifie que la capacité horaire hebdomadaire du collaborateur est suffisante. Le roster du projet est mis à jour immédiatement. | 3 |
| | Développer le dialogue d’affectation directe avec recherche de collaborateurs | | 2 |
| En tant que Talent Manager, je veux désaffecter un collaborateur d’un rôle. | Implémenter l’endpoint de désaffectation | Le Talent Manager peut retirer un collaborateur d’un rôle depuis le roster du projet. La désaffectation libère la capacité du collaborateur. | 1 |
| | Intégrer l’action de désaffectation dans le tableau du roster | | 1 |
| En tant que Talent Manager, je veux visualiser l'entonnoir de staffing global. | Implémenter l'endpoint de listing de toutes les candidatures avec filtres (statut, projet, rôle) | Le Talent Manager accède à une vue centralisée de toutes les candidatures. Le tableau est filtrable par statut, projet et rôle avec recherche par nom de candidat. Les résultats sont retournés en liste complète (pagination gérée côté client). | 2 |
| | Développer la page d'entonnoir de staffing avec tableau filtrable | La page affiche un tableau paginé avec filtres en en-tête (dropdowns statut/projet/rôle) et recherche par nom de candidat. | 3 |
| En tant que Talent Manager, je veux un tableau de bord avec des indicateurs de staffing. | Implémenter l'endpoint d'overview TM (statistiques agrégées : capacité, rôles, candidatures, compétences) | Le tableau de bord affiche : la jauge de capacité globale, le nombre de rôles ouverts par statut, la distribution des projets (actifs/terminés), l'entonnoir des candidatures (postulé vers accepté), le compteur d'actions en attente et les statistiques du vivier de talents. | 5 |
| | Développer les composants graphiques du tableau de bord TM (jauge, graphiques, entonnoir, compteurs) | Le tableau de bord affiche : jauge circulaire de capacité (ProgressRing), distribution des projets par statut (graphique donut), entonnoir des candidatures (barres horizontales par statut), graphique des rôles ouverts (barres horizontales), compteurs d'actions en attente, et cards de statistiques clés. | 8 |


#### Endpoints Backend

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

#### Composants Frontend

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

#### Rétrospective Sprint 4

| Ce qui s'est bien passé | Ce qui a été difficile | À améliorer | Éléments reportés |
|---------------------------|--------------------------|----------------|---------------------|
| | | | |

---

### Sprint 5 — Catalogue de Formations, Notifications et Recommandations IA

> **Objectif :** « Les collaborateurs s’inscrivent à des formations pour combler leurs écarts de compétences, reçoivent des notifications en temps réel et bénéficient de recommandations IA ; le Talent Manager gère les inscriptions et le vivier de talents. »
>
> **Durée :** 4 semaines | **Total :** 53 points

| User Story | Tâche | Critères d’acceptation | SP |
|---|---|---|:---:|
| En tant que Talent Manager, je veux créer et gérer des programmes de formation liés à des compétences. | Implémenter les endpoints CRUD du catalogue de formations (avec type, catégorie) | Le Talent Manager peut créer une formation avec titre, description, type (INTERNAL, EXTERNAL), URL optionnelle et category_id. La liste est paginée avec recherche et filtres par catégorie et type. | 2 |
| | Développer le tableau du catalogue avec formulaire de création/édition | | 3 |
| En tant que Talent Manager, je veux gérer les demandes de vérification d'inscriptions. | Implémenter les endpoints de listing et de revue des vérifications en attente | Le Talent Manager consulte la file des inscriptions soumises pour vérification. Il peut visualiser les pièces jointes (certificats) soumises par le collaborateur. L'approbation marque la formation comme approuvée. Le rejet passe le statut à rejected. | 3 |
| | Développer l’interface de vérification avec dialogue de revue et visualiseur de pièces jointes | | 5 |
| En tant que collaborateur, je veux parcourir le catalogue de formations filtré par catégorie et type. | Implémenter l’endpoint de navigation du catalogue (filtres : catégorie, recherche, type, disponibilité) | Le collaborateur peut parcourir les formations disponibles via une grille avec cartes. Le filtrage se fait par catégorie (barre latérale), par type de formation et par disponibilité (toggle « ouvert maintenant » qui exclut les formations déjà inscrites). La recherche textuelle est disponible. | 1 |
| | Développer la grille du catalogue avec cartes de formation et filtres | Les cartes affichent titre, type (badge), catégorie et compétences associées. La barre latérale permet le filtrage par catégorie. | 2 |
| En tant que collaborateur, je veux m’inscrire à un programme de formation. | Implémenter l’endpoint d’inscription à une formation | Le collaborateur peut s’inscrire à une formation depuis la carte du catalogue. Une seule inscription active par formation est autorisée. L’inscription est confirmée par un retour visuel. | 1 |
| | Intégrer l’action d’inscription dans la carte de formation | | 1 |
| En tant que collaborateur, je veux soumettre une preuve de complétion de formation. | Implémenter l'endpoint de soumission avec pièce jointe | Le collaborateur peut soumettre un certificat ou une preuve de complétion sous forme de fichier ou de lien. La soumission fait passer l'inscription au statut « pending_verification ». Les pièces sont stockées et accessibles au Talent Manager. | 2 |
| | Développer le dialogue de soumission avec upload de pièce jointe | | 3 |
| En tant que collaborateur, je veux annuler mon inscription à une formation. | Implémenter l'endpoint d'annulation d'inscription | Le collaborateur peut annuler une inscription si le statut est enrolled, pending_verification ou rejected. Seules les inscriptions approuvées ne peuvent pas être annulées. L'annulation est confirmée par un dialogue. | 1 |
| | Intégrer l’action d’annulation dans le tableau des inscriptions | | 1 |
| En tant qu'utilisateur, je veux recevoir des notifications en temps réel pour les événements de la plateforme. | Implémenter les endpoints REST des notifications et le canal WebSocket | L'utilisateur reçoit une notification en temps réel lors des événements : changement de statut de candidature, approbation ou refus de demande de compétence, mise à jour de formation, nouvelle affectation. L'icône de cloche affiche le compteur de notifications non lues. Le dropdown affiche les notifications récentes groupées par date. | 5 |
| | Développer le composant de notifications (dropdown, badge, connexion WebSocket) | | 3 |
| En tant qu'utilisateur, je veux marquer les notifications comme lues. | Implémenter les endpoints de marquage individuel et en masse | L'utilisateur peut marquer une notification comme lue individuellement. Un bouton « tout marquer comme lu » est disponible. Le compteur de non lues se met à jour en temps réel. | 1 |
| | Intégrer les actions de lecture dans l’interface de notifications | | 1 |
| En tant que collaborateur, je veux des recommandations de compétences générées par IA. | Implémenter l’endpoint de recommandations IA (avec validation trigram anti-hallucination) | L’IA analyse le profil du collaborateur (poste, formations, expériences, certifications) et propose 5 à 12 compétences pertinentes à acquérir. Chaque recommandation est accompagnée d’une justification. Seules les compétences existant dans le référentiel sont proposées (validation par similarité trigram). Si le profil est insuffisant (moins de 2 sections renseignées), un message indique de compléter le profil. | 5 |
| | Développer l’onglet des recommandations dans l’interface des compétences | | 3 |
| En tant que collaborateur, je veux des recommandations de formations lors de la consultation d’un rôle. | Implémenter l’endpoint de recommandations de formations par écart de compétences | Lors de la consultation d’un rôle dans la marketplace, le collaborateur voit les formations recommandées pour combler l’écart de compétences avec ce rôle. Jusqu’à 3 formations sont proposées, correspondant aux compétences manquantes. | 3 |
| | Intégrer l’affichage des recommandations dans la page de détail du projet | | 2 |
| En tant que Talent Manager, je veux parcourir et gérer le vivier de talents. | Implémenter l’endpoint du vivier de talents avec filtres et tri avancés | Le Talent Manager accède à la liste complète des collaborateurs avec filtres par département, poste et recherche. Le tri est disponible par nom, e-mail et date de création. Le profil complet est consultable depuis la liste. | 2 |
| | Développer l'interface du vivier de talents avec tableau filtrable et accès au profil | Le tableau affiche les colonnes : collaborateur (avatar + nom + e-mail), poste, département, mobilité, nombre de compétences, statut d'intégration (is_onboarded). Les actions incluent « Voir profil » et « Vérifier compétences ». | 3 |


> **Note sur US-45 :** Les filtres du composant `CatalogBrowseContent` sont : `categoryId` (via la barre latérale de catégories), `search`, `trainingType` (INTERNE / EXTERNE) et le toggle `openNow`. Il n'y a pas de filtre par compétence dans le frontend.

#### Endpoints Backend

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

#### Composants Frontend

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

#### Rétrospective Sprint 5

| Ce qui s'est bien passé | Ce qui a été difficile | À améliorer | Éléments reportés |
|---------------------------|--------------------------|----------------|---------------------|
| | | | |

---

## 7. Vélocité

```
Sprint 1  ██████████████████████████████████████                 38 pts  (3 sem.)
Sprint 2  █████████████████████████████████████                  37 pts  (3 sem.)
Sprint 3  ███████████████████████████████████████████████        47 pts  (3 sem.)
Sprint 4  ████████████████████████████████████████████████████████████████████████████  76 pts  (4 sem.)
Sprint 5  █████████████████████████████████████████████████████ 53 pts  (4 sem.)
          0        10        20        30        40        50        60        70        80
```

> **Total : 251 pts / 17 semaines**

---

## 8. Référence des Rôles

| Rôle | Intitulé | Responsabilité |
|------|----------|----------------|
| `COLLABORATOR` | Collaborateur | Gère son profil, postule aux rôles, s’inscrit aux formations |
| `TALENT_MANAGER` | Talent Manager | Gouverne la taxonomie, gère les projets, pilote le staffing |
| `ADMIN` | Administrateur | Provisionne les utilisateurs, départements et postes |
