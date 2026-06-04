<div align="center">
  <h1>🔐 VaultSend</h1>
  <p><strong>Secure, fast, and modern file sharing — built on the MERN stack.</strong></p>
  <h2> Currently Working on it </h2>
  
</div>

***

## 📖 Overview

**VaultSend** is a full-stack file-sharing web application that allows users to securely upload, store, and share files with others. It features real-time transfer notifications, cloud-based storage, OAuth authentication, and an analytics dashboard — all in a clean, responsive UI.

***

## ✨ Features

- 🔒 **Secure File Uploads** — Files stored securely on AWS S3 with access-controlled download links
- ⚡ **Real-Time Notifications** — Live transfer status updates powered by Socket.io
- 🔐 **Authentication** — JWT-based auth with Google and GitHub OAuth support (Passport.js)
- 📁 **File Management** — Upload, view, and manage files from a personal dashboard
- 📤 **Send & Receive** — Dedicated send/receive flows with shareable links
- 👤 **User Profiles** — Profile management with usage tracking
- 📊 **Analytics Dashboard** — Track uploads, downloads, and activity history
- 🌐 **Shareable Links** — Generate expirable download links for recipients

***

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React.js, Vite, Tailwind CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (Mongoose ODM) |
| **Real-Time** | Socket.io |
| **Cloud Storage** | AWS S3 |
| **Auth** | JWT, Passport.js, Google OAuth, GitHub OAuth |
| **Email** | Nodemailer (`mail.js`) |
| **Deployment** | Netlify (frontend), Render (backend) |

***

## 📂 Project Structure

```
vault-file-share/
│
├── client/                         # React frontend (Vite)
│   ├── public/
│   └── src/
│       ├── assets/                 # Static assets
│       ├── components/             # Reusable UI components
│       ├── config/                 # App-level config
│       ├── lib/                    # Utility/helper libs
│       ├── Pages/
│       │   ├── Authentication/     # Login & Register pages
│       │   ├── Dashboard/          # User dashboard
│       │   ├── Files/              # File listing & management
│       │   ├── Main/               # Landing / home page
│       │   ├── Profile/            # User profile page
│       │   ├── Receive/            # File receive flow
│       │   └── Send/               # File send flow
│       ├── App.jsx
│       ├── Layout.jsx
│       └── main.jsx
│
├── server/                         # Express backend
│   ├── config/
│   │   └── passport.js             # OAuth strategy config
│   ├── contoller/
│   │   ├── Analytics/              # Analytics logic
│   │   ├── authenticationI/        # Auth controllers
│   │   ├── file/                   # File handling controllers
│   │   ├── profile/                # Profile controllers
│   │   ├── received/               # Receive flow controllers
│   │   └── uploads/                # Upload controllers
│   ├── middleware/
│   │   └── authMiddleware.js       # JWT auth middleware
│   ├── model/
│   │   ├── send.js                 # File/send schema
│   │   └── user.js                 # User schema
│   ├── routes/
│   │   ├── analytics/
│   │   ├── authentication/
│   │   ├── files/
│   │   ├── profile/
│   │   ├── receive/
│   │   └── uploads/
│   ├── utils/
│   │   ├── authUtil.js             # Auth helper functions
│   │   ├── mail.js                 # Email utility (Nodemailer)
│   │   └── S3Util.js               # AWS S3 helper functions
│   ├── cloud.js                    # Cloud/S3 config
│   ├── server.js                   # Express app entry point
│   └── .env
│
└── README.md
```

***

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)
- AWS Account (S3 bucket)
- Google & GitHub OAuth credentials

### 1. Clone the Repository

```bash
git clone https://github.com/yashgarg004/vault-file-share.git
cd vault-file-share
```

### 2. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside `server/`:

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGO_URI=your_mongodb_connection_string

# JWT
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

# AWS S3
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=ap-south-1
AWS_S3_BUCKET_NAME=your_bucket_name

# OAuth - Google
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# OAuth - GitHub
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# Email (Nodemailer)
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_email_app_password

# Client URL (for CORS & redirects)
CLIENT_URL=http://localhost:5173
```

Create a `.env` file inside `client/`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 4. Run the Application

```bash
# Start the backend (from /server)
npm run dev

# Start the frontend (from /client)
npm run dev
```

The app will be available at `http://localhost:5173`.

***

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login with email/password |
| `GET` | `/api/auth/google` | Google OAuth login |
| `GET` | `/api/auth/github` | GitHub OAuth login |

### Files & Uploads
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/uploads` | Upload a file to S3 |
| `GET` | `/api/files` | List user's files |
| `GET` | `/api/files/:id` | Get file metadata |
| `DELETE` | `/api/files/:id` | Delete a file |

### Send & Receive
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/files/:id/share` | Generate shareable link |
| `GET` | `/api/receive/:token` | Download file via share link |

### Profile & Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/profile` | Get user profile |
| `PUT` | `/api/profile` | Update user profile |
| `GET` | `/api/analytics` | Get usage analytics |

***

## 🔒 Security Features

- Password hashing with **bcrypt**
- JWT token-based route protection via `authMiddleware.js`
- Multer-based **file type & size validation**
- **Expirable share links** for recipients
- Rate limiting on upload and auth endpoints
- Input sanitization to prevent injection attacks
- OAuth 2.0 via **Passport.js** (Google & GitHub strategies)

***

## 🌐 Deployment

### Frontend (Netlify)
1. Connect your GitHub repo to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist/`
4. Add environment variables in the Netlify dashboard

### Backend (Render)
1. Connect your GitHub repo to Render
2. Set start command: `node server.js`
3. Add all server-side environment variables in the Render dashboard

***

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

Please follow the [Conventional Commits](https://www.conventionalcommits.org/) spec for commit messages.

***

## 📄 License

This project is licensed under the [MIT License](./LICENSE).

***

## 👤 Author

**Your Name**
- GitHub: [@yashgarg004](https://github.com/your-username)
- LinkedIn: [yash-garg963](https://linkedin.com/in/your-profile)

***

<div align="center">
  Developed By Yash Garg
</div>