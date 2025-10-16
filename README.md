# Sana-Care Infi As Pro 🏥

Application complète de gestion pour professionnels de santé (infirmiers et aides-soignants).

## 🌟 Fonctionnalités

### 👤 Gestion des utilisateurs
- ✅ Inscription avec validation admin
- ✅ Système d'approbation/rejet
- ✅ Profils avec photos
- ✅ Rôles: Admin, Infirmier, Aide-soignant

### 💬 Messagerie temps réel
- ✅ Chat en temps réel avec Socket.IO
- ✅ Conversations entre professionnels
- ✅ Notifications instantanées

### 📅 Gestion des horaires
- ✅ Créer des disponibilités
- ✅ Gestion par établissement
- ✅ Tarification avec coûts de déplacement
- ✅ Statuts: Disponible, Réservé, Complété, Annulé

### 🏥 Gestion des établissements
- ✅ CRUD complet (Admin)
- ✅ Types: Hôpital, Clinique, EHPAD, etc.
- ✅ Informations de contact

### 💰 Fiches de paie automatisées
- ✅ Calcul automatique des heures
- ✅ Commission 7% déduite
- ✅ Détail des services par période
- ✅ Génération par période (Admin)

### 🔔 Système de notifications
- ✅ Notifications en temps réel
- ✅ Types: Approbations, Messages, Horaires, Échanges
- ✅ Marquer comme lu
- ✅ Suppression des notifications lues

### 👨‍💼 Gestion d'équipes
- ✅ Création d'équipes
- ✅ Désignation de référents
- ✅ Attribution par établissement

### 🔄 Échange de prestations
- ✅ Demandes d'échange entre professionnels
- ✅ Acceptation/refus
- ✅ Historique des échanges

### 📊 Dashboard avec statistiques
- **Admin**: Total utilisateurs, approbations en attente, établissements, revenus
- **Professionnels**: Horaires, services complétés, messages, notifications

## 🛠 Stack Technique

### Backend
- **Framework**: FastAPI (Python)
- **Base de données**: MongoDB
- **WebSocket**: Socket.IO (python-socketio)
- **Auth**: JWT
- **Sécurité**: bcrypt pour hashage de mots de passe
- **Upload**: python-multipart + Pillow

### Frontend
- **Framework**: React 18
- **Routing**: React Router
- **UI Components**: Shadcn UI
- **Styling**: Tailwind CSS
- **WebSocket Client**: socket.io-client
- **HTTP Client**: Axios
- **Notifications**: Sonner
- **Calendrier**: react-big-calendar

### Design
- **Palette**: Or (#D4AF37, #FFD700) + Blanc + Nuances ambrées
- **Typographies**: 
  - Titres: Playfair Display
  - Texte: Inter
- **Effets**: Glass-morphism, Transitions douces
- **Composants**: Shadcn UI

## 👥 Compte Admin par défaut

**Email**: `admin@sanacare.fr`  
**Mot de passe**: `admin123`

⚠️ **Important**: Changez ces identifiants en production !

## 📱 Routes API Principales

- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/users` - Liste des utilisateurs
- `POST /api/institutions` - Créer établissement
- `GET /api/schedules` - Horaires
- `POST /api/messages` - Envoyer message
- `POST /api/payslips/generate` - Générer fiche de paie
- `GET /api/dashboard/stats` - Statistiques

## 🚀 Utilisation

1. Connectez-vous avec le compte admin
2. Créez des établissements de santé
3. Approuvez les inscriptions de professionnels
4. Les professionnels peuvent créer leurs horaires
5. Messagerie temps réel entre collègues
6. Génération automatique des fiches de paie

## 📄 License

© 2025 Sana-Care Infi As Pro - Tous droits réservés

---

**Développé avec ❤️ sur Emergent.sh**
