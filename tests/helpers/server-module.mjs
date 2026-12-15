import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import * as crypto from "node:crypto";
import { NextResponse } from "next/server.js";
import * as password from "../../src/lib/owner-password.mjs";

/** Isolated real modules with only framework/storage boundaries replaced. */
export function serverModules({ env = {}, mocks = {}, cookie, clock = Date } = {}) {
  const cache = new Map();
  function load(file) {
    if (cache.has(file)) return cache.get(file);
    const exports = {};
    cache.set(file, exports);
    const code = ts.transpileModule(fs.readFileSync(new URL(`../../${file}`, import.meta.url), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText;
    vm.runInNewContext(code, {
      exports, Buffer, URL, URLSearchParams, AbortSignal, Date: clock, Request, Response,
      fetch: mocks.fetch || (() => { throw new Error("Unexpected network request"); }),
      process: { env },
      require(id) {
        if (Object.hasOwn(mocks, id)) return mocks[id];
        if (id === "server-only") return {};
        if (id === "crypto") return crypto;
        if (id === "next/server") return { NextResponse };
        if (id === "next/cache") return { revalidateTag() {}, revalidatePath() {} };
        if (id === "react") return { cache: (fn) => fn };
        if (id === "@upstash/redis") return { Redis: class { constructor() { throw new Error("Unexpected Redis access"); } } };
        if (id === "next/headers") return { cookies: async () => ({ get: (name) => {
          const value = typeof cookie === "string" ? cookie : cookie?.[name];
          return value ? { value } : undefined;
        } }) };
        if (id === "next/navigation") return { redirect: (to) => { throw new Error(`REDIRECT:${to}`); } };
        if (id === "@/lib/owner-password.mjs") return password;
        if (id.startsWith("@/")) return load(`src/${id.slice(2)}.ts`);
        throw new Error(`Unexpected dependency: ${id}`);
      },
    }, { filename: file });
    return exports;
  }
  return load;
}
