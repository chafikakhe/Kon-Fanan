# Inscription, admission et affectation — rapport de livraison

Implémentation du 10 décembre 2026.

## Architecture analysée et choix conservés

Le frontend utilise React 19, TypeScript, Vite, React Router, les composants partagés de `src/components/ui.tsx` et les styles existants. `AppProvider` charge la session, les données protégées par RLS et les agrégats ; `Guard` vérifie le rôle et l’état du compte. Le backend est Supabase Auth/PostgreSQL, complété par Storage et les fonctions Edge existantes.

Le catalogue pédagogique repose déjà sur `levels`, `subjects`, `curriculum_tracks` et `curriculum_subjects`. Une classe possède un niveau, une filière et une année ; ses matières sont dans `class_subjects`, ses professeurs dans `teaching_spaces`. `class_enrollments` impose une seule classe active par étudiant et par année. Les autorisations par matière utilisent `student_subject_access`. Les séances utilisent `meetings`, `announcements` et leurs audiences partagées.

Cette organisation par **groupe regroupant plusieurs matières** est conservée. L’administration choisit un groupe proposant toutes les matières demandées ; les droits ne portent que sur les matières choisies. L’inscription dans une classe distincte par matière ne correspond pas au modèle existant et n’a donc pas été introduite. Le statut partiel couvre notamment le retrait ultérieur d’une autorisation et permet sa restauration.

## Fonctionnalités livrées

- « Bda daba » ouvre directement `/inscription`. L’étudiant choisit son niveau et sa filière si le niveau en propose une, puis ses matières. À la troisième étape, il renseigne ses coordonnées, accepte les conditions et envoie sa demande. Le retour à l’étape précédente conserve la saisie. Changer de niveau ou de filière réinitialise les matières.
- Le catalogue du nouveau parcours provient exclusivement de PostgreSQL. Sans backend configuré, une erreur explicite est affichée ; aucune demande de démonstration n’est fabriquée.
- La création Auth enregistre atomiquement profil, contact et demande via un trigger. Elle fonctionne aussi sans session immédiate, lorsque la confirmation d’adresse est activée. Un étudiant déjà connecté peut compléter son inscription via une commande dédiée.
- `/admin/admissions` : demandes, coordonnées, niveau/filière/matières, date, statut, recherche, filtres et compteurs côté serveur ; pagination de 20 demandes. Les packs et anciens dossiers restent consultables dans une section dédiée.
- `/admin/inscriptions/:id` : consultation complète, admission sans classe ni droit pédagogique, refus avec motif obligatoire, historique.
- `/admin/affectations` : dossiers admis à affecter, sans ressaisie des informations. Seules les classes de l’année courante compatibles avec le niveau, la filière, toutes les matières et la capacité sont proposées. L’effectif, les places, les professeurs disponibles et les séances publiées sont affichés. L’affectation est confirmée manuellement.
- L’éditeur de classe existant permet désormais d’enregistrer sa filière.
- `/admission` et l’espace étudiant affichent le statut réel, les matières choisies, la classe affectée, les professeurs, les séances et les liens vers les ressources autorisées. Actualisation manuelle et rechargement à la synchronisation périodique existante de la session.
- Notifications internes aux administrateurs à la soumission et à l’étudiant lors des changements de statut ; journal et historique persistants.
- Synchronisation `pending` → `admitted` → `assigned`, ou `rejected` ; `partially_assigned` après retrait de certaines autorisations. Les commandes existantes de restauration/transfert et les désactivations du catalogue synchronisent aussi le dossier.
- Préservation des anciennes admissions et achats de packs. Les achats historiques conservent leurs droits ; pour les étudiants du nouveau workflow, l’accès protégé repose sur les affectations effectives.

## Migration

**Créée :** `supabase/migrations/0017_registration_workflow.sql`.

Aucune nouvelle table et aucune suppression de données. La migration ajoute à `account_access` un indicateur d’affectation obligatoire pour les nouveaux comptes, sans changer les anciens comptes. Elle étend `admission_requests` avec niveau, filière, matières, coordonnées et historique ; rend la classe souhaitée facultative ; élargit les statuts ; relie `class_enrollments` à la demande. Les anciennes fonctions administratives sont conservées derrière des commandes contrôlées. Le choix direct d’une classe par l’étudiant est fermé.

Les admissions, affectations et transferts s’exécutent dans des transactions SQL. Verrouillage du dossier, du compte et de la classe, validation serveur, index unique existant d’inscription annuelle, protection des matières sélectionnées, motif obligatoire et contrôle des rôles empêchent les transitions et affectations incompatibles. Les nouvelles fonctions privées ne sont pas exécutables par les clients.

La migration 0017 a été testée avec les migrations précédentes dans PGlite, puis appliquée au projet Supabase lié le 10 décembre 2026. Le catalogue public a retourné HTTP 200 après migration. La publication du frontend est indépendante de cette opération.

## Contrats RPC

| Commande | Accès | Paramètres |
| --- | --- | --- |
| `registration_catalog` | Public | Aucun ; niveaux, filières, matières et relations |
| `submit_registration` | Étudiant connecté autorisé | `p_level_id`, `p_track_id`, `p_subject_ids`, `p_personal_info` |
| `registration_inbox` | Administrateur actif | `p_query`, `p_level_id`, `p_track_id`, `p_subject_id`, `p_status`, `p_offset` |
| `registration_detail` | Propriétaire ou administrateur actif | `p_request_id` |
| `review_registration` | Administrateur actif | `p_request_id`, `p_decision` (`admitted`/`rejected`), `p_message` |
| `assign_registration` | Administrateur actif | `p_request_id`, `p_class_id` |

La création Auth transmet les mêmes choix dans `user_metadata.registration`, validés par le trigger serveur ; aucune classe, aucun rôle et aucun mot de passe ne sont enregistrés dans le dossier d’inscription.

## Fichiers créés

- `src/lib/registration.ts` : contrats, sélection du catalogue et accès RPC.
- `src/pages/Registration.tsx` : inscription et suivi étudiant.
- `src/pages/RegistrationAdmin.tsx` : listes, décisions et affectation.
- `supabase/migrations/0017_registration_workflow.sql` : adaptation du schéma et commandes sécurisées.
- `tests/auth-browser/registration-workflow.spec.ts` : parcours navigateur du nouveau workflow.
- `docs/REGISTRATION_WORKFLOW.md` : ce rapport.

## Fichiers modifiés

- `src/app.tsx` : routes des dossiers et affectations.
- `src/app/Layout.tsx` : entrée d’affectation dans le menu administrateur.
- `src/lib/admissions.ts` : intégration des nouvelles demandes aux résumés existants.
- `src/lib/database.generated.ts`, `src/lib/types.ts` : champs du schéma et types applicatifs.
- `src/lib/utils.ts` : libellés de statuts et erreurs métier.
- `src/pages/Admin.tsx` : nouvelle liste, conservation des dossiers historiques, filière de classe.
- `src/pages/Auth.tsx` : raccordement du nouveau formulaire et retrait du choix de classe étudiant.
- `src/pages/Learning.tsx` : suivi de l’inscription dans l’espace étudiant.
- `src/pages/Personal.tsx` : libellés des notifications et lien administrateur vers le dossier.
- `src/styles.css` : adaptations limitées aux nouveaux éléments avec les variables existantes.
- `tests/database.mjs` : migrations du catalogue et scénarios SQL/RLS du workflow.
- `tests/unit/admissions.test.ts` : coexistence demande pédagogique/pack.
- `tests/auth-browser/student-whatsapp.spec.ts` : adaptation de la recette d’inscription et maintien des tests historiques.
- `tests/browser/enrollment.spec.ts`, `tests/browser/packs.spec.ts` : attentes adaptées au nouveau formulaire et à l’absence de faux backend.
- `README.md` : lien vers ce rapport.

## Vérifications

- `npm run typecheck` : réussi.
- `npm run build` : réussi ; avertissement Vite existant sur la taille de certains bundles.
- `npm test` : 20 tests unitaires réussis.
- `npm run test:sql` : 271 vérifications PostgreSQL/RLS réussies. Couverture de la création Auth atomique sans confirmation/session, catalogue invalide, isolation entre étudiants, interdictions professeur/anonyme, absence d’affectation à l’admission, impossibilité de contourner l’affectation par un pack depuis un nouveau compte incomplet, rejets motivés, double confirmation, capacité, accès par matière, restaurations, désactivations et transfert.
- `npm run test:auth:browser` : 11 scénarios réussis, dont 6 nouveaux parcours d’inscription/admission/affectation et la création sans session immédiate. Les réponses réseau sont isolées pour cette recette UI ; ces tests ne constituent pas une recette Auth hébergée.
- Réexécution isolée des tests `course-book`, `enrollment` et `packs` : 7/7 réussis.
- La suite générale Playwright a aussi validé les pages des trois rôles à 360, 390, 768, 1024 et 1440 px et les autres parcours existants. Les premiers échecs de lecteurs/packs/inscription ont été résolus et revérifiés isolément ; les sorties des suites concurrentes ont été séparées pour éviter les collisions de fichiers de trace.
- Contrôle axe WCAG 2 A/AA de l’affectation et de l’état sans backend réussi ; captures d’affectation à 390, 768 et 1440 px dans `/tmp/motafawiq-registration-assignment-*.png`.
- `git diff --check` : réussi.

## Points restants

- Une attente préexistante dans `tests/browser/hero-video.spec.ts` exige le chargement d’un seul MP4. La page d’accueil existante charge également `learning-connections-background.mp4`. Ce test reste en échec ; la page et ce test, hors du périmètre inscription/admission, n’ont pas été modifiés.
- Le parcours de création de compte hébergé reste à recetter. Aucun email réel, appel WhatsApp, stockage distant ou concurrence entre connexions PostgreSQL réelles n’a été présenté comme vérifié. Les notifications internes et les verrous transactionnels sont testés localement ; PGlite ne remplace pas une recette multi-session en production.
