import { promises as fs } from "fs";
import path from "path";
import type { HistoryEntry } from "@/types";

/**
 * Storage abstraction for summary history.
 *
 * The default implementation writes JSON to a local file, which is fine for
 * `npm run dev` / a single-instance deployment. Vercel's filesystem is
 * read-only outside of /tmp, so a production deployment should swap this for
 * a real store (e.g. an S3-backed implementation or a database) - that's the
 * one thing to change before shipping to serverless hosting. Implement the
 * same HistoryStore interface and swap the export at the bottom of this file.
 */
export interface HistoryStore {
  list(): Promise<HistoryEntry[]>;
  get(id: string): Promise<HistoryEntry | null>;
  save(entry: HistoryEntry): Promise<void>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "history.json");
const MAX_ENTRIES = 100;

async function ensureDataFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]", "utf-8");
  }
}

async function readAll(): Promise<HistoryEntry[]> {
  await ensureDataFile();
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAll(entries: HistoryEntry[]): Promise<void> {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(entries, null, 2), "utf-8");
}

class LocalFileHistoryStore implements HistoryStore {
  async list(): Promise<HistoryEntry[]> {
    const entries = await readAll();
    return entries.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async get(id: string): Promise<HistoryEntry | null> {
    const entries = await readAll();
    return entries.find((entry) => entry.id === id) ?? null;
  }

  async save(entry: HistoryEntry): Promise<void> {
    const entries = await readAll();
    const withoutExisting = entries.filter((e) => e.id !== entry.id);
    const next = [entry, ...withoutExisting].slice(0, MAX_ENTRIES);
    await writeAll(next);
  }

  async remove(id: string): Promise<void> {
    const entries = await readAll();
    await writeAll(entries.filter((entry) => entry.id !== id));
  }

  async clear(): Promise<void> {
    await writeAll([]);
  }
}

export const historyStore: HistoryStore = new LocalFileHistoryStore();
