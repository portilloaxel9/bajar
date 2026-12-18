// Arma el proyecto Android de quieto (una Trusted Web Activity) a partir de twa-manifest.json.
// Lo corre el workflow android.yml; no hace falta correrlo a mano.
// Uso: node generar.mjs <carpeta de salida> <versionCode>
import { TwaManifest, TwaGenerator, ConsoleLog } from "@bubblewrap/core";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const [out = "build", code] = process.argv.slice(2);
const manifest = await TwaManifest.fromFile(resolve(here, "twa-manifest.json"));
if (code) manifest.appVersionCode = Number(code);
const v = manifest.appVersionName.split(".");
manifest.appVersionName = `${v[0]}.${v[1]}.${manifest.appVersionCode}`;
await new TwaGenerator().createTwaProject(resolve(out), manifest, new ConsoleLog("quieto"));
console.log(`Proyecto listo en ${out}: ${manifest.packageId} ${manifest.appVersionName} (${manifest.appVersionCode})`);
