import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export interface CdpVersionInfo {
  Browser: string;
  'Protocol-Version': string;
  webSocketDebuggerUrl: string;
}

export interface CdpTargetInfo {
  id: string;
  title: string;
  type: string;
  url: string;
  webSocketDebuggerUrl?: string;
}

export const COURSERA_CDP_LAUNCH_CMD =
  '& "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --remote-debugging-port=9222 --user-data-dir="$env:LOCALAPPDATA\\hankan-chrome-cdp" "https://www.coursera.org"';

export async function getCdpVersion(baseUrl = 'http://127.0.0.1:9222'): Promise<CdpVersionInfo> {
  const res = await fetch(`${baseUrl}/json/version`, { signal: AbortSignal.timeout(3000) });
  if (!res.ok) throw new Error(`CDP /json/version HTTP ${res.status}`);
  return (await res.json()) as CdpVersionInfo;
}

export async function listCdpTargets(baseUrl = 'http://127.0.0.1:9222'): Promise<CdpTargetInfo[]> {
  const res = await fetch(`${baseUrl}/json/list`, { signal: AbortSignal.timeout(3000) });
  if (!res.ok) throw new Error(`CDP /json/list HTTP ${res.status}`);
  return (await res.json()) as CdpTargetInfo[];
}

export interface CdpSession {
  send<T = unknown>(method: string, params?: Record<string, unknown>): Promise<T>;
  evaluate<T = unknown>(expression: string): Promise<T>;
  navigate(url: string, waitMs?: number): Promise<void>;
  on(event: string, handler: (params: Record<string, unknown>) => void): () => void;
  close(): void;
}

export async function connectCdp(wsUrl: string): Promise<CdpSession> {
  const ws = new WebSocket(wsUrl);
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`CDP WebSocket timeout: ${wsUrl}`)), 10000);
    ws.addEventListener('open', () => { clearTimeout(timer); resolve(); }, { once: true });
    ws.addEventListener('error', (err) => { clearTimeout(timer); reject(err); }, { once: true });
  });

  let nextId = 1;
  const pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
  const listeners = new Map<string, Set<(params: Record<string, unknown>) => void>>();

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data)) as {
      id?: number;
      method?: string;
      params?: Record<string, unknown>;
      result?: unknown;
      error?: { message?: string; code?: number };
    };
    if (typeof msg.id === 'number') {
      const entry = pending.get(msg.id);
      if (!entry) return;
      pending.delete(msg.id);
      if (msg.error) entry.reject(new Error(`CDP ${msg.error.code ?? ''}: ${msg.error.message ?? 'Unknown error'}`));
      else entry.resolve(msg.result);
    } else if (msg.method) {
      const set = listeners.get(msg.method);
      if (set) {
        for (const fn of set) fn(msg.params ?? {});
      }
    }
  });

  ws.addEventListener('close', () => {
    for (const [, entry] of pending) entry.reject(new Error('CDP WebSocket closed'));
    pending.clear();
  });

  const send = <T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      if (ws.readyState !== WebSocket.OPEN) {
        reject(new Error(`CDP WebSocket not open (state=${ws.readyState})`));
        return;
      }
      const id = nextId++;
      pending.set(id, { resolve: resolve as (v: unknown) => void, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  const evaluate = async <T = unknown>(expression: string): Promise<T> => {
    const res = await send<{
      result?: { type: string; value?: T; description?: string };
      exceptionDetails?: { text?: string; exception?: { description?: string } };
    }>('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      const detail = res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'JS evaluation failed';
      throw new Error(detail);
    }
    return res.result?.value as T;
  };

  const on = (event: string, handler: (params: Record<string, unknown>) => void) => {
    let set = listeners.get(event);
    if (!set) {
      set = new Set();
      listeners.set(event, set);
    }
    set.add(handler);
    return () => { set?.delete(handler); };
  };

  const navigate = async (url: string, waitMs = 1500) => {
    await send('Page.enable');
    let loaded = false;
    const off = on('Page.loadEventFired', () => { loaded = true; });
    await send('Page.navigate', { url });
    const deadline = Date.now() + 20000;
    while (!loaded && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 150));
    }
    off();
    if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs));
  };

  return {
    send,
    evaluate,
    navigate,
    on,
    close: () => {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) ws.close();
    },
  };
}

export async function findOrCreatePageTarget(baseUrl: string, preferredHost?: string): Promise<{ target: CdpTargetInfo; created: boolean }> {
  const targets = await listCdpTargets(baseUrl);
  const pages = targets.filter((t) => t.type === 'page' && t.webSocketDebuggerUrl);
  if (preferredHost) {
    const match = pages.find((t) => t.url.includes(preferredHost));
    if (match) return { target: match, created: false };
  }
  const res = await fetch(`${baseUrl}/json/new?about:blank`, { method: 'PUT' });
  if (!res.ok) {
    const fallback = pages[0];
    if (fallback) return { target: fallback, created: false };
    throw new Error(`CDP /json/new failed: HTTP ${res.status}`);
  }
  const target = (await res.json()) as CdpTargetInfo;
  return { target, created: true };
}

export async function closePageTarget(baseUrl: string, targetId: string): Promise<void> {
  try {
    await fetch(`${baseUrl}/json/close/${targetId}`);
  } catch {
    // ignore cleanup error
  }
}

export function findBrowserBinary(): string {
  const candidates = process.platform === 'win32'
    ? [
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        join(process.env.LOCALAPPDATA ?? '', 'Google\\Chrome\\Application\\chrome.exe'),
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      ]
    : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  for (const p of candidates) {
    if (p && existsSync(p)) return p;
  }
  throw new Error('No Chrome/Edge executable found on this machine.');
}

export interface IsolatedChromeHandle {
  baseUrl: string;
  userDataDir: string;
  process: ChildProcess;
  close(): Promise<void>;
}

export async function launchIsolatedChrome(port: number, startUrl = 'about:blank', headless = true): Promise<IsolatedChromeHandle> {
  const bin = findBrowserBinary();
  const userDataDir = await mkdtemp(join(tmpdir(), `hankan-cdp-${port}-`));
  const args = [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    ...(headless ? ['--headless=new', '--disable-gpu'] : []),
    startUrl,
  ];
  const proc = spawn(bin, args, { stdio: 'ignore', windowsHide: headless });
  const baseUrl = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    try {
      await getCdpVersion(baseUrl);
      return {
        baseUrl,
        userDataDir,
        process: proc,
        close: async () => {
          try { proc.kill(); } catch { /* ignore */ }
          await new Promise((r) => setTimeout(r, 400));
          await rm(userDataDir, { recursive: true, force: true }).catch(() => {});
        },
      };
    } catch {
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  try { proc.kill(); } catch { /* ignore */ }
  await rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  throw new Error(`Isolated Chrome on port ${port} failed to start within 15s`);
}
