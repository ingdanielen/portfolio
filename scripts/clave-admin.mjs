// Creates a one-time activation key for /admin.
// The site only keeps its SHA-256; the link itself goes to a file that git ignores.
// Run again to reset a forgotten password: npm run admin:clave, publish, open the new link.
import { createHash, randomBytes } from "node:crypto"
import { writeFileSync } from "node:fs"

const site = (process.argv[2] || "https://portfolio-rho-ivory-sbq3jfbkkh.vercel.app").replace(/\/+$/, "")
const key = randomBytes(32).toString("base64url")
const hash = createHash("sha256").update(key).digest("hex")

writeFileSync("src/lib/server/setup-key.ts", `/** SHA-256 of the one-time activation key. Safe to publish: the key is 256 random bits. Created by scripts/clave-admin.mjs */\nexport const SETUP_KEY_HASH = "${hash}"\n`)
writeFileSync("acceso-admin.local.txt", `ACCESO AL PANEL (no compartas este archivo)

1. Abre este enlace cuando el sitio esté publicado. Sirve una sola vez:
   ${site}/admin/activar#${key}

2. Elige tu contraseña. Desde ahí entras siempre en:
   ${site}/admin

Para probar en este computador (npm run dev):
   http://localhost:3000/admin/activar#${key}

Si olvidas la contraseña: ejecuta "npm run admin:clave", publica el sitio y abre el enlace nuevo.
`)
console.log("Listo. El enlace de activación está en acceso-admin.local.txt")
