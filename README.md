# 🇲🇦 BTP Manager Maroc - ERP de Gestion de Chantiers & Marchés Publics

Une solution SaaS complète dédiée aux professionnels du BTP au Maroc (Entreprises Générales et Maîtres d'Ouvrage). Cette application permet de piloter la rentabilité des chantiers, de gérer les marchés publics et d'automatiser le suivi technique et financier.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-Proprietary-red.svg)
![Stack](https://img.shields.io/badge/stack-React%20%7C%20TypeScript%20%7C%20Vite%20%7C%20Tailwind-green.svg)

---

## 🚀 Fonctionnalités Clés

### 1. 🏗️ Pilotage & Rentabilité (Siège)
*   **Tableau de Bord DG** : Vue consolidée multi-chantiers.
*   **Suivi de Marge** : Calcul en temps réel (CA Facturé - Dépenses Réelles).
*   **Portefeuille Marchés** : Suivi des marchés en cours, suspendus ou réceptionnés.

### 2. 📐 Gestion Technique (Chantier)
*   **BPU (Bordereau des Prix Unitaires)** : Import Excel, gestion des prix et quantités marché.
*   **Métré & Avant-Métré** : Saisie détaillée des mesures (L x l x h) avec déductions.
*   **Attachements (Spécificité BTP)** :
    *   Logique "Dossier" : Un attachement contient ses propres feuilles de métré.
    *   Calcul automatique : Somme des feuilles liées = Quantité du Mois.
    *   Gestion des cumuls (Précédent + Mois).
*   **Ordres de Service (OS)** : Suivi des arrêts/reprises et impact sur les délais contractuels.

### 3. 💰 Gestion Financière
*   **Décomptes (Facturation)** :
    *   Génération automatique depuis les attachements validés.
    *   Calculs marocains : TVA 20%, Retenue de Garantie 10%, Récupération Avance.
    *   Impression officielle.
*   **Achats & Dépenses** :
    *   Saisie des factures fournisseurs et sous-traitants.
    *   Catégorisation (Matériaux, Location, Main d'œuvre).
    *   Impact direct sur la marge du chantier.
*   **Cautions Bancaires** : Suivi des dates d'expiration (Provisoire, Définitive, Retenue de garantie).

### 4. 🚜 Ressources & Terrain
*   **Parc Auto & Engins** : Suivi de la flotte, consommation gasoil, maintenance et alertes (Assurance/Vignette).
*   **Ressources Humaines (Ouvriers)** :
    *   Base de données ouvriers.
    *   Pointage journalier (Présence/Absence).
    *   Génération automatique de la paie et masse salariale.
*   **État des Lieux** : Suivi visuel de l'avancement par zone/bloc.

### 5. 📂 Administratif & GED
*   **Gestion Électronique de Documents** : Plans, PV, Contrats avec versionning et validation.
*   **Appels d'Offres (AO)** : Suivi de la phase commerciale (Concurrents, Offres, Adjudication).

---

## ⚙️ Spécificités Marocaines Intégrées

L'application est nativement configurée pour le contexte réglementaire du Maroc :
*   **Devise** : Dirham Marocain (DH / MAD).
*   **Fiscalité** : TVA par défaut à 20%.
*   **Retenues** : Retenue de Garantie légale de 10% (plafonnée à 7% du marché).
*   **Pénalités** : Calcul des pénalités de retard (généralement 1/1000 par jour).
*   **Terminologie** : Utilisation des termes locaux (Décompte Provisoire, Attachement, Maître d'Ouvrage, BET).

---

## 💻 Installation & Démarrage

### Prérequis
*   Node.js (v16 ou supérieur)
*   npm ou yarn

### Installation Locale
1.  Cloner le projet :
    ```bash
    git clone https://github.com/votre-repo/btp-manager-maroc.git
    cd btp-manager-maroc
    ```

2.  Installer les dépendances :
    ```bash
    npm install
    ```

3.  Lancer le serveur de développement :
    ```bash
    npm run dev
    ```

4.  Ouvrir le navigateur sur `http://localhost:5173`.

### Configuration (Optionnel)
Pour activer la base de données réelle (Firebase) :
1.  Renommez `.env.example` en `.env`.
2.  Ajoutez vos clés API Firebase.
*Sans configuration, l'application fonctionne en **Mode Démo** (données locales).*

---

## 🔐 Gestion des Rôles & Accès

L'application gère plusieurs niveaux d'accès :

| Rôle | Accès |
| :--- | :--- |
| **Super Admin** | Gestion SaaS (Abonnements, Plans, Clients). Accès via `admin@btp-app.ma` |
| **Admin Entreprise** | Accès total à tous les modules de l'entreprise. |
| **Conducteur Tx** | Accès Technique (Métré, Attachement) et Terrain (RH, Parc). |
| **Comptable** | Accès Financier (Décomptes, Achats, Paie). |
| **Client (MO)** | Accès Lecture Seule (Tableau de bord avancement). |

---

## 🛠️ Architecture Technique

*   **Frontend** : React 18, TypeScript.
*   **Build Tool** : Vite.
*   **Styling** : Tailwind CSS (Design System moderne).
*   **Icônes** : Lucide React.
*   **Export** : XLSX (Excel), PDF (via styles d'impression CSS).
*   **State Management** : Context API + LocalStorage (Persistance légère).

---

## 🔄 Flux de Travail Recommandé

1.  **Initialisation** : Créer le marché, importer le BPU (Excel).
2.  **Quotidien** :
    *   Le Chef de Chantier pointe les ouvriers et saisit les bons de gasoil.
    *   Le Métreur saisit les feuilles de métré dans le module "Attachements" (Dossier du mois).
3.  **Fin de Mois** :
    *   Validation de l'Attachement (somme des métrés).
    *   Génération du Décompte Provisoire lié à l'attachement.
    *   Saisie des factures fournisseurs pour calculer la marge du mois.
4.  **Clôture** : Réception définitive et libération des cautions.

---

© 2024 BTP Manager Maroc. Tous droits réservés.
