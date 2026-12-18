// Read/write a JSON file in data/. Writes go one at a time and use
// write-to-temp-then-rename, so the file is never half written.
import { promises as fs } from "fs";
import path from "path";

//
// On Vercel the project folder is read-only, so the files are copied to /tmp the first
// time they're used and changed there. /tmp belongs to one server instance and is wiped
// when Vercel starts a new one, so changes there are temporary (fine for a demo).
//
// data/users.json and data/bookings.json aren't in git (they hold real accounts).
// When one is missing, it starts from the sample in data/seed/.
const SOURCE_DIR = path.join(process.cwd(), "data");
const SEED_DIR = path.join(SOURCE_DIR, "seed");
const DATA_DIR = process.env.VERCEL ? path.join("/tmp", "creators-data") : SOURCE_DIR;

async function readJson(file) {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return undefined;
    throw e;
  }
}

export function jsonFile(name, empty) {
  const file = path.join(DATA_DIR, name);
  let queue = Promise.resolve();

  async function read() {
    // Saved copy → deployed copy (Vercel) → sample data → empty
    for (const dir of [...new Set([DATA_DIR, SOURCE_DIR])].concat(SEED_DIR)) {
      const data = await readJson(path.join(dir, name));
      if (data !== undefined) return data;
    }
    return structuredClone(empty);
  }

  async function write(data) {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data, null, 2) + "\n");
    await fs.rename(tmp, file);
  }

  // fn gets the data, changes it in place, and returns a result
  function update(fn) {
    const run = queue.then(async () => {
      const data = await read();
      const result = await fn(data);
      if (!result?.error) await write(data);
      return result;
    });
    queue = run.catch(() => {});
    return run;
  }

  return { read, update };
}
