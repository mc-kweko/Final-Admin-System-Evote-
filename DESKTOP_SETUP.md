# Convergence Admin System - Desktop App Setup

## 🚀 Quick Start (Windows)

### Installation on Your Laptop

1. **Download the Installer:**
   - Navigate to `Final Vote Distro\Admin System\release\`
   - Download `Convergence Admin System Setup 0.1.0.exe` (recommended)

2. **Run the Installer:**
   - Double-click the `.exe` file
   - Accept the default installation directory
   - The app will be installed to `C:\Program Files\Convergence Admin System\`
   - Shortcuts will be created on Desktop and Start Menu

3. **First Run:**
   - Click the Desktop shortcut or Start Menu entry
   - The app will open locally on `http://localhost:3000/admin`
   - Log in with your admin credentials
   - Database will initialize on first run

### Database Setup
The desktop app requires a PostgreSQL database. Before running the installed app:

```powershell
# If you haven't initialized the database yet
cd "Admin System"
pnpm db:migrate
```

This creates all required tables in your Supabase PostgreSQL instance.

---

## 📦 Available Installers

| File | Size | When to Use |
|------|------|------------|
| `Convergence Admin System Setup 0.1.0.exe` | 143.55 MB | **Start here** - Traditional installer with uninstall support |
| `Convergence Admin System 0.1.0.exe` | 143.33 MB | Portable - run from USB or folder without installation |

---

## 🔧 Development Commands

Run these from the `Admin System` folder:

### Development Mode
```bash
pnpm desktop:dev
```
Starts both Next.js dev server and Electron app. Changes auto-reload.

### Build for Windows
```bash
pnpm desktop:build:win
# Output: Admin System/release/
#   - Convergence Admin System Setup 0.1.0.exe (NSIS installer)
#   - Convergence Admin System 0.1.0.exe (Portable)
```

### Build for macOS (requires macOS)
```bash
pnpm desktop:build:mac
# Output: Admin System/release/
#   - Convergence Admin System-0.1.0.dmg (Disk Image)
#   - Convergence Admin System-0.1.0.zip
```

### Build for Linux
```bash
pnpm desktop:build:linux
# Output: Admin System/release/
#   - Convergence Admin System-0.1.0.AppImage
#   - Convergence Admin System-0.1.0.deb (Debian package)
```

### Build All Platforms at Once
```bash
pnpm desktop:build:all
```

---

## 🌐 Environment Variables

The desktop app uses the same environment variables as the web portal:

**Required:**
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key

**Optional for Portal Linking:**
- `VOTING_PORTAL_URL` - External Vercel URL of voting portal
  - Example: `https://your-portal.vercel.app`
  - If set, admin can generate links to voting portal for students
  - If not set, admin links feature disabled

Environment variables are loaded from:
1. `.env.local` (highest priority)
2. `.env`
3. System environment variables

---

## 🖥️ Application Architecture

```
Electron (Desktop Shell)
    ↓
http://localhost:3000/admin (Next.js Server)
    ↓
Supabase PostgreSQL (Cloud Database)
```

The app runs as:
- **Server:** Next.js on `http://localhost:3000`
- **Client:** Electron desktop window
- **Database:** Remote Supabase PostgreSQL (all queries server-side)

No data is stored locally; all data syncs via Supabase RLS policies.

---

## 🔑 Key Features

- ✅ Full election management dashboard
- ✅ Multi-school support with isolation
- ✅ Student import/balloting
- ✅ Real-time vote counting
- ✅ Admin audit logs
- ✅ Voting card generation
- ✅ Results export
- ✅ System reset/clear functions

---

## 🐛 Troubleshooting

### App Won't Start
```powershell
# Check if port 3000 is in use
Get-NetTCPConnection -LocalPort 3000 | Stop-Process
```

### Database Connection Error
- Verify `.env` contains correct `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
- Run `pnpm db:migrate` to initialize schema
- Check Supabase dashboard for active connections

### Installer Won't Run
- Disable virus scanner temporarily
- Run as Administrator: right-click → Run as Administrator
- Reinstall .NET Framework if prompted

---

## 📋 Next Steps

1. **Install on Laptop:** Use `Convergence Admin System Setup 0.1.0.exe`
2. **Configure Voting Portal Link:** Set `VOTING_PORTAL_URL` env var to Vercel URL (once deployed)
3. **Deploy Voting Portal:** Web portal should be live on Vercel for student voting
4. **Test End-to-End:** Admin starts election → Voting portal becomes available → Students vote

---

## 📞 Support

For issues with the desktop app:
1. Check `.next/` and `node_modules/` exist
2. Run `pnpm build` manually to test Next.js build
3. Check Supabase dashboard for database status
4. Review error messages in Electron DevTools (F12)
