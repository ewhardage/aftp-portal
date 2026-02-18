# Fix ChunkLoadError - Restart Frontend

## The Error
`ChunkLoadError` usually means the Next.js build cache is corrupted or out of sync.

## Solution

**1. Stop the current dev server** (Ctrl+C in the terminal where it's running)

**2. Clear the Next.js cache:**
```bash
cd frontend
rm -rf .next
```

**3. Restart the dev server:**
```bash
npm run dev
```

Or if port 3000 is busy:
```bash
PORT=3001 npm run dev
```

**4. Hard refresh the browser:**
- Chrome/Edge: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- Firefox: Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)
- Safari: Cmd+Option+R

## If That Doesn't Work

**Clear browser cache:**
- Open DevTools (F12)
- Right-click the refresh button
- Select "Empty Cache and Hard Reload"

**Or try a different browser/incognito mode** to rule out browser cache issues.
