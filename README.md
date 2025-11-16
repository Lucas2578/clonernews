
# Bienvenue
```
ClonerNews est une interface web minimaliste permettant de consulter en direct les contenus de l’API HackerNews (stories, jobs, polls).  
L’application charge les données progressivement, et affiche les informations détaillées de chaque publication.

Ce projet est écrit en Js, HTML et CSS.
```

# Architecture du projet
``` 
/services
    getDatas.js
    getDummie.js
    getItem.js
/utils
    variables.js
clonernews.html
clonernews.js
package.json
README.md
style.css
```

# Description des modules
```
``` 

# Fonctionnement du site
```
Au chargement, l'application récupère des stories depuis l'API HackerNews.

L'utilisateur peut filtrer par :

histoire

emploi

sondage

Les données sont chargées progressivement (pas tout d'un coup).

Un bouton « Charger plus » charge la suite.

En cliquant sur le titre d'un post, on ouvre sa fiche détaillée.

Si aucune donnée n'est trouvée après plusieurs tentatives :
=> un mannequin est affiché pour ne pas laisser la page vide.
```

# Utilisation
```
Ouvrez simplement le fichier :
clonernews.html
```

# Auteurs
```
Valentine Ladjyn
Oscar Hernandez-Jaussely
Lucas Dunis
William Forrest
Audrey Doublet
```