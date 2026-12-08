# 🚸 Mon Permis Piéton

Un jeu pour apprendre aux enfants (dès 6-7 ans) à être de bons piétons, inspiré de l'examen du code de la route.

**Jouer :** https://flofrad.github.io/code-pieton/

## Ce qu'on peut faire

- 📚 **Réviser par thème** : 6 thèmes (trottoir, traverser, feux, panneaux, se faire voir, pièges), avec des leçons illustrées puis un quiz corrigé tout de suite. Jusqu'à 3 ⭐ par thème.
- 📝 **Examen** : 20 questions comme au code de la route, chrono de 30 s par question (désactivable), correction à la fin. 16/20 pour obtenir le permis et un **diplôme imprimable**.
- 🎮 **Jeux à points** :
  - ⚡ **Défi chrono** : un maximum de bonnes réponses en 60 s, avec bonus ×2 / ×3.
  - 🦓 **Traverse la rue** : regarder gauche-droite-gauche, attendre le bonhomme vert et les voitures arrêtées.
  - 🧠 **Mémo des panneaux** : associer chaque panneau à son nom.
- 🏅 **Badges, niveaux et records**.
- 🔊 **Lecture à voix haute** des questions (pour les enfants qui lisent encore peu).

La progression est enregistrée dans le navigateur (localStorage), rien n'est envoyé sur internet.

## Technique

Site statique (HTML, CSS, JavaScript), sans dépendance ni étape de construction. Les illustrations sont dessinées en SVG par le code.

Pour jouer en local : ouvrir `index.html` dans un navigateur.

## Mise en ligne avec GitHub Pages

Settings → Pages → Source : **Deploy from a branch** → Branch : `main`, dossier `/ (root)` → Save.
