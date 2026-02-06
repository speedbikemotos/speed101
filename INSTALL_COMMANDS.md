# Installation Commands - Run in Developer Command Prompt

## Important: Use Developer Command Prompt

Open "Developer Command Prompt for VS 2026" (or "x64 Native Tools Command Prompt")

## Step 1: Set Environment Variables

In the Developer Command Prompt, run:

```cmd
set PYTHON=C:\Users\Contact SSPC\AppData\Local\Programs\Python\Python312\python.exe
set GYP_MSVS_VERSION=2022
```

## Step 2: Navigate to Project

```cmd
cd "C:\Users\Contact SSPC\Desktop\Sales-Tracker"
```

## Step 3: Install Dependencies

```cmd
npm install
```

## Step 4: Initialize Database

```cmd
npm run db:push
```

## Step 5: Run Application

```cmd
npm run dev
```

---

## Alternative: One-Line Command

You can also combine steps 1-3:

```cmd
set PYTHON=C:\Users\Contact SSPC\AppData\Local\Programs\Python\Python312\python.exe && set GYP_MSVS_VERSION=2022 && cd "C:\Users\Contact SSPC\Desktop\Sales-Tracker" && npm install
```

---

## If Still Having Issues

Try installing better-sqlite3 directly with explicit flags:

```cmd
cd "C:\Users\Contact SSPC\Desktop\Sales-Tracker"
set PYTHON=C:\Users\Contact SSPC\AppData\Local\Programs\Python\Python312\python.exe
set GYP_MSVS_VERSION=2022
npm install better-sqlite3 --build-from-source
```

Then continue with the rest:
```cmd
npm install
npm run db:push
npm run dev
```
