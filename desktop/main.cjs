const { app, BrowserWindow, shell, dialog } = require('electron')
const path = require('path')
const http = require('http')
const next = require('next')
const fs = require('fs')
const os = require('os')

const APP_PORT = 4310
const isDev = process.env.ELECTRON_START_URL ? true : false
const startUrl = process.env.ELECTRON_START_URL || `http://127.0.0.1:${APP_PORT}/admin`
let embeddedServer = null
let nextApp = null
const logFile = path.join(os.tmpdir(), 'convergence-admin-desktop.log')

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return
  try {
    const envContent = fs.readFileSync(filePath, 'utf-8')
    envContent.split(/\r?\n/).forEach((line) => {
      const match = line.match(/^([^=:#]+)=(.*)$/)
      if (match) {
        const key = match[1].trim()
        const value = match[2].trim()
        if (!process.env[key]) process.env[key] = value
      }
    })
  } catch (err) {
    log(`Failed to load env file ${filePath}: ${err.message}`)
  }
}

function log(message) {
  const line = `${new Date().toISOString()} ${message}\n`
  try {
    fs.appendFileSync(logFile, line)
  } catch (_) {
    // Intentionally ignore file logging failures.
  }
}

// Check if server is ready
function isServerReady() {
  return new Promise((resolve) => {
    const req = http.get(`http://127.0.0.1:${APP_PORT}/admin`, (res) => {
      req.abort()
      resolve(true)
    })
    req.on('error', () => resolve(false))
    req.setTimeout(2000)
  })
}

// Wait for server to be ready
async function waitForServer(maxAttempts = 60) {
  for (let i = 0; i < maxAttempts; i++) {
    if (await isServerReady()) {
      return true
    }
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  return false
}

function startServer() {
  return new Promise(async (resolve, reject) => {
    if (isDev) {
      resolve()
      return
    }

    try {
      const appDir = path.join(__dirname, '..')
      nextApp = next({
        dev: false,
        dir: appDir,
      })
      log(`Preparing Next app from ${appDir}`)

      await nextApp.prepare()
      const handle = nextApp.getRequestHandler()

      embeddedServer = http.createServer((req, res) => {
        handle(req, res)
      })

      embeddedServer.once('error', (err) => {
        log(`Embedded server error: ${err.message}`)
        reject(err)
      })

      embeddedServer.listen(APP_PORT, '127.0.0.1', () => {
        log(`Embedded server listening on ${APP_PORT}`)
        resolve()
      })
    } catch (err) {
      log(`startServer exception: ${err.message}`)
      reject(err)
    }
  })
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    backgroundColor: '#0b1220',
    title: 'Convergence E-Vote Admin',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: path.join(__dirname, '..', 'public', 'Convergence Logo-distro.png'),
  })

  win.loadURL(startUrl)
  log(`Loading URL: ${startUrl}`)

  win.webContents.on('did-finish-load', async () => {
    log(`did-finish-load url=${win.webContents.getURL()}`)
    try {
      const pageInfo = await win.webContents.executeJavaScript(
        `({ title: document.title, bodyLen: document.body ? document.body.innerText.length : 0, htmlLen: document.documentElement ? document.documentElement.outerHTML.length : 0 })`,
        true
      )
      log(`renderer title="${pageInfo.title}" bodyLen=${pageInfo.bodyLen} htmlLen=${pageInfo.htmlLen}`)
    } catch (err) {
      log(`renderer-inspect error: ${err.message}`)
    }
  })

  win.webContents.on('console-message', (_event, level, message) => {
    log(`renderer-console level=${level} message=${message}`)
  })

  win.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    log(`did-fail-load code=${errorCode} description=${errorDescription}`)
    win.loadURL(`data:text/html,${encodeURIComponent(
      `<html><body style="font-family:Segoe UI,Arial,sans-serif;background:#0b1220;color:#fff;padding:24px;">
        <h2>Convergence Admin failed to load</h2>
        <p>Error: ${errorDescription} (code ${errorCode})</p>
        <p>Log file: ${logFile}</p>
      </body></html>`
    )}`)
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  return win
}

async function startApp() {
  try {
    log('Starting Convergence Admin System...')

    // Ensure env vars are available inside packaged desktop runtime.
    const appDir = path.join(__dirname, '..')
    loadEnvFile(path.join(appDir, '.env'))
    loadEnvFile(path.join(appDir, '.env.local'))

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      dialog.showErrorBox(
        'Configuration Error',
        'Missing Supabase environment variables in desktop package. Please rebuild the app with .env files included.'
      )
      app.quit()
      return
    }

    await startServer()
    
    if (!isDev) {
      log('Waiting for server readiness...')
      const serverReady = await waitForServer()
      if (!serverReady) {
        log('Server readiness timed out')
        dialog.showErrorBox(
          'Server Startup Failed',
          `The application server failed to start after 30 seconds.\n\nCheck log:\n${logFile}`
        )
        app.quit()
        return
      }
      log('Server is ready')
    }

    createWindow()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow()
      }
    })
  } catch (err) {
    log(`Failed to start app: ${err.message}`)
    dialog.showErrorBox('Error', 'Failed to start application:\n\n' + err.message)
    app.quit()
  }
}

app.whenReady().then(() => {
  startApp()
})

app.on('window-all-closed', () => {
  if (embeddedServer) {
    embeddedServer.close()
    embeddedServer = null
  }
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// Handle app termination
process.on('exit', () => {
  if (embeddedServer) {
    embeddedServer.close()
    embeddedServer = null
  }
})
