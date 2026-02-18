# Quick Start Guide

## Fix Script Permissions

Run this command first:
```bash
chmod +x start-api.sh
chmod +x test-all-endpoints.js
```

## Start API

**Option 1: Use the script**
```bash
./start-api.sh
```

**Option 2: Manual start**
```bash
# Clear port 5002
lsof -ti:5002 | xargs kill -9 2>/dev/null

# Start API
dotnet run --urls "http://localhost:5002"
```

## Run Tests

In a **new terminal window**:
```bash
cd api
node test-all-endpoints.js
```

## Verify API is Running

```bash
curl http://localhost:5002/api/health
```

You should see:
```json
{
  "status": "healthy",
  "database": "connected",
  "tables": [...]
}
```
