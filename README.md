# Video Downloader 🎥

Application moderne pour télécharger des vidéos depuis YouTube, TikTok et Instagram.

## Fonctionnalités ✨

- 📥 Téléchargement depuis YouTube, TikTok, Instagram
- 🌐 Interface multilingue (FR/EN/JP/AR)
- 👁️ Prévisualisation avant téléchargement
- 📊 Barre de progression en temps réel
- 🚀 Jusqu'à 10 téléchargements simultanés
- 🎨 Interface moderne et intuitive
- 🐳 Containerisé avec Docker

## Installation 🚀

### Prérequis

- Docker Desktop installé et lancé ([Télécharger Docker](https://www.docker.com/products/docker-desktop/))
- Ports 3000 (frontend) et 8000 (backend) disponibles
- Connexion internet pour télécharger les images Docker

### Démarrage rapide

1. **Ouvrir un terminal** (PowerShell sur Windows, Terminal sur Mac/Linux)

2. **Naviguer vers le dossier du projet**:
```bash
cd D:\Saas\Playground\YoutubeDL
```

3. **Lancer l'application**:
```bash
docker-compose up -d
```

4. **Vérifier que tout fonctionne**:
```bash
docker-compose ps
```
Vous devriez voir deux conteneurs "Up" (backend et frontend).

5. **Accéder à l'application**:
```
http://localhost:3000
```

### Commandes utiles

#### Démarrer l'application
```bash
docker-compose up -d
```
Le flag `-d` lance les conteneurs en arrière-plan.

#### Arrêter l'application
```bash
docker-compose down
```

#### Voir les logs
```bash
# Tous les logs
docker-compose logs

# Logs du backend uniquement
docker-compose logs backend

# Logs en temps réel
docker-compose logs -f
```

#### Redémarrer après modification
```bash
docker-compose restart
```

#### Rebuild complet (si modifications du code)
```bash
docker-compose down
docker-compose up --build -d
```

## Architecture 🏗️

### Backend (Python/FastAPI)
- FastAPI pour l'API REST
- yt-dlp pour le téléchargement
- Support asynchrone pour les téléchargements multiples

### Frontend (React)
- Material-UI pour le design
- i18next pour l'internationalisation
- Axios pour les requêtes API

## Utilisation 📱

### Téléchargement simple
1. **Coller l'URL** de la vidéo dans le champ
2. **Obtenir les infos** pour voir la vignette et les détails
3. **Télécharger** pour lancer le téléchargement

### Téléchargement multiple avec preview progressive
1. **Coller plusieurs URLs** séparées par des **points-virgules** (`;`)
   - Exemple : `https://youtube.com/watch?v=abc123;https://tiktok.com/@user/video/456;https://instagram.com/reel/789`
2. **Cliquer sur "Obtenir les infos"** pour lancer la preview progressive
   - ⏳ Chargement une par une avec barre de progression
   - ❌ Possibilité d'annuler à tout moment
   - 🖼️ Aperçu avec vignettes, titres et durées
3. **Télécharger au choix** :
   - "Télécharger tout" : Toutes les vidéos valides
   - Bouton individuel par vidéo
   - Les erreurs sont affichées clairement

### Suivi
4. Suivre la progression dans la file d'attente
5. Les fichiers sont automatiquement téléchargés une fois terminés

## Configuration ⚙️

Les vidéos sont stockées dans le dossier `downloads/` du projet.

Pour modifier le nombre max de téléchargements simultanés (actuellement 10), éditer `MAX_CONCURRENT_DOWNLOADS` dans `backend/main.py` et mettre à jour les vérifications dans le frontend.

## Dépannage 🔧

### Problème : Build Docker très lent (>10 minutes)

**Solutions**:
1. **Vérifier que Docker Desktop est bien lancé**
2. **Nettoyer le cache Docker**:
```bash
docker system prune -a
```
3. **Builder les images séparément** pour identifier le problème:
```bash
# Backend
cd backend
docker build -t youtubedl-backend .

# Frontend  
cd frontend
docker build -t youtubedl-frontend .
```

### Problème : Ports déjà utilisés

**Erreur**: "bind: address already in use"

**Solution**: Modifier les ports dans `docker-compose.yml`:
```yaml
services:
  backend:
    ports:
      - "8001:8000"  # Changer 8000 en 8001
  frontend:
    ports:
      - "3001:3000"  # Changer 3000 en 3001
```

### Problème : Téléchargement échoue

**Causes possibles**:
- URL non supportée
- Vidéo privée ou géo-bloquée
- Connexion internet instable

**Solution**: Vérifier les logs du backend:
```bash
docker-compose logs backend
```

### Problème : Interface en anglais par défaut

**Solution**: Cliquer sur le sélecteur de langue en haut à droite et choisir "Français".

### Problème : Fichiers téléchargés introuvables

Les fichiers sont stockés dans le conteneur Docker. Pour les récupérer:
1. Ils sont automatiquement téléchargés dans votre navigateur
2. Ou copiez-les depuis le conteneur:
```bash
docker cp youtubedl-backend-1:/app/downloads/. ./downloads/
```

## Optimisations Docker 🚀

### Fichiers d'optimisation inclus

Le projet inclut des fichiers `.dockerignore` pour accélérer les builds:
- `backend/.dockerignore` : Ignore les fichiers Python inutiles
- `frontend/.dockerignore` : Ignore node_modules et build

### Build plus rapide

Pour des builds plus rapides après la première fois:
```bash
# Utiliser le cache Docker
docker-compose build

# Ou simplement
docker-compose up -d
```

## Développement 💻

### Backend seul (sans Docker)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend seul (sans Docker)
```bash
cd frontend
npm install
npm start
```

### Variables d'environnement

Pour changer l'URL de l'API (frontend):
```bash
REACT_APP_API_URL=http://localhost:8000 npm start
```

## Structure du projet 📁

```
YoutubeDL/
├── backend/
│   ├── main.py           # API FastAPI
│   ├── requirements.txt   # Dépendances Python
│   ├── Dockerfile        
│   └── .dockerignore     
├── frontend/
│   ├── src/
│   │   ├── App.js        # Composant principal React
│   │   └── i18n.js       # Configuration multilingue
│   ├── package.json      
│   ├── Dockerfile        
│   └── .dockerignore     
├── docker-compose.yml     # Orchestration des services
├── downloads/            # Dossier des vidéos (créé automatiquement)
└── README.md            
```

## Notes légales ⚖️

- Respectez les droits d'auteur et les conditions d'utilisation des plateformes
- Usage personnel uniquement
- Ne téléchargez que du contenu pour lequel vous avez les droits