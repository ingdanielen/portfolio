import "server-only"
import { unstable_cache } from "next/cache"
import { DEFAULT_SETTINGS, cleanSettings, type SiteSettings } from "@/lib/settings"
import { readDoc, storageMode, updateDoc } from "./store"

const KEY = "admin/sitio.json"

const read = async (): Promise<SiteSettings> => {
  const doc = await readDoc<unknown>(KEY)
  return doc ? cleanSettings(doc.data).settings : DEFAULT_SETTINGS
}

/** For the public pages: cached, refreshed the moment the panel saves. */
const cached = unstable_cache(read, ["site-settings"], { tags: ["site-settings"], revalidate: 3600 })

export async function getSettings(): Promise<SiteSettings> {
  if (storageMode() === "none") return DEFAULT_SETTINGS
  try { return await cached() } catch (e) {
    console.error("settings:", e) // the site never goes down because of the panel
    return DEFAULT_SETTINGS
  }
}

export const getSettingsFresh = read

export async function saveSettings(s: SiteSettings) {
  await updateDoc<unknown>(KEY, () => ({}), () => s)
}
