# Start Frontend Instructions

## Port 3000 is in use

It looks like port 3000 is being used by another application. 

## Option 1: Use a different port

```bash
cd frontend
npm install  # If not already done
npm run dev -- -p 3001
```

Then visit: http://localhost:3001

## Option 2: Kill the process on port 3000

```bash
# Find what's using port 3000
lsof -ti:3000

# Kill it
lsof -ti:3000 | xargs kill -9

# Then start frontend normally
cd frontend
npm install
npm run dev
```

## Option 3: Check if frontend is already running

The frontend might already be running. Check:
- http://localhost:3000/dashboard
- http://localhost:3000/api/health (should fail - that's the backend)

If you see the AFTP portal pages, it's working!
