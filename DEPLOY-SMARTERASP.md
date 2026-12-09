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

## Automated deploys from GitHub (recommended)

SmarterASP.NET has no GitHub integration of its own, so the repository cannot be
"connected" to the host. `.github/workflows/deploy.yml` closes that gap: on every
push to `main` a GitHub runner installs dependencies, builds `dist/` and
`server.js`, boots the bundle once as a smoke test, and uploads the result to the
site root over FTP. Nothing is built on the host.

Add these under **Settings -> Secrets and variables -> Actions**:

| Name | Kind | Value |
| --- | --- | --- |
| `FTP_SERVER` | secret | FTP hostname from the panel, e.g. `ftp.site4now.net` (no `ftp://`) |
| `FTP_USERNAME` | secret | FTP account username |
| `FTP_PASSWORD` | secret | that account's password |
| `FTP_SERVER_DIR` | variable | remote site root, with a trailing slash - see below |

`FTP_SERVER_DIR` depends on which FTP account the credentials belong to. The
primary FTP account can see every site on the plan, so the site's own folder is
part of the path; an additional FTP user created for one site is already inside
it:

| FTP account | `FTP_SERVER_DIR` |
| --- | --- |
| primary FTP user | `/site1/wwwroot/` (replace `site1` with this site's folder: `site2`, `site3`, ...) |
| additional, site-scoped user | `/wwwroot/` |

Set it explicitly. A wrong value uploads a perfectly good build into a folder
nothing serves, and the workflow still reports success. To check the path, log
in with an FTP client once and look at where you land.

What the workflow uploads: `server.js`, `web.config`, `dist/`, a minimal
`package.json`, and a `node_modules/` holding only `express` and `dotenv` (the
sole runtime externals of the bundle; both are pure JavaScript, so a tree built
on Linux runs on Windows). What it never touches: `data/` and `public/uploads/`,
so live CMS content and admin media survive every deploy.

The first run transfers the whole of `dist/` (~270 MB, mostly images and video)
and will take a while; later runs upload only changed files.

The environment variables in step 4 below are still set on the host, once. The
Node version check above still applies - it is the one thing CI cannot do for
you.

Manual deployment, if you prefer it or need to recover:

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
- `web.config` lets IIS serve `/assets`, `/videos`, `/src` and `/uploads`
  directly, rewriting them into `dist/` and `public/` where those files
  actually live, and blocks HTTP access to `data/`, `.env` and the `.db*`
  files.
- The repository tracks `data/mindlyft.db` as a seed and backup, but not its
  `-wal`/`-shm` sidecars. A host with no database builds and seeds one on
  first start, so a clean deploy needs no database upload at all.
