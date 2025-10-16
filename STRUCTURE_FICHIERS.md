# Structure des fichiers - Sana-Care Infi As Pro

## 📁 Structure complète du projet

```
/app/
├── backend/                          # Backend FastAPI
│   ├── server.py                    # Application principale FastAPI
│   ├── .env                         # Variables d'environnement backend
│   └── requirements.txt             # Dépendances Python
│
├── frontend/                         # Frontend React
│   ├── public/                      # Assets statiques
│   ├── src/
│   │   ├── App.js                   # Composant principal + routing
│   │   ├── App.css                  # Styles globaux
│   │   ├── index.js                 # Point d'entrée React
│   │   ├── index.css                # Styles de base
│   │   │
│   │   ├── components/              # Composants réutilisables
│   │   │   ├── Layout.jsx           # Layout principal avec navbar
│   │   │   └── ui/                  # Composants Shadcn UI
│   │   │       ├── button.jsx
│   │   │       ├── card.jsx
│   │   │       ├── input.jsx
│   │   │       ├── label.jsx
│   │   │       ├── select.jsx
│   │   │       ├── dialog.jsx
│   │   │       ├── badge.jsx
│   │   │       ├── scroll-area.jsx
│   │   │       └── sonner.jsx
│   │   │
│   │   └── pages/                   # Pages de l'application
│   │       ├── Login.jsx            # Page de connexion
│   │       ├── Register.jsx         # Page d'inscription
│   │       ├── AdminDashboard.jsx   # Dashboard admin
│   │       ├── UserDashboard.jsx    # Dashboard professionnel
│   │       ├── Users.jsx            # Gestion utilisateurs
│   │       ├── Institutions.jsx     # Gestion établissements
│   │       ├── Schedules.jsx        # Gestion horaires
│   │       ├── Messages.jsx         # Messagerie temps réel
│   │       ├── Payslips.jsx         # Fiches de paie
│   │       ├── Teams.jsx            # Gestion équipes
│   │       ├── Exchanges.jsx        # Échanges de prestations
│   │       └── Notifications.jsx    # Centre de notifications
│   │
│   ├── package.json                 # Dépendances Node.js
│   ├── .env                         # Variables d'environnement frontend
│   ├── tailwind.config.js           # Configuration Tailwind
│   └── postcss.config.js            # Configuration PostCSS
│
├── uploads/                          # Dossier pour photos de profil
│
├── README.md                         # Documentation principale
├── GUIDE_UTILISATION.md             # Guide utilisateur
└── STRUCTURE_FICHIERS.md            # Ce fichier

```

## 📄 Description des fichiers principaux

### Backend

#### `/app/backend/server.py`
- **Rôle**: Application FastAPI complète
- **Contenu**:
  - Configuration MongoDB
  - Modèles Pydantic
  - Routes API (/api/*)
  - WebSocket Socket.IO
  - Authentification JWT
  - Upload de fichiers
  - Gestion emails (simulation)

#### `/app/backend/.env`
```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="sanacare_db"
JWT_SECRET="votre-secret-jwt"
CORS_ORIGINS="*"
```

#### `/app/backend/requirements.txt`
Dépendances principales :
- fastapi
- uvicorn
- motor (MongoDB async)
- python-socketio
- bcrypt
- pyjwt
- python-multipart
- Pillow
- aiofiles

### Frontend

#### `/app/frontend/src/App.js`
- **Rôle**: Composant racine
- **Contenu**:
  - Configuration React Router
  - Context d'authentification
  - Socket.IO client
  - Routes protégées
  - Gestion des toasts

#### `/app/frontend/src/App.css`
- **Rôle**: Styles globaux
- **Contenu**:
  - Variables CSS (couleurs or)
  - Classes utilitaires (btn-gold, glass-card)
  - Animations
  - Styles de scrollbar

#### `/app/frontend/src/components/Layout.jsx`
- **Rôle**: Layout avec navigation
- **Contenu**:
  - Navbar responsive
  - Menu mobile
  - Info utilisateur
  - Bouton déconnexion

#### Pages (/app/frontend/src/pages/)

**Login.jsx & Register.jsx**
- Formulaires d'authentification
- Validation
- Gestion erreurs
- Design élégant

**AdminDashboard.jsx**
- Statistiques admin
- Actions rapides
- Cartes de stats

**UserDashboard.jsx**
- Statistiques professionnelles
- Raccourcis vers fonctionnalités

**Users.jsx**
- Liste des utilisateurs
- Approbation/rejet
- Badges de statut

**Institutions.jsx**
- Grille d'établissements
- Formulaire de création (admin)
- Cartes avec infos

**Schedules.jsx**
- Gestion des horaires
- Formulaire de création
- Tarification

**Messages.jsx**
- Interface de chat
- Liste de conversations
- Messages temps réel

**Payslips.jsx**
- Liste des fiches de paie
- Génération (admin)
- Détail des services

**Teams.jsx**
- Liste des équipes
- Référents et membres
- Par établissement

**Exchanges.jsx**
- Demandes d'échange
- Accepter/refuser
- Historique

**Notifications.jsx**
- Centre de notifications
- Marquer comme lu
- Suppression

### Configuration

#### `/app/frontend/package.json`
Dépendances principales :
- react 19
- react-router-dom
- socket.io-client
- axios
- tailwindcss
- shadcn/ui components
- sonner (toasts)
- react-big-calendar

#### `/app/frontend/tailwind.config.js`
Configuration Tailwind CSS avec plugins :
- tailwindcss-animate
- Personnalisations de couleurs

### Assets

#### `/app/uploads/`
Dossier pour stocker les photos de profil uploadées.
Format: `{user_id}.{extension}`

## 🔑 Fichiers de configuration critiques

### Backend .env
```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="sanacare_db"
JWT_SECRET="secret-production-fort"
CORS_ORIGINS="https://votre-domaine.com"
```

### Frontend .env
```env
REACT_APP_BACKEND_URL=https://api.votre-domaine.com
```

## 📦 Collections MongoDB

Base de données: `sanacare_db`

Collections :
- **users** - Utilisateurs (admin, infirmiers, aides-soignants)
- **institutions** - Établissements de santé
- **schedules** - Horaires et disponibilités
- **messages** - Messages de chat
- **payslips** - Fiches de paie
- **notifications** - Notifications
- **teams** - Équipes
- **exchanges** - Échanges de prestations

## 🎨 Composants Shadcn UI disponibles

Dans `/app/frontend/src/components/ui/` :
- button
- card
- input
- label
- select
- dialog
- badge
- scroll-area
- sonner (toasts)
- avatar
- dropdown-menu
- separator
- tabs
- alert-dialog
- checkbox
- switch
- tooltip
- Et plus...

## 📝 Fichiers de documentation

- **README.md** - Documentation technique
- **GUIDE_UTILISATION.md** - Guide utilisateur
- **STRUCTURE_FICHIERS.md** - Ce fichier

## 🔧 Fichiers de build

- `/app/frontend/build/` - Build de production (après `yarn build`)
- `/app/frontend/node_modules/` - Dépendances installées
- `/root/.venv/` - Environnement virtuel Python

---

**Total des fichiers créés : 20+ fichiers**
**Lignes de code : ~5000+**
