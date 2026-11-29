// Tiny JSON-file store for submitted applications. Good enough for a prototype; the finale
// version would move to a real database.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export class Store {
  constructor(file) {
    this.file = file;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    this.items = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
    this.writing = Promise.resolve();
  }

  save() {
    // Serialise writes and replace the file atomically so a crash never leaves half a file.
    const snapshot = JSON.stringify(this.items, null, 2);
    this.writing = this.writing.then(async () => {
      const tmp = `${this.file}.tmp`;
      await fs.promises.writeFile(tmp, snapshot);
      await fs.promises.rename(tmp, this.file);
    });
    return this.writing;
  }

  newRef() {
    const year = new Date().getFullYear();
    for (;;) {
      const ref = `FS-${year}-${String(crypto.randomInt(0, 100000)).padStart(5, '0')}`;
      if (!this.get(ref)) return ref;
    }
  }

  get(ref) {
    return this.items.find((a) => a.ref === ref) ?? null;
  }

  async add(app) {
    this.items.push(app);
    await this.save();
    return app;
  }

  async update(ref, patch) {
    const app = this.get(ref);
    if (!app) return null;
    Object.assign(app, patch, { updatedAt: new Date().toISOString() });
    await this.save();
    return app;
  }

  all() {
    return [...this.items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
