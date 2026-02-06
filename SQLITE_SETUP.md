# SQLite Setup Guide - Step by Step

## Step 1: Install Visual Studio Build Tools (Required for better-sqlite3)

### Option A: Install Visual Studio Build Tools (Recommended - Smaller Download)

1. **Download Visual Studio Build Tools:**
   - Go to: https://visualstudio.microsoft.com/downloads/
   - Scroll down to "Tools for Visual Studio"
   - Click "Build Tools for Visual Studio 2022" (or latest version)

2. **Install with C++ Workload:**
   - Run the installer
   - Select "C++ build tools" workload
   - Make sure these components are checked:
     - ✅ MSVC v143 - VS 2022 C++ x64/x86 build tools
     - ✅ Windows 10/11 SDK (latest version)
     - ✅ C++ CMake tools for Windows
   - Click "Install"

### Option B: Install Full Visual Studio Community (If you want IDE)

1. Download Visual Studio Community (free): https://visualstudio.microsoft.com/vs/community/
2. During installation, select "Desktop development with C++" workload
3. Install

**Note:** This is a large download (several GB). The Build Tools option is smaller (~3-4 GB).

---

## Step 2: Verify Python Installation

After installing Python and adding it to PATH, **restart your terminal/PowerShell** for PATH changes to take effect.

Then verify Python is accessible:

```powershell
python --version
```

If that doesn't work, try:
```powershell
py --version
```

Or check common installation paths:
- `C:\Python3x\python.exe`
- `C:\Users\YourName\AppData\Local\Programs\Python\Python3x\python.exe`
- `C:\Program Files\Python3x\python.exe`

---

## Step 3: Set npm Python Path

Once you know your Python path, set it for npm:

```powershell
npm config set python "C:\Path\To\python.exe"
```

**Example:**
```powershell
npm config set python "C:\Python311\python.exe"
```

Or if Python is in your PATH and accessible:
```powershell
npm config set python "$(where.exe python)"
```

---

## Step 4: Install Dependencies

Now install the npm packages:

```powershell
npm install
```

This should now compile `better-sqlite3` successfully.

---

## Step 5: Initialize Database

```powershell
npm run db:push
```

This creates the SQLite database file (`data.sqlite`) with all tables.

---

## Step 6: Run the Application

```powershell
npm run dev
```

The app will start on `http://localhost:5000`

---

## Troubleshooting

### If npm install still fails:

1. **Make sure Visual Studio Build Tools are installed** (Step 1)
2. **Restart your terminal** after installing Python
3. **Verify Python path:**
   ```powershell
   python --version
   ```
4. **Set npm config explicitly:**
   ```powershell
   npm config set python "C:\Full\Path\To\python.exe"
   ```
5. **Try installing with verbose output:**
   ```powershell
   npm install --verbose
   ```

### Alternative: Use Pre-built Binary

If compilation still fails, you can try installing a pre-built binary:

```powershell
npm install better-sqlite3 --build-from-source=false
```

But this may not work on all systems, so compilation is preferred.

### Check if Build Tools are Installed

Look for these in your Start Menu:
- "Visual Studio Installer"
- "Developer Command Prompt for VS"

If you see these, Build Tools are installed.

---

## Quick Reference

```powershell
# 1. Verify Python
python --version

# 2. Set npm Python path (adjust path as needed)
npm config set python "C:\Python311\python.exe"

# 3. Install dependencies
npm install

# 4. Initialize database
npm run db:push

# 5. Run app
npm run dev
```
