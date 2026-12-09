# Deploying MindLyft AI to SmarterASP.NET

SmarterASP.NET is Windows/IIS hosting. Node apps run under **iisnode**: IIS owns
the port and starts `server.js`, passing a named pipe in `process.env.PORT`.

## Prerequisite — check this first

The app uses `node:sqlite` (`DatabaseSync`), which **requires Node 22.5 or newer**.

Control panel → **Hosting Manager → Node.js** → enable it and read the version.

- **Node 22.5+** → continue below.
- **Older** → the app cannot start on this host as written. Either ask support for
  a newer Node, or replace `node:sqlite` with a userland driver
  (`better-sqlite3` needs a native build for Windows; `sql.js` is pure WASM and
  the safer choice on shared hosting).

## 1. Build locally

```bash
npm install
npm run build:deploy      # vite build -> dist/, esbuild -> server.js
```

## 2. Upload

Upload to the site root (`wwwroot`) over FTP or the panel's File Manager:

```
server.js          the bundled server
web.config         IIS/iisnode config (in this repo)
dist/              built front end
public/            static files, including public/uploads
data/              SQLite database (see note below)
package.json
package-lock.json
```

Do **not** upload `node_modules` from macOS — build it on the host instead.

## 3. Install production dependencies on the host

The bundle keeps `express` and `dotenv` external; everything else is inlined,
and `vite` is only imported in dev, so devDependencies are not needed.

Control panel → Node.js → run:

```
npm install --omit=dev
```

## 4. Environment variables

Set these in the panel's Node.js environment section (preferred), or in a `.env`
file at the site root:

```
NODE_ENV=production
SESSION_SECRET=<a long random string>
GEMINI_API_KEY=<your key, if the AI features are used>
```

`SESSION_SECRET` **must** be set. Without it the server generates a random key at
startup, and IIS recycles the app pool often — every recycle would sign out all
users and invalidate the admin session.

Do not set `PORT`. iisnode supplies it.

## 5. File permissions

The app writes to two places; both need write access for the IIS app pool user:

- `data/` — the SQLite database, plus its `-wal` and `-shm` sidecars
- `public/uploads/` — admin media uploads

On shared hosting, set write permission via the control panel's file manager.

## Notes and caveats

- **SQLite on IIS.** The database is a file on the web server's disk. Back it up
  before each deploy, and never overwrite `data/mindlyft.db` on the host with
  your local copy unless you intend to discard live CMS edits.
- **App pool recycling** restarts Node and drops in-memory state. Anything that
  must survive belongs in the database.
- **Logs** are written to the `iisnode/` folder at the site root. Read these
  first when the site returns a 500.
- `web.config` lets IIS serve `/assets`, `/uploads` and `/videos` directly and
  blocks HTTP access to `data/`, `.env` and the `.db*` files.
