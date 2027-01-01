# Project Vault

**Project Vault** is a platform for developers to showcase the projects they are building — a space to share, explore, and get inspired.

⚠️ This project is still **under active development**. Some features are placeholders or work in progress.

## ✨ Features

- **Authentication** — Register, login, and logout with JWT stored in an HTTP-only cookie (`7` day expiry). Passwords are hashed with `bcrypt` and requests are validated with `zod`.
- **Project feed** — Browse the latest projects shared by the community.
- **Explore** — Search projects by title, description, builder, tag, or tech stack, and filter by tag/tech.
- **Share a project** — Create a project with title, description (100–2000 chars), tech stack, tags, GitHub link, live link, and an uploaded screenshot.
- **Project details** — View the full project, like/unlike it, open GitHub/live links, and see its author, tags, and tech stack.
- **Profiles** — View your own or another builder's profile, see their projects, followers/following lists, follow/unfollow other users, and edit your avatar and bio.
- **Image uploads** — Avatars and project screenshots are uploaded to Cloudinary.
- **Notifications** — UI placeholder only; no real notifications yet.
- **Social sign-in** — Google/GitHub buttons are placeholders ("coming soon").

## 🛠️ Tech Stack

### Frontend
- **React 19** + **TypeScript** + **Vite**
- **React Router DOM**
- **Tailwind CSS v4**
- **Axios** (with `withCredentials` for cookie auth)
- **React Toastify** for notifications
- **React Loading**

### Backend
- **Node.js** + **Express 5**
- **MongoDB** + **Mongoose**
- **JWT** (`jsonwebtoken`) + **cookie-parser**
- **bcrypt** for password hashing
- **zod** for request validation
- **Cloudinary** for media storage
- **express-fileupload** for handling uploads
- **cors** + **dotenv**

## 📂 Project Structure

```
Project_Vault/
├── Backend/
│   ├── app.js                  # Express app entry point
│   ├── config/                 # MongoDB & Cloudinary configuration
│   ├── controllers/            # Auth, user, project, media, profile logic
│   ├── middlewares/            # JWT auth middleware
│   ├── models/                 # User and Project Mongoose schemas
│   ├── routes/                 # API routes
│   ├── utils/                  # Token generation helper
│   └── package.json
└── Frontend/
    ├── src/
    │   ├── api/                # Axios instance
    │   ├── assets/             # Logos, icons, banners
    │   ├── components/         # Layout, navigation, project cards, modals
    │   ├── context/            # Auth context
    │   ├── hooks/              # useAuth, useProjects
    │   ├── lib/                # Utility helpers
    │   ├── pages/              # Login, Home, Explore, Profile, CreateProject, etc.
    │   ├── routes/             # Protected/redirect route wrappers
    │   └── types/              # TypeScript types
    ├── package.json
    └── vite.config.ts
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm
- MongoDB database (local or Atlas)
- Cloudinary account

### 1. Clone the repository

```bash
git clone <repository-url>
cd Project_Vault
```

### 2. Backend setup

```bash
cd Backend
npm install
```

Create a `.env` file in `Backend/`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development
CLOUD_NAME=your_cloudinary_cloud_name
API_KEY=your_cloudinary_api_key
API_SECRET=your_cloudinary_api_secret
```

Run the backend:

```bash
npm run dev
```

The API starts at `http://localhost:3000`.

### 3. Frontend setup

```bash
cd Frontend
npm install
```

Create a `.env` file in `Frontend/`:

```env
VITE_API_URL=http://localhost:3000/api
```

Run the frontend:

```bash
npm run dev
```

The app starts at `http://localhost:5173`.

> Note: Backend CORS currently allows `http://localhost:5173` and the deployed Vercel frontend. Update the allowed origins in `Backend/app.js` if you host elsewhere.

## 🔌 API Overview

Base URL: `http://localhost:3000/api`

### Auth — `/auth`
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/register` | No | Register a new user |
| POST | `/login` | No | Log in and set auth cookie |
| POST | `/logout` | Yes | Clear auth cookie |

### Users — `/users`
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/profile` | Yes | Get the logged-in user |
| GET | `/getpublicuser/:targetuserId` | Yes | Get a public user profile |
| POST | `/follow/:targetuserId` | Yes | Follow / unfollow a user |
| GET | `/getfollowers/:userid` | Yes | List a user's followers |
| GET | `/getfollowing/:userid` | Yes | List users a user follows |

### Projects — `/projects`
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/addProject` | Yes | Create a project |
| GET | `/allProjects` | No | List all projects |
| GET | `/getproject/:projectId` | No | Get a project by ID |
| POST | `/project/like/:projectId` | Yes | Like / unlike a project |

### Media — `/media`
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/ss/upload` | Yes | Upload a project screenshot (`image` field) |
| POST | `/avtar/upload` | Yes | Upload a user avatar (`image` field) |

### Profile — `/updateprofile`
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/updatebio` | Yes | Update the logged-in user's bio |

### Utility
- `GET /` — Health message
- `GET /api/ping` — Check backend connectivity

## 🗺️ Frontend Routes

| Route | Description |
| --- | --- |
| `/auth` | Login / registration (redirects if already logged in) |
| `/` | Home project feed |
| `/explore` | Explore and filter projects |
| `/notifications` | Notifications (placeholder) |
| `/profile` | Logged-in user's profile |
| `/profile/edit` | Edit avatar and bio |
| `/user/:userId` | Public profile of another user |
| `/projects/new` | Share a new project |
| `/project/:projectId` | Project details |
| `/500` | Error page |

Protected routes redirect unauthenticated users to `/auth`.

## 🔮 Planned / Incomplete

- Real notifications
- Google & GitHub OAuth sign-in
- Password reset / forgot password
- Comment creation API/UI (comments exist in the project schema and are displayed read-only when present)
- Additional deployment configuration

## 🤝 Contributing

Contributions, issues, and feature requests are welcome. Since the project is under active development, feel free to open an issue to discuss ideas before submitting a pull request.

## 📄 License

No license has been specified yet.
