# Fixed Desktop App - Test Instructions

## ✅ What Was Fixed

The Electron app now **automatically starts the Next.js server** when you launch it. Previously:
- The app window would open blank
- The server wasn't running on port 3000
- No content could load

## 🧪 How to Test the Fixed Version

### Option 1: Test the Portable Executable (Fastest) 
The portable exe was already built with the fix:

**File:** `Admin System/release/Convergence Admin System 0.1.0.exe`

1. **Close any existing instances** of the app
2. **Double-click** the exe
3. **Wait 5-10 seconds** for the Next.js server to start
4. The app dashboard should load

### Option 2: Reinstall Using the Setup Wizard
If you want to reinstall with the new version:

1. **Uninstall** the old version (Control Panel → Programs → Uninstall)
2. **Rebuild the NSIS installer:**
   ```powershell
   cd "Admin System"
   pnpm exec electron-builder --win --config.nsis.oneClick=false
   ```
3. **Run** `Convergence Admin System Setup 0.1.0.exe` from `release/` folder
4. **Launch** from Start Menu or Desktop shortcut

## 🔍 Troubleshooting the Fixed App

### Still Seeing a Blank Window?

**Check 1: Is the server starting?**
```powershell
# While the app is open, check if server is running
netstat -ano | findstr :3000
```
Should show a process listening on port 3000.

**Check 2: Environment variables**
- Verify `.env` file exists in `Admin System/` folder
- Confirm these variables are set:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`

**Check 3: Port 3000 conflicts**
```powershell
# Kill any process on port 3000
Get-Process | Where-Object {$_.ProcessName -like "*node*"} | Stop-Process -Force
```

**Check 4: Database not initialized**
```powershell
cd "Admin System"
pnpm db:migrate
```

### Error Messages Appearing?

The app now shows helpful error messages:

- **"Connection Error"** - Database not configured or unreachable
- **"Server Startup Failed"** - Check .env variables and database connection

## 📊 How the Fixed App Works

```
1. User runs Convergence Admin System 0.1.0.exe
   ↓
2. Electron starts and loads desktop/main.cjs
   ↓
3. New code spawns: pnpm start (Next.js server)
   ↓
4. Waits for http://localhost:3000/admin to respond (max 30 seconds)
   ↓
5. Once server is ready, loads the admin dashboard in the Electron window
   ↓
6. When user closes the app, server process is automatically killed
```

## 🚀 Next Steps After Testing

1. **Verify the app loads with your dashboard**
2. **Test login** with admin credentials
3. **Try creating an election** and managing ballot
4. **Deploy to Vercel** (for the Voting Portal) so students can vote
5. **Set `VOTING_PORTAL_URL`** env variable to enable admin linking

---

**Need more help?** Check the detailed setup guide: `Admin System/DESKTOP_SETUP.md`
