# Laptop setup (SD card transport)

Portable workflow for running this site on a second Mac. No local DB — data comes from the remote Payload API (`PAYLOAD_API_URL` / `NEXT_PUBLIC_PAYLOAD_API_URL`). Vendure is optional and usually unset.

Cursor chat history and Cursor rules do **not** travel with the repo. On the laptop, treat `CLAUDE.md` and `docs/` as the project memory.

---

## Recommend: work on internal disk (option a)

**Safer if the card is yanked mid-write.** Use the SD card only as transport and backup. Copy the repo to the laptop SSD, install deps there, sync changes back with git.

### Option a — copy to internal disk (recommended)

```bash
# On the laptop, after the card is mounted:
mkdir -p ~/dev
# If you packed with scripts/pack-for-sd.sh to e.g. /Volumes/CARD/acolorfulhistory.com:
rsync -a --info=progress2 \
  --exclude node_modules --exclude .next --exclude .turbo --exclude .DS_Store \
  /Volumes/CARD/acolorfulhistory.com/ ~/dev/acolorfulhistory.com/

cd ~/dev/acolorfulhistory.com
./scripts/setup-laptop.sh
npm run dev
```

Open `~/dev/acolorfulhistory.com` in Cursor.

### Option b — repo on the card, deps on internal disk

Slower and riskier (card I/O + yank mid-write can corrupt the working tree). Prefer (a).

```bash
cd /Volumes/CARD/acolorfulhistory.com
mkdir -p ~/.cache/ach/node_modules ~/.cache/ach/next
ln -s ~/.cache/ach/node_modules node_modules
ln -s ~/.cache/ach/next .next
./scripts/setup-laptop.sh
npm run dev
```

---

## Pack from the iMac (onto the card)

```bash
# Dry run first (lists exclusions; no writes):
./scripts/pack-for-sd.sh --dry-run /Volumes/CARD/acolorfulhistory.com

# Real copy (includes .git and .env.local; excludes node_modules/.next/.turbo):
./scripts/pack-for-sd.sh /Volumes/CARD/acolorfulhistory.com
```

The script warns that `.env.local` is included. Never print or commit its values.

---

## Env on the laptop

`setup-laptop.sh` copies `.env.example` → `.env.local` only if `.env.local` is missing.

If you brought `.env.local` from the iMac via pack, leave it. Otherwise set at least:

- `PAYLOAD_API_URL` or `NEXT_PUBLIC_PAYLOAD_API_URL` (required for artwork content)

Optional: `NEXT_PUBLIC_PROTOMAPS`, `NEIGHBORHOOD_INQUIRY_EMAIL`, `NEXT_PUBLIC_NEWSLETTER_URL`, Vendure URLs.

---

## Sync laptop → card → iMac with git (not folder overwrite)

Do **not** rsync two working trees over each other after you have diverged. Use git.

### One-time: bare remote on the card

```bash
# On either machine, with the card mounted:
git init --bare /Volumes/CARD/ach.git

# From the working copy (laptop or iMac):
cd ~/dev/acolorfulhistory.com   # or the iMac path
git remote add sd /Volumes/CARD/ach.git   # once
git push sd --all
git push sd --tags
```

### Daily: laptop → card

```bash
# Stop the dev server first.
cd ~/dev/acolorfulhistory.com
git push sd --all
# Eject only after push finishes and npm run dev is stopped.
```

### Later: card → iMac

```bash
cd /path/to/acolorfulhistory.com   # iMac working copy
git remote add sd /Volumes/CARD/ach.git   # once, if missing
git fetch sd
git merge sd/portable-laptop-setup   # or whichever branch you used
# or: git checkout -b from-laptop sd/portable-laptop-setup
```

`.env.local` is gitignored — it does not travel via the bare remote. Re-pack with `pack-for-sd.sh`, or copy that file separately when you need secrets on the other machine.

---

## Eject

1. Stop `npm run dev` (Ctrl+C).
2. Finish any `git push sd` / pack rsync.
3. Eject the volume in Finder (or `diskutil eject /Volumes/CARD`).

---

## Node

Pinned in `.nvmrc` (`24`). Next 16.1.6 needs Node ≥ 20.9. Use nvm/fnm:

```bash
nvm install
nvm use
```
