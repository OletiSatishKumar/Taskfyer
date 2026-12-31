# Taskfyer

Taskfyer is a task manager for one person and for small teams, built on the MERN stack with Next.js.

- **On your own:** keep personal tasks with a priority, due date and status, and work through them one card at a time.
- **With a team:** create a project, invite people, share out tasks, chat, send files and get notified.

![Landing page](docs/screenshots/landing.png)

---

## Contents

1. [Tech stack](#tech-stack)
2. [Architecture](#architecture)
3. [Services and features](#services-and-features)
4. [How to use the app](#how-to-use-the-app)
5. [What the UI looks like](#what-the-ui-looks-like)
6. [API reference](#api-reference)
7. [Data model](#data-model)
8. [Run it on your machine](#run-it-on-your-machine)
9. [Deployment](#deployment)
10. [Project structure](#project-structure)
11. [Current limitations](#current-limitations)

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Framer Motion, lucide-react, axios, react-hot-toast |
| Backend | Node.js, Express 4 (ES modules), Mongoose 8 |
| Database | MongoDB (also stores uploaded files with GridFS, and live events) |
| Login | JSON Web Token in an HTTP-only cookie, passwords hashed with bcrypt |
| Email | Nodemailer over Gmail SMTP, Handlebars templates |
| Live updates | Server-Sent Events (SSE) |
| Delivery | Docker, Docker Compose, Caddy (HTTPS) |

## Architecture

```mermaid
flowchart LR
    U[Browser] -->|pages| W[Next.js client :3000]
    U -->|REST /api/v1 + cookie| A[Express API :8000]
    A -->|live events, SSE| U
    A --> D[(MongoDB)]
    A -->|verify and reset mails| M[Gmail SMTP]
```

The browser calls the API directly. In production, Caddy puts both behind one domain: `/api/*` goes to the backend and everything else to the web app.

---

## Services and features

### 1. Accounts

| Feature | What it does |
|---|---|
| Register | Name, email and a password of at least 6 characters |
| Log in / log out | The session lasts 30 days |
| Forgot / reset password | Emails a link that works for 1 hour (needs email settings) |
| Email verification | API and verify page exist; the link lasts 24 hours. No button in the app sends it yet |
| Profile | Change your name and password |
| Roles | `user`, `creator`, `admin`. Listing and deleting users is available through the API only |

### 2. Personal tasks

- Create, edit and delete tasks, or delete all of them at once.
- Each task has a title, description, priority (Low, Medium, High), due date and status (To Do, In Progress, Done).
- Tasks show as sticky notes, coloured by priority: pink (high), yellow (medium), blue (low).
- Search, filter and sort them, or find anything with `Ctrl`/`⌘` + `K`.
- Views: **Overview**, **My Tasks** (list, board or calendar), **My Deck**, **Calendar**, and the status pages **To Do**, **In Progress**, **Completed** and **Overdue**.
- Only you can see your personal tasks.

### 3. Team projects

- Create a project. You become its owner and it starts with a `#general` channel.
- Invite people with a link. Opening it sends a **request to join**, which the owner approves or declines.
- The owner can reset the link, remove members and delete the project.
- Members can leave a project.
- **Board** tab: one row per member and one for unassigned tasks. Drag a card onto a person to hand it over.

### 4. Chat and files

- Channels for the whole project, and private messages between two members.
- `@name` notifies that person.
- `/task Fix the login page` in a channel creates a project task.
- **Make task** turns an existing channel message into a task.
- Attach files up to 10 MB. PNG, JPG, GIF and WebP show as pictures; other files download.

### 5. Notifications and live updates

You are notified when:

- someone asks to join your project,
- your request to join is approved,
- a task is assigned to you,
- you are mentioned in a channel,
- you receive a private message.

The bell updates without reloading. You can also turn on desktop alerts, which appear while the tab is in the background. Boards and chats update live for every member.

---

## How to use the app

### On your own

1. Open the app and click **Sign up**, then log in.
2. Open **My Tasks** and click **Add task** (or press `N` on any page), then fill in the title, details, status, due date and priority.
3. Go to **My Deck**. The most urgent card is in front: late tasks first, then started ones, then by priority.
4. Use the buttons under the card, or drag it:

| Action | Button | Drag |
|---|---|---|
| Finish the task | **Done** | to the right |
| Put it at the back | **Later** | to the left |
| Start or pause | **Start** / **Pause** | |
| Change it | **Edit** | |

5. Check **To Do**, **In Progress**, **Completed** and **Overdue** in the left menu.

### With a team

1. Open **Projects** and click **New project**.
2. Copy the **invite link** and send it to your teammates.
3. They open it, log in and click **Ask to join**.
4. **Approve** them in the project's **Team** tab.
5. Add tasks on the board and assign them, or drag cards between people.
6. Talk in `#general`, add channels with **+** in the **Channels** tab, or click a member's name for a private message.

---

## What the UI looks like

A light theme with an indigo accent. Task cards look like paper notes, and pages, cards and the menu are animated. Animations are switched off when your system asks for reduced motion.

### Common layout

```
+---------------+----------------------------------------------------+
| Logo          | breadcrumb             search   bell   account     |
|               +----------------------------------------------------+
| Workspace     |                                                    |
| Task status   |                                                    |
| Team          |                    page content                    |
| Personal      |                                                    |
|               |                                                    |
| you           |                                                    |
+---------------+----------------------------------------------------+
```

The left menu can be collapsed to icons. On a phone it opens as a drawer, with a tab bar along the bottom. Task forms slide in from the right.

### Pages

| Route | Page | Login needed |
|---|---|---|
| `/` | Landing page for visitors, **Overview** when logged in | no |
| `/login`, `/register` | Log in and sign up | no |
| `/forgot-password`, `/reset-password?token=` | Password recovery | no |
| `/verify-email?token=` | Email verification | no |
| `/tasks` | My Tasks: list, board or calendar | yes |
| `/deck` | My Deck | yes |
| `/calendar` | Month, week and day | yes |
| `/pending`, `/in-progress`, `/completed`, `/overdue` | Tasks by status | yes |
| `/projects` | Your projects | yes |
| `/projects/view?id=` | Board, channels, team and settings | yes |
| `/messages` | Chats across your projects | yes |
| `/profile`, `/settings` | Your account and preferences | yes |
| `/join?token=` | Accept an invitation | yes |

### Screenshots

All names and tasks shown are sample data.

**Log in**

![Log in](docs/screenshots/login.png)

**Sign up**

![Sign up](docs/screenshots/register.png)

**Overview.** Task counts, what is due, progress and recent team activity.

![Overview](docs/screenshots/overview.png)

**My Tasks.** Every task as a sticky note.

![My Tasks](docs/screenshots/tasks.png)

**Task board.** Drag a note to change its status.

![Task board](docs/screenshots/task-board.png)

**Calendar.** The month, with the chosen day's notes underneath.

![Calendar](docs/screenshots/calendar.png)

**My Deck.** One task at a time, with the queue beside it.

![My Deck](docs/screenshots/my-deck.png)

**Completed**

![Completed](docs/screenshots/completed.png)

**Overdue**

![Overdue](docs/screenshots/overdue.png)

**Projects**

![Projects](docs/screenshots/projects.png)

**Team board.** A lane for each member.

![Team board](docs/screenshots/team-board.png)

**Project chat**

![Project chat](docs/screenshots/chat.png)

---

## API reference

Base URL: `http://localhost:8000/api/v1`. "Login" means the session cookie is required.

### Accounts

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/register` | public | Create an account |
| POST | `/login` | public | Log in |
| GET | `/logout` | public | Log out |
| GET | `/login-status` | public | Check the session |
| GET, PATCH | `/user` | login | Read or update your profile |
| PATCH | `/change-password` | login | Change password |
| POST | `/forgot-password` | public | Send a reset email |
| POST | `/reset-password/:token` | public | Set a new password |
| POST | `/verify-email` | login | Send a verification email |
| POST | `/verify-user/:token` | public | Confirm the email |
| GET | `/admin/users` | creator, admin | List users |
| DELETE | `/admin/users/:id` | admin | Delete a user. Their projects pass to another member |

Login, sign-up and forgot-password are rate limited. Behind a reverse proxy, `TRUST_PROXY` sets how many proxies to trust (default 1 when `NODE_ENV=production`).

### Personal tasks

| Method | Path | Purpose |
|---|---|---|
| POST | `/task/create` | Create (title and description required) |
| GET | `/tasks` | List yours |
| GET, PATCH, DELETE | `/task/:id` | Read, update, delete one |
| DELETE | `/tasks` | Delete all of yours |

### Projects

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET, POST | `/projects` | login | List or create |
| GET | `/projects/:projectId` | member | Details, members, channels |
| DELETE | `/projects/:projectId` | owner | Delete with tasks, chat and files |
| POST | `/projects/:projectId/invite/reset` | owner | New invite link |
| DELETE | `/projects/:projectId/members/:userId` | owner, or yourself | Remove or leave |
| GET | `/invites/:token` | login | See an invitation |
| POST | `/invites/:token/accept` | login | Ask to join |
| POST | `/projects/:projectId/requests/:userId` | owner | Approve or decline (`{ "approve": true }`) |
| GET, POST | `/projects/:projectId/tasks` | member | List or create tasks |
| PATCH, DELETE | `/projects/:projectId/tasks/:taskId` | member | Update or delete a task |

### Chat, files and notifications

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/projects/:projectId/channels` | member | Create a channel |
| GET, POST | `/projects/:projectId/channels/:channelId/messages` | member | Read (50 per page) or send |
| POST | `/projects/:projectId/channels/:channelId/files` | member | Upload a file |
| GET | `/projects/:projectId/files/:messageId` | member | Download a file |
| POST | `/projects/:projectId/dms` | member | Open a private chat |
| GET | `/events` | login | Live event stream (SSE) |
| GET | `/notifications` | login | Latest 30 and unread count |
| POST | `/notifications/read` | login | Mark all read |
| POST | `/notifications/:id/read` | login | Mark one read |

Changes sent from a website other than `CLIENT_URL` are refused with `403`.

---

## Data model

```mermaid
erDiagram
    USER ||--o{ TASK : creates
    USER }o--o{ PROJECT : "member of"
    PROJECT ||--o{ TASK : contains
    PROJECT ||--o{ CHANNEL : has
    CHANNEL ||--o{ MESSAGE : holds
    MESSAGE |o--o| TASK : "linked to"
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ TOKEN : "verify or reset"
```

A task with no `project` is a personal task.

---

## Run it on your machine

### You need

- Node.js 20.19 or newer
- MongoDB (local, Docker or Atlas)
- A Gmail account with an app password, for verification, reset and invitation emails

### 1. Start MongoDB (skip if you have one)

```bash
docker run -d --name taskmanager-mongo -p 127.0.0.1:27017:27017 mongo:8
```

### 2. Configure

`backend/.env`

```env
MONGO_URI=mongodb://127.0.0.1:27017/taskmanager
JWT_SECRET=a-long-random-string
CLIENT_URL=http://localhost:3000
PORT=8000

# needed for sign-up, password reset and invitations
USER_EMAIL=you@gmail.com
EMAIL_PASS=your-app-password
```

`client/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 3. Start the backend

```bash
cd backend
npm install
npm start
```

### 4. Start the client (second terminal)

```bash
cd client
npm install
npm run dev
```

Open <http://localhost:3000>.

---

## Deployment

### Production with Docker Compose

`deploy/` holds the production setup: MongoDB, backend, web app and a Caddy proxy that gets the HTTPS certificate. You need a server with Docker, a domain pointing to it, and ports 80 and 443 open.

```bash
# deploy/.env
DOMAIN=tasks.example.com
JWT_SECRET=<output of: openssl rand -hex 32>
```

```bash
docker compose -f deploy/docker-compose.yaml up -d --build
```

Backups, scaling and email settings are described in [deploy/README.md](deploy/README.md).

---

## Project structure

```
TaskManager_MERN/
├── backend/
│   ├── server.js              # app start, middleware, loads every route file
│   └── src/
│       ├── controllers/       # auth, task, project logic
│       ├── db/                # MongoDB connection
│       ├── helpers/           # tokens, email, live events, notifications
│       ├── middleware/        # login check, roles, origin guard
│       ├── models/            # Mongoose schemas
│       ├── routes/            # API routes
│       └── views/             # email templates
├── client/
│   ├── app/                   # pages and components
│   ├── context/               # user, task and live-event state
│   ├── hooks/                 # data, task and layout hooks
│   ├── providers/             # app-wide wrappers
│   └── utils/                 # helpers and types
├── deploy/                    # production Docker Compose and Caddy
├── docs/screenshots/          # images used in this file
├── docker-compose.yaml        # older development setup
└── Dockerfile                 # older single-image build
```

## Current limitations

- For production, use `deploy/`. The root `Dockerfile` copies a `client/build` folder that Next.js does not create, so it fails as written.
- The login cookie is marked secure, so outside `localhost` the site needs HTTPS.
- No button sends the verification email.
- There is no admin screen.
- The project has no automated tests.
