# ClonerNews 📰

Un client web moderne et réactif pour parcourir Hacker News en temps réel, avec mises à jour automatiques et notifications.

## ✨ Fonctionnalités

- **Affichage des posts** : Stories, Jobs et Polls de Hacker News
- **Mises à jour en temps réel** : Détection automatique des nouveaux posts et commentaires (refresh toutes les 5 secondes)
- **Panneau de notifications** : Notifications visuelles pour les nouveaux posts, commentaires et changements de score
- **Pagination** : Chargement progressif avec bouton "Charger plus"
- **Détails des posts** : Affichage complet avec commentaires triés par date, options de poll et scores
- **Design responsive** : Interface adaptée mobile et desktop
- **Filtres par type** : Basculez facilement entre stories, jobs et polls

## 🚀 Démarrage rapide

```bash
# Cloner le repo
git clone https://github.com/votre-username/clonernews.git
cd clonernews

# Ouvrir index.html dans votre navigateur
# ou utiliser un serveur local
python -m http.server 8000
```

Accédez à `http://localhost:8000` dans votre navigateur.

## 🏗️ Structure du projet

```
clonernews/
├── index.html              # Page principale
├── style.css               # Styles de l'application
├── clonernews.js          # Point d'entrée principal
├── services/
│   ├── getDatas.js        # Récupération des données API
│   ├── getItem.js         # Gestion des items individuels
│   ├── getComments.js     # Récupération et tri des commentaires
│   ├── getDummie.js       # Données factices de fallback
│   ├── display.js         # Affichage des posts et détails
│   └── liveData.js        # Système de mise à jour en temps réel
└── utils/
    ├── variables.js       # Configuration et URLs de l'API
    └── state.js           # Gestion de l'état global
```

## 🔧 Fonctionnement technique

### Système de mise à jour en temps réel

Le module `liveData.js` vérifie périodiquement :
- **Nouveaux posts** : Détecte les posts récents non présents dans la liste
- **Nouveaux commentaires** : Surveille l'augmentation du nombre de commentaires
- **Changements de score** : Notifie les variations de popularité

Les notifications apparaissent dans un panneau dédié avec icônes distinctives :
- 🆕 Nouveau post
- 💬 Nouveaux commentaires
- ⬆️ Changement de score
- ✏️ Mise à jour du post

### Gestion des données

- **Pagination intelligente** : Récupération par lots de 10 items
- **Fallback automatique** : Affichage de données d'exemple si aucun item du type demandé n'est trouvé après 5 tentatives
- **Cache local** : État global (`state.js`) pour éviter les requêtes redondantes

### API utilisée

L'application utilise l'[API officielle de Hacker News](https://github.com/HackerNews/API) :
- `/v0/newstories` : Dernières stories
- `/v0/jobstories` : Offres d'emploi
- `/v0/item/[id]` : Détails d'un item
- `/v0/updates` : Changements récents

## 🎨 Personnalisation

Les variables CSS dans `:root` permettent de personnaliser facilement les couleurs :

```css
--primary-color: #6b7c93;
--bg-main: #fafbfc;
--text-dark: #2d3748;
/* ... */
```

## 🛠️ Technologies

- **Vanilla JavaScript** (ES6 modules)
- **CSS3** (variables CSS, flexbox, animations)
- **Fetch API** pour les requêtes
- **Hacker News API**

## 👥 Auteurs
- Audrey Doublet (@audoublet)
- Lucas Dunis (@ldunis)
- Oscar Hernandez (@ohernand)
- Valentine Ladjyn (@vladjyn)
- William Forrest (@wforrest)
