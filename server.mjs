import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const logFile = path.join(rootDir, 'dev.log');
const clientIndex = path.join(rootDir, 'client', 'dist', 'index.html');
const backendEntry = path.join(rootDir, 'backend', 'dist', 'server.js');

// Prevent crashes when launched with closed stdout/stderr pipes or detached shells
process.stdout.on('error', () => {});
process.stderr.on('error', () => {});
process.on('SIGHUP', () => {});
process.on('SIGPIPE', () => {});

function formatError(err) {
  if (err instanceof Error) {
    return err.stack || `${err.name}: ${err.message}`;
  }
  try {
    return typeof err === 'string' ? err : JSON.stringify(err);
  } catch {
    return String(err);
  }
}

function appendDevLog(message) {
  const line = `[${new Date().toISOString()}] ${message}\n`;
  try {
    fs.appendFileSync(logFile, line, 'utf8');
  } catch {
    // Never crash on log write failure
  }
}

function logStartup(message) {
  appendDevLog(message);
  try {
    process.stdout.write(`[server.mjs] ${message}\n`);
  } catch {
    // Ignore closed pipe errors
  }
}

process.on('uncaughtException', (err) => {
  appendDevLog(`UNCAUGHT_EXCEPTION: ${formatError(err)}`);
});

process.on('unhandledRejection', (reason) => {
  appendDevLog(`UNHANDLED_REJECTION: ${formatError(reason)}`);
});

const rawPort = process.env.PORT;
const nginxPort = process.env.NGINX_PORT;
const controlPlanePort = process.env.CONTROL_PLANE_PORT || '8000';
if (
  !rawPort ||
  rawPort === '8080' ||
  rawPort === controlPlanePort ||
  (nginxPort && rawPort === nginxPort)
) {
  process.env.PORT = process.env.DEFAULT_APP_PORT || '3000';
}
const appPort = Number(process.env.PORT) || 3000;

logStartup(`Starting server.mjs (pid=${process.pid}, node=${process.version}, port=${appPort}, cwd=${rootDir})`);

function runBackgroundBuild(scriptName) {
  return new Promise((resolve) => {
    logStartup(`Starting background build: npm run ${scriptName}`);
    const child = spawn('npm', ['run', scriptName], {
      cwd: rootDir,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: process.env,
    });

    const pipeOutput = (label, chunk) => {
      const text = chunk.toString('utf8').trimEnd();
      if (text) {
        appendDevLog(`[build:${scriptName}:${label}] ${text}`);
      }
    };

    child.stdout?.on('data', (chunk) => pipeOutput('out', chunk));
    child.stderr?.on('data', (chunk) => pipeOutput('err', chunk));
    child.on('error', (err) => {
      appendDevLog(`[build:${scriptName}] spawn error: ${formatError(err)}`);
      resolve(1);
    });
    child.on('close', (code) => {
      logStartup(`Background build finished: npm run ${scriptName} (exit=${code ?? 'null'})`);
      resolve(code ?? 1);
    });
  });
}

async function startBackend() {
  logStartup(`Importing backend entry: ${backendEntry}`);
  await import(pathToFileURL(backendEntry).href);
}

const hasClient = fs.existsSync(clientIndex);
const hasBackend = fs.existsSync(backendEntry);

if (!hasBackend) {
  let buildState = 'building';
  let lastBuildError = '';

  const placeholderServer = http.createServer((req, res) => {
    const url = req.url || '/';
    if (url.startsWith('/api/')) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          status: buildState,
          message:
            buildState === 'failed'
              ? `Build failed: ${lastBuildError}`
              : 'Application is building in the background. Please retry shortly.',
        }),
      );
      return;
    }

    const html =
      buildState === 'failed'
        ? `<!doctype html><html><head><title>Build Failed</title></head><body><h1>Build failed</h1><p>${lastBuildError}</p><p>Check /app/applet/dev.log for details.</p></body></html>`
        : '<!doctype html><html><head><meta http-equiv="refresh" content="3"><title>Building...</title></head><body><h1>Starting Shri Ram Naam Jap Counter...</h1><p>Initial build is running in the background. This page refreshes automatically.</p></body></html>';

    res.writeHead(buildState === 'failed' ? 500 : 200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(html);
  });

  placeholderServer.on('error', (err) => {
    appendDevLog(`Placeholder server error: ${formatError(err)}`);
  });

  placeholderServer.listen(appPort, '0.0.0.0', () => {
    logStartup(`Placeholder server bound on 0.0.0.0:${appPort} while dist builds in background`);
  });

  void (async () => {
    if (!hasClient) {
      const clientCode = await runBackgroundBuild('build:client');
      if (clientCode !== 0) {
        buildState = 'failed';
        lastBuildError = `build:client exited with code ${clientCode}`;
        return;
      }
    }

    const backendCode = await runBackgroundBuild('build:backend');
    if (backendCode !== 0 || !fs.existsSync(backendEntry)) {
      buildState = 'failed';
      lastBuildError = `build:backend exited with code ${backendCode}`;
      return;
    }

    logStartup('Background build complete; handing off port to backend server.');
    placeholderServer.closeAllConnections?.();
    placeholderServer.close(async () => {
      try {
        await startBackend();
      } catch (err) {
        appendDevLog(`Backend startup failed after build: ${formatError(err)}`);
      }
    });
  })();
} else {
  if (!hasClient) {
    void runBackgroundBuild('build:client');
  }
  try {
    await startBackend();
  } catch (err) {
    appendDevLog(`Backend startup failed: ${formatError(err)}`);
  }
}

