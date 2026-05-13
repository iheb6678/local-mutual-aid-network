# Projet_5 Local Mutual Aid Network

A social-impact web platform connecting student volunteers with local associations or elderly people needing occasional help.

## Features aligned with the challenge

- Registration and login for Volunteer / Requester / Admin
- Mission publication page
- Mission search and filtering
- Application and validation workflow
- Internal messaging between volunteer and requester
- Real-time conversations using Socket.IO
- MongoDB replica set support for transactional message creation
- Dashboard for each user type
- Admin moderation panel for users and missions
- Frontend loaders and reusable modals for applications and confirmations

## Stack

- Backend: Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, Socket.IO
- Frontend: React, TypeScript, SCSS, Axios, React Router, Socket.IO Client

## MongoDB replica set

Real-time messaging works with Socket.IO either way, but the backend is prepared to use MongoDB transactions for message creation. Transactions require MongoDB running as a replica set.

Recommended local setup:

```bash
docker compose up -d
```

Then use this backend `.env`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/local_mutual_aid_network?replicaSet=rs0
JWT_SECRET=local_mutual_aid_secret_key
JWT_EXPIRES_IN=7d
```

If you use a standalone local MongoDB, the backend includes a fallback so the MVP still works, but the replica set setup is the aligned version.

## Run backend

```bash
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```

## Run frontend

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

## Demo accounts

```txt
Admin: admin@entraide.com / 123456
Volunteer: volunteer@entraide.com / 123456
Requester: requester@entraide.com / 123456
```

## Demo flow

1. Login as requester and publish a mission.
2. Login as volunteer, search missions, and apply using the modal.
3. Login as requester and accept the application using the confirmation modal.
4. A conversation is created automatically.
5. Open messages as both users and exchange messages in real time using Socket.IO.
6. Login as admin and moderate users/missions.
