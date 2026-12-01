import fs from 'node:fs';
import { parentPort, workerData } from 'node:worker_threads';
import { createDatabase } from './db.js';
import { buildOrderWorkbookFromDb } from './excel.js';

const { dbPath, excelPath } = workerData || {};
if (dbPath && excelPath) {
  const db = createDatabase(dbPath);
  try {
    const buf = buildOrderWorkbookFromDb(db);
    const tmpPath = `${excelPath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, buf);
    fs.renameSync(tmpPath, excelPath);
    parentPort?.postMessage({ ok: true, bytes: buf.length });
  } finally {
    db.close();
  }
}
