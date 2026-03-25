# Changes & Reorganisation Log

## Structure change — Chat screen moved to proper route

**Before:** `app/backend/chats/[peerId].jsx`
**After:** `app/chat/[peerId].jsx`

The chat UI screen was living inside the backend folder, mixed in with pure logic files. It has been moved to `app/chat/[peerId].jsx` so that Expo Router's file-based routing is clean and the backend folder contains only non-UI modules.

The import inside the new file was updated:
```js
// Before
import { useChat } from './useChat';
// After
import { useChat } from '../backend/chats/useChat';
```

The old file `app/backend/chats/[peerId].jsx` can be deleted once the team has verified the new route works.

---

## Fix — `backend/user.js`

### Duplicate imports removed
`apiKey`, `projectId`, `Client`, and `Account` were all re-imported or re-declared inside `user.js` even though they were already available through `./appwrite.js`. These lines were removed. Only the `ID` named export that was genuinely missing from `appwrite.js` is kept.

### Shadowed parameter variable in `SetupUserInDB`
The function receives a `user` parameter and then immediately shadowed it with `const user = await account.create(...)`. This caused a runtime crash because `user.email` and `user.password` were read **before** `account.create` returned. Fixed by renaming the inner variable to `createdUser`.

### Incorrect Appwrite `account.create` call signature
The old code passed an object `{ userId, email, password }`. The Appwrite SDK v16 expects positional arguments: `account.create(userId, email, password)`. Updated to use `ID.unique()` for the user ID.

### `enterSession` created a new `Account` instance
`enterSession` was doing `const account = new Account(client)` which shadowed the imported `account` and was redundant. Removed — the imported `account` from `./appwrite.js` is used directly. The call signature was also corrected from an object to positional arguments. The function now returns the session result so callers can check it.

---

## Fix — `backend/feed.js`

### `getCompatability` — missing await on DB calls
`tablesDB.getRow()` returns a Promise. The old code did not `await` either call, so `user1Data` and `user2Data` were Promise objects, not resolved data. Rewrote using `Promise.all` with proper `await`. Also fixed the data access path (`responses[0].rows[0].data` → `user1Data.data`).

### `getMostCompatableUsers` — broken async logic
Multiple bugs:
- `tablesDB.listRows()` was not awaited, so `allUsersData` was a Promise.
- `allUsersData["documents"]` was called on a Promise, which is `undefined`.
- `.then()` was mixed with `async/await` inconsistently.
- The function never returned anything.

Rewritten to use `async/await` throughout, returns the full `compatabilities` map, and includes a try/catch so errors don't silently disappear.

---

## Fix — `profile.jsx`

### Missing `form` state declaration
`setForm` and `form` were used throughout the component but `useState` for `form` was never declared, causing a runtime crash on every save attempt. Added:
```js
const [form, setForm] = useState({
  id: '', name: '', age: '', jobdesc: '', role: '', pfp: 0,
});
```

---

## Fix — `chatbot.jsx`

### Missing `await` on `getReply()`
`getReply()` is an `async` function. The old code called it without `await`, so `reply` held a Promise object — the bot would display `[object Promise]` instead of actual text. Added `await`.

---

## Fix — `messages.jsx`

### Wrong Expo Router pathname for chat screen
The `router.push` call used `'backend/chats/[peerId]'` which pointed at the old mixed-in UI file inside the backend folder. Updated to `'chat/[peerId]'` to match the new location.

---

## Fix — `home.jsx`

### "Support Preferences" card navigated to `/signup`
The quick-action card labelled **Support Preferences** was calling `router.push('/signup')`, sending the user back to the registration form. Changed to `router.push('/feed')`.

---

---

## Round 2 fixes

### `backend/appwrite.js` — unused `Databases` import removed
`Databases` was imported from `appwrite` but never used. Removed.

### `backend/user.js` — `SetupUserInDB` / `editUserInDB` / `deleteUserFromDB` always returned `true`
All three functions called `tablesDB.*` without `await` and then returned `true` unconditionally, meaning a database failure was silently ignored by the caller. Rewrote each using `async/await` inside a `try/catch` so `false` is correctly returned on failure.

### `backend/user.js` — `verifyEmail` call signature fixed + annotated
The old code passed `{ url: '' }` as an object. The Appwrite SDK expects a positional string. Fixed to `account.createEmailVerification('')`. A deprecation hint from the IDE was noted inline — the team should check the SDK release notes for the updated overload when they are ready to implement this.

### `app/backend/chats/[peerId].jsx` — old duplicate route deleted
The chat UI screen was already moved to `app/chat/[peerId].jsx`. Leaving the old file in `backend/chats/` created a **second live Expo Router route** at `/backend/chats/[peerId]` with stale relative imports (`../../header`, `./useChat`). The old file has been deleted; `app/chat/[peerId].jsx` is the single canonical route.

---

## Why was there a React component inside the backend folder?

`app/backend/chats/[peerId].jsx` was a React screen (UI component) placed alongside pure logic files in the backend folder. This was almost certainly an accidental placement during development — the developer probably created the chat screen there while testing the `useChat` hook and never moved it.

**Why it matters in Expo Router:** Every `.jsx`/`.tsx` file anywhere inside `app/` is automatically turned into a navigable route by Expo Router's file-based system. So `app/backend/chats/[peerId].jsx` was simultaneously:
- a UI screen served at `/backend/chats/[peerId]`, and
- a file sitting next to pure JS modules like `primary.js` and `archive.js`

This breaks the principle that `backend/` should only contain logic. The screen is now at `app/chat/[peerId].jsx` and the backend folder contains only non-UI modules.

---

## Not changed (intentional)

- `backend/appwrite.js` — uses `TablesDB` which appears to be a project-specific or beta Appwrite API. Left as-is; the team should verify this against their Appwrite instance.
- `backend/user.js` `resetPassword` — left as an empty stub; the team indicated it was still TODO.
- `backend/user.js` `deleteUserFromDB` / `verifyEmail` — functional but not exported. Left as-is; the team can export them when needed.
- All styling — untouched throughout.
