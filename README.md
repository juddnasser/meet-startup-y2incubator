# Hidush — y2 Incubator

A React Native / Expo app addressing **Haredi Stigma & Integration** by connecting community members who want to give or receive support across financial, emotional, mentorship, and professional areas.

---

## Project structure

```
app/
├── _layout.jsx              — Expo Router root layout (headerless stack)
├── index.jsx                — Landing page (Sign Up / Log In entry point)
├── login.jsx                — Email + password login  →  calls enterSession()
├── signup.jsx               — Registration form       →  calls SetupUserInDB() + enterSession()
├── home.jsx                 — Authenticated home dashboard
├── feed.jsx                 — Community posts         →  calls createPost()
├── messages.jsx             — Conversation list       →  routes to /chat/[peerId]
├── profile.jsx              — Edit profile            →  calls editUserInDB()
├── chatbot.jsx              — AI chatbot (Gradio / MiniMax)
├── header.jsx               — Shared navigation header
│
├── chat/
│   └── [peerId].jsx         — Individual chat screen  →  uses useChat() hook
│
└── backend/
    ├── appwrite.js          — Appwrite client (account, tablesDB)
    ├── user.js              — User CRUD: SetupUserInDB, enterSession, editUserInDB
    ├── feed.js              — Post CRUD + compatibility matching
    └── chats/
        ├── index.js         — Public re-export of the entire chat storage API
        ├── types.js         — JSDoc types + PRIMARY_MAX / ARCHIVE_BATCH_SIZE constants
        ├── instances.js     — Lazy AsyncStorage singleton getters
        ├── primary.js       — Live 300-message window per peer
        ├── archive.js       — Sealed batches for older messages (paginated)
        ├── appwrite.js      — Appwrite row → Message transform + batch ingest
        ├── platform.js      — Cross-platform UUID + platform detection
        ├── useChat.js       — React hook: connects storage layer to the chat UI
        └── README.md        — Full chat storage API reference
```

---

## Backend → Frontend connections

| Screen | Backend import | What it does |
|---|---|---|
| `login.jsx` | `enterSession` from `backend/user` | Creates an Appwrite email/password session |
| `signup.jsx` | `SetupUserInDB`, `enterSession` from `backend/user` | Creates account + profile row, then opens a session |
| `profile.jsx` | `editUserInDB` from `backend/user` | Updates the user row in the database |
| `feed.jsx` | `createPost` from `backend/feed` | Persists a new post to Appwrite |
| `chat/[peerId].jsx` | `useChat` from `backend/chats/useChat` | Full chat state: load, send, edit, delete, paginate, Appwrite sync |

---

## Chat storage quick-start

```js
import { useChat } from './backend/chats';

const { messages, loading, sendMessage, loadOlderMessages } =
  useChat(peerId, myId, p2pTransport);
```

See [app/backend/chats/README.md](app/backend/chats/README.md) for the full API reference.

---

## Setup

1. Install dependencies

   ```bash
   npm install
   npx expo install @react-native-async-storage/async-storage expo-crypto
   ```

2. Add environment variables (`.env` or via your CI):

   ```
   NEXT_PUBLIC_APPWRITE_PROJECT_ID=<your project id>
   DB_APIKEY=<your api key>
   ```

3. Start the app

   ```bash
   npx expo start
   ```

---

## See also

- [CHANGES.md](CHANGES.md) — full log of every bug fix and reorganisation applied in the last session.
