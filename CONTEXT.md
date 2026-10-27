# CONTEXT — Projet Sukima V2

Ce fichier sert de mémoire pour reprendre le projet à tout moment.
Si une nouvelle conversation commence, colle ce fichier en premier.

---

## ⚠️ RÈGLES D'OR POUR L'IA (À LIRE EN PREMIER)

1. **L'utilisateur (Raijin) est sur téléphone Android** et utilise GitHub mobile. Il n'est PAS développeur.
2. **TOUJOURS donner les fichiers COMPLETS** (pas de "cherche et remplace", pas de "modifie la ligne X"). S'il y a trop de lignes, découper en 2 ou 3 parties claires.
3. **Pas de React, pas de Node.js**. On garde le moteur actuel (Flask + JS Vanilla) qui est plus léger et plus rapide.
4. **Anonymat total** : Le nom de Raijin (ou Black-tempest) ne doit JAMAIS apparaître dans le code, le site ou le README. Le créateur officiel est **Void Studio**.
5. **Pas de panneau Admin manuel** : On a supprimé l'admin pour des raisons de sécurité. On misera sur l'automatisation (filtres anti-spam, modération auto) plus tard.
6. **Tutoiement, réponses courtes et directes**. Utiliser des emojis (🤜🤛, 🚀).
7. **Règle du HTML/CSS/JS** : Le HTML c'est l'afficheur, le CSS c'est le dessinateur. Toujours donner les deux si on change le design.

---

## 1. Vue d'ensemble

**Nom de l'app** : Sukima (隙間)
**Entreprise / Studio** : Void Studio
**Type** : Réseau social moderne (Mobile-first)
**Dépôt GitHub actuel (V2)** : Sukima-Prod (L'ancien repo `Sukima` est abandonné à cause de bugs de cache).
**URL de production** : https://sukima-pc1t.onrender.com (Render)

**Design System** :
- Thème : Sombre natif, dégradés Violet (#7c5cff) → Cyan (#00d9ff).
- Icônes : SVG minimalist (pas d'emojis pour les boutons de navigation).
- Animations : Pulse glow sur le logo Void, texte flottant, transitions fluides.
- Le nom "Sukiま" (avec le hiragana) est gardé sur le login, mais "Sukima" en entier dans l'app.
- Typographie : Inter (fallback système).

---

## 2. Stack Technique

- **Backend** : Python 3.11.11, Flask 3.0.3, Flask-Cors 4.0.1.
- **Base de données** : Turso (via libsql-experimental).
- **Frontend** : HTML5, CSS3, JavaScript Vanilla (pur).
- **Hébergement** : Render (Plan gratuit, Frankfurt).
- **Stockage médias** : imgbb.com.
- **Bot** : Telegram Bot (pour la vérification des numéros).

---

## 3. Variables d'Environnement Render

À configurer dans Render → Environment :

| KEY | DESCRIPTION |
|-----|-------------|
| PYTHON_VERSION | 3.11.11 |
| SUKIMA_SECRET | Clé secrète de l'app |
| TURSO_URL | URL de la base (ex: libsql://sukima...turso.io) |
| TURSO_TOKEN | Token Turso (généré depuis le dashboard) |
| IMGBB_KEY | Clé pour uploader les images (dd09b67ae679b946f8e589d7f770f537) |
| MAIL_EMAIL | Gmail pro dédié à Sukima |
| MAIL_PASSWORD | Mot de passe d'application Gmail (16 lettres) |
| TELEGRAM_BOT_NAME | Nom du bot (ex: SukimaSecurityBot) |
| TELEGRAM_BOT_TOKEN | Token donné par BotFather |

---

## 4. Structure du projet (V2)

Note : Seuls les fichiers de l'Étape 1 (Auth) sont présents pour l'instant.

- Sukima-Prod/
  - backend/
    - app.py (Point d'entrée Flask)
    - auth.py (Login, Register, OTP, Telegram Link)
    - database.py (Connexion Turso + requêtes)
    - mailer.py (Envoi des codes par Gmail SMTP)
    - utils.py (Helpers : hash, tokens)
  - templates/
    - base.html (Layout global)
    - auth.html (Page Login/Register avec OTP et Date de naissance)
  - static/
    - css/
      - base.css (Variables et reset)
      - auth.css (Design du login/register)
    - js/
      - app.js (Requêtes de base)
      - auth.js (Logique login, calcul d'âge, bascule email/tel)
  - requirements.txt
  - README.md (Design pro, badges, animations SVG)
  - CONTEXT.md (Ce fichier)

---

## 5. Le Système d'Authentification (Étape 1 - Fait)

- **Connexion / Inscription** sur la même page avec onglets animés.
- **Champ intelligent** : L'utilisateur choisit entre "Email" et "Téléphone". 
  - Email → Code envoyé par Gmail.
  - Téléphone → Code envoyé par le Bot Telegram (après partage du contact).
- **Date de naissance** : L'utilisateur choisit Jour/Mois/Année. L'âge est calculé automatiquement (blocage si < 13 ans).
- **Sécurité OTP** : Aucun compte ne peut être créé sans le code à 6 caractères.
- **Suppression de compte** : Route DELETE /api/auth/delete existante pour supprimer un compte de Turso.
- **Protection contre les doublons** : Username, Email et Téléphone sont uniques.

---

## 6. Base de données Turso (Tables actuelles)

- users : id, username, email, phone, phone_verified, age, password_hash, display_name, created_at.
- sessions : token, user_id, created_at, expires_at.
- pending_verifications : id, contact, code, expires_at.

---

## 7. PROCHAINE ÉTAPE : Le Feed (Page d'accueil)

Une fois la connexion validée à 100% :
1. Créer templates/feed.html (le fil d'actualité).
2. Créer static/js/feed.js (chargement des posts).
3. Créer backend/posts.py (API pour créer/liker/commenter les posts).
4. Créer la Topbar et la BottomNav (avec les icônes SVG).

---

## 8. TO-DO LIST (Ce qu'il reste à faire)

1. 📝 Publications (Texte + Images via ImgBB).
2. 💬 Messagerie instantanée (WebSocket).
3. 👥 Groupes (Création, rôles, chat de groupe, bouton "Ajouter au groupe").
4. 👤 Profils (Amis, Followers, demandes d'amis avec notifs Accepter/Refuser).
5. ⭐ Stories (Visibles uniquement par les amis).
6. 🛡️ Modération automatique (Fichier de mots interdits, anti-spam, signalements).
7. 🌍 Langues et 📧 Récupération de mot de passe par email.
8. 📄 Création de Pages.
9. 📱 APK final via Capacitor (fichiers embarqués, permissions natives).

---
Dernière mise à jour : 27 octobre 2026 — Version 2.0
