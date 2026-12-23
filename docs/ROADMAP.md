# Closet Manager — Roadmap

> Document vivant du projet. Dernière mise à jour : 2026-12-23.
>
> **Source de vérité :** les lots déclarés « terminés » correspondent aux fonctionnalités présentes dans les PR fusionnées dans `dev`. Une fusion ne prouve pas, à elle seule, la validation complète en conditions réelles. Les vérifications et limites connues sont signalées séparément.
>
> **Branche d'intégration :** `dev`. **Branche de référence stable :** `main` (ne pas supposer qu'elle contient les derniers lots).

## Vision

Créer une application web personnelle de gestion de garde-robe : chaque utilisateur dispose de placards virtuels contenant des vêtements, peut constituer des tenues (`outfits`), puis rechercher et retrouver vêtements et tenues à l'aide de catégories, tags et filtres.

Le projet progresse par fonctionnalités utilisables, avec une préférence pour des lots petits, vérifiables et adaptés aux séances de cours.

## Objectif pédagogique

Projet réalisé avec une élève ayant débuté sans connaissance préalable de TypeScript ou de la gestion de projet. L'enseignant prépare une fonctionnalité avant le cours, puis la reconstruit ou l'explique avec elle.

Objectifs progressifs :
- TypeScript, fonctions, objets, types, modules et asynchronisme ;
- React : composants, props, état, formulaires, contexte et appels HTTP ;
- Express, API REST, codes HTTP et validation avec Zod ;
- PostgreSQL, modèle conceptuel de données, relations et requêtes SQL ;
- authentification JWT, cookies et autorisation par propriétaire des données ;
- Git, branches, PR, revues, petites itérations et documentation ;
- conception d'interface avec Material UI, accessibilité et ergonomie.

**Contrainte pédagogique :** privilégier une architecture lisible et cohérente plutôt qu'une sophistication prématurée. Les décisions UI sont prises avec l'élève ; Material UI (MUI) est son choix.

## Architecture actuelle

- **Frontend :** React, TypeScript, Vite, Axios, `AuthProvider` et contexte de notifications. Material UI, Emotion, Roboto, thème global et AppLayout installés ; Login/Register/Profile et confirmation de suppression migrés vers MUI ; notifications typées via Alert.
- **Backend :** Node.js, Express 5, TypeScript, Zod, PostgreSQL (`pg`), architecture routes → controllers → services → repositories, mappers SQL/API et gestion centralisée des erreurs via `AppError`.
- **Authentification :** register/login/logout, bcrypt, JWT en cookie HTTP-only, `checkAuth()`, routes `/users/me`. La restauration de session frontend repose sur `GET /users/me`.
- **Données :** `app_user`, `closet`, `clothing_item`, `clothing_category`, `tag`, `outfit`, photos et tables d'association. MCD : [MCD](./MCD.svg) et [source Mocodo](./mocodo.md). Initialisation et jeu de données : `backend/db/init.sql` et `backend/db/seed.sql`.
- **Environnement :** Docker Compose local pour la base ; instructions dans [database-local-setup.md](./database-local-setup.md).
- **Documentation API :** [docs/api/routes](./api/routes).

### Décisions de conception

- Les placards appartiennent à un utilisateur (`closet.user_id`) ; `userId` est déduit du JWT et non accepté depuis le corps de la requête.
- Les requêtes SQL ciblant un placard par ID filtrent aussi sur `user_id`. Un placard absent ou appartenant à un autre utilisateur donne `404`.
- Le nom d'un placard est unique **par utilisateur**, conformément à `UNIQUE (user_id, name)` ; doublon → `409`.
- Les types exposés au frontend utilisent camelCase ; les lignes PostgreSQL utilisent snake_case, converti par un mapper.
- L'ancien CRUD `/clothes` conserve temporairement un repository **en mémoire** : il n'est pas le CRUD PostgreSQL définitif de `clothing_item`.
- Le choix MUI porte d'abord sur la présentation. Éviter de réécrire les services d'authentification ou les contrats API pour un simple changement de composants visuels.

## Lots et avancement

| Lot | État | Livrable / objectif | Référence |
| --- | --- | --- | --- |
| 0 — Prototype frontend | ✅ Fusionné | Formulaire de vêtement et premiers composants React | PR [#1](https://github.com/louis-stintzy/crz-project/pull/1), [#2](https://github.com/louis-stintzy/crz-project/pull/2) |
| 1 — Initialisation backend et données | ✅ Fusionné | Express/TypeScript et base PostgreSQL, MCD, seed | PR [#3](https://github.com/louis-stintzy/crz-project/pull/3), [#4](https://github.com/louis-stintzy/crz-project/pull/4) |
| 2 — CRUD utilisateur backend | ✅ Fusionné | Repository, service, controller et API `app_user` | PR [#6](https://github.com/louis-stintzy/crz-project/pull/6) |
| 3 — Authentification JWT backend | ✅ Fusionné | Inscription, connexion, déconnexion, cookie JWT, `checkAuth` | PR [#8](https://github.com/louis-stintzy/crz-project/pull/8) |
| 4 — Authentification frontend et profil | ✅ Fusionné | AuthProvider, Login/Register, `/users/me`, édition/suppression profil | PR [#10](https://github.com/louis-stintzy/crz-project/pull/10), [#13](https://github.com/louis-stintzy/crz-project/pull/13) |
| 5 — CRUD Closet backend | ✅ Fusionné | Routes, Zod, SQL PostgreSQL, contrôles de propriété, mapper, documentation | PR [#14](https://github.com/louis-stintzy/crz-project/pull/14) |
| 6A — MUI : fondations | ✅ Fusionné | MUI/Emotion, police Roboto, ThemeProvider, CssBaseline et AppLayout | PR [#15](https://github.com/louis-stintzy/crz-project/pull/15) |
| 6B — MUI : compte utilisateur | ✅ Fusionné | Login/Register/Profile, confirmation de suppression et Alert typées ; flux API préservés | PR [#16](https://github.com/louis-stintzy/crz-project/pull/16) |
| 6C — MUI : gestion des placards | ✅ Fusionné | Liste, création, édition, suppression confirmée ; vérifications navigateur rapportées, sans preuve exhaustive des scénarios E2E/cascade SQL | PR [#17](https://github.com/louis-stintzy/crz-project/pull/17) |
| 6D — Upload : photo de profil | 🔧 En cours (backend 6D.2–6D.3 implémenté sur branche ; frontend 6D.4 prochain) | S3 privé, clé persistée en SQL, URL présignée renouvelable, upload sécurisé et avatar disponible dans l'application | `feat/profile-picture-upload` — [architecture](./profile-picture-architecture.md) |
| 6E — MUI : harmonisation UI | Prévu | Navigation, états chargement/erreur/vide, responsive et cohérence visuelle | Branche à définir |
| 7 — CRUD Clothing Item backend | Reporté | Remplacer le prototype en mémoire par le modèle SQL réel avec ownership hérité du placard | Branche à définir |
| 8 — Clothing Item frontend | Prévu | Lister, ajouter, modifier, supprimer les vêtements d'un placard | Branche à définir |
| 9 — Tags, catégories, recherche | Prévu | Gestion et filtrage des vêtements/tenues | À préciser |
| 10 — Outfits | Prévu | Créer des tenues à partir des vêtements, les afficher et les retrouver | À préciser |
| 11 — Images des vêtements | Prévu | Réutiliser l'upload du profil pour clothing_picture : plusieurs images, couverture et suppression | À préciser |
| 12 — Finition et déploiement | Exploratoire | Tests renforcés, UX, sécurité et déploiement VPS | À préciser |

Les sous-lots 6A à 6E sont des étapes pédagogiques distinctes : les travaux UI encadrent un lot autonome consacré au stockage des images. Le lot 7 est délibérément reporté pour privilégier le frontend.

## Prochaine action concrète

**Lot 6D.4 — Frontend : intégration de la photo de profil et avatar global**, sur `feat/profile-picture-upload` (travail non encore fusionné dans `dev`). Le backend S3 et les endpoints de photos sont implémentés sur la branche ; les vérifications E2E complètes restent prévues pour 6D.5.

La PR [#17](https://github.com/louis-stintzy/crz-project/pull/17) a été fusionnée dans `dev` le 25 novembre 2026 (commit de fusion `a66a327`). Le lot 6C contient désormais GET/POST/PATCH/DELETE côté React/MUI et l'intercepteur Axios stabilisé. Les tests complets de suppression en cascade et de contrôle d'accès sur deux comptes ne sont pas réputés acquis sans rapport de test explicite.

**Décisions 6D.1 validées par l'utilisateur :** Amazon S3, objets privés, consultation via URL présignées, périmètre limité à la photo de profil. Redis n'est pas retenu. Le code devra permettre un avatar **visible en permanence** dans l'interface connectée (en-tête/AppLayout), ouvrant à terme un menu de compte ; il ne sera donc pas limité à `ProfilePage`. Document de référence : [profile-picture-architecture.md](./profile-picture-architecture.md).

Découpage et critères de validation :
1. **6D.1 — Architecture et stockage (réalisé sur branche) :** bucket S3 privé `crz-pictures-756790789735-eu-west-3-an`, politique IAM `CRZS3PicturesPolicy`, profil local AWS CLI `crz-dev`, décisions et documentation d'architecture.
2. **6D.2 — Backend : upload initial (implémenté sur branche, test manuel positif) :** `POST /users/me/picture` avec `checkAuth()`, Multer (5 Mo), Sharp → WebP, S3 `PutObject`, migration `picture_key` appliquée à la base locale, persistance PostgreSQL. Vérifications négatives et E2E exhaustives en 6D.5.
3. **6D.3 — Backend : lecture et cycle de vie (implémenté sur branche, vérifications finales reportées) :** `GET /users/me/picture-url` (URL présignée 15 min), remplacement, `DELETE /users/me/picture`, nettoyage best effort S3 après remplacement, retrait de photo ou suppression de compte ; mise à jour SQL conditionnelle. Cas d'erreurs partielles et récupérations durables suivis dans [issue #18](https://github.com/louis-stintzy/crz-project/issues/18).
4. **6D.4 — Frontend : photo et avatar global (prochain travail) :** services HTTP typés (GET URL / POST multipart / DELETE), sélection/aperçu/upload/suppression dans `ProfilePage`, avatar global dans l'interface connectée, état partagé par session, rafraîchissement avant expiration et à la reprise, invalidation après upload/suppression/logout, fallback initiales. Conserver temporairement `pictureUrl` côté backend tant que l'ancien formulaire frontend n'est pas remplacé ; retirer ensuite ce champ des DTO, schémas, mapper et colonnes SQL par migration dédiée.
5. **6D.5 — Validation et finition :** tests HTTP/endpoints avec frontend (401/403/404/409/413, types et tailles invalides, remplacement/suppression de photo et de compte, URL expirée, multi-comptes, retour d'onglet, cohérence S3/SQL), traitement adapté des erreurs partielles (messages HTTP ciblés, journalisation, cas S3/SQL), build/lint, documentation API/architecture et review Codex avant PR. Nettoyage durable des objets orphelins : [issue #18](https://github.com/louis-stintzy/crz-project/issues/18), obligatoire avant déploiement public mais non bloquant pour 6D.4.

**Périmètre strict :** ne pas développer encore `clothing_picture`, les tenues, un cache Redis ou une infrastructure de tâches. Le formulaire actuel accepte toujours l'ancienne URL `pictureUrl` : retrait coordonné pendant/après 6D.4, puis migration SQL supprimant `picture_url` une fois les anciennes données traitées. Ne pas supprimer ce champ avant d'avoir mis à jour le frontend.

## Vérifications et dette technique

- **Lot 5 / 6C :** build backend du 2026-11-10 et PR #14 ; PR #17 fusionnée. Ne pas confondre tests manuels rapportés et couverture E2E automatisée ou validation explicite de la cascade SQL et des accès multi-utilisateurs.
- **Backend lint :** `npm run check` échoue actuellement sur quatre `await` inutiles dans `backend/src/repositories/clothes.repository.ts` (prototype en mémoire). Corriger ces expressions lors d'un petit correctif indépendant ; ne pas ignorer durablement l'échec de la commande globale.
- **CRUD /clothes :** en mémoire et fondé sur un ancien modèle (`type`, `style`, `isFavorite`) non aligné avec `clothing_item` SQL. À remplacer lors du lot 7, sans l'utiliser comme vraie persistance.
- **Authorization admin :** les routes `/users` et `/users/:id` sont authentifiées mais pas encore restreintes à un rôle admin ; sécuriser avant exposition publique.
- **Conflits PostgreSQL :** traiter de manière homogène les violations `23505` pour email/pseudo, y compris en accès concurrent.
- **Session / sécurité :** revoir les options de cookie, CORS, CSRF et la politique de renouvellement des tokens avant déploiement. Ne pas interpréter le fonctionnement local comme une garantie de sécurité en production.
- **Nettoyage S3 / erreurs partielles :** les photos de profil sont nettoyées en best effort lors des remplacements, suppressions de photo et suppressions de compte. Les échecs S3 après succès SQL peuvent laisser des objets orphelins ; [issue #18](https://github.com/louis-stintzy/crz-project/issues/18) suit le mécanisme de reprise, la réconciliation et les tests de panne, à traiter avant tout déploiement public. Revoir aussi la sémantique des erreurs 4xx/5xx pendant 6D.5.
- **Suppression en cascade :** confirmation UI implémentée ; la cascade SQL supprime des lignes en base mais jamais les objets S3. Pour les futures images de vêtements, ajouter un nettoyage dédié ; ne pas supposer que la cascade SQL suffit.
- **Frontend :** les formulaires MUI du compte et les Alert sont fusionnés via PR #16 ; une navigation par routes pourra être envisagée plus tard à la place des booléens de vues dans `App.tsx`.
- **Vite :** exclure `.vite/` du suivi Git (cache local de préoptimisation des dépendances).
- **Tests :** pas encore de suite automatisée significative pour ce backend ; prévoir progressivement tests de services/API et vérifications de non-régression.

## Points à préciser plus tard

- Direction artistique définitive : couleurs, typographie, choix clair/sombre, identité du projet, et degré de personnalisation par l'élève.
- Règles fonctionnelles des placards : nombre maximal, placard par défaut, comportement si le dernier placard est supprimé.
- Catalogues de catégories et sous-catégories ; tags personnalisés et filtrage.
- Données d'une tenue : sélection de plusieurs vêtements, recherche, multi-placards.
- Upload photo de profil : bucket privé, droits IAM, clé persistée et URL présignée implémentés sur la branche 6D ; restent l'avatar global/renouvellement frontend, le retrait de `pictureUrl`, les tests d'erreurs et la stratégie de nettoyage durable (issue #18).
- Réutilisation ultérieure de cette logique pour les photos de vêtements et les couvertures.
- Stratégie de tests et éventuel déploiement public.

## Convention de mise à jour

Après chaque PR fusionnée dans `dev` :
1. Mettre à jour l'état du lot et ajouter la référence de PR.
2. Distinguer ce qui est **fusionné**, **testé réellement**, **en cours** ou **reporté**.
3. Actualiser la prochaine action concrète et ses critères de validation.
4. Reporter explicitement la dette technique et les décisions qui influencent les cours suivants.

Cette roadmap est un plan de travail vivant. Le code, les résultats de tests et les PR sont les preuves de l'implémentation effective. Ne pas marquer un lot « testé E2E » si seuls le build ou la review ont été réalisés.
