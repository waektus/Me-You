import 'dotenv/config'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { createClient } from '@supabase/supabase-js'
import { eq } from 'drizzle-orm'

import { db } from './index'
import { artworks, quests } from './schema'

const SUPABASE_URL = process.env.SUPABASE_URL ?? ''
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
const SUPABASE_STORAGE_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET ?? 'quest-photos'

const APPLY = process.argv.includes('--apply')
const KEEP_OLD = process.argv.includes('--keep-old')

function extractStoragePath(url: string): string | null {
  const marker = `/storage/v1/object/public/${SUPABASE_STORAGE_BUCKET}/`
  const idx = url.indexOf(marker)
  if (idx === -1) return null
  return decodeURIComponent(url.slice(idx + marker.length).split('?')[0])
}

function isWebp(urlOrPath: string): boolean {
  return /\.webp(\?|$)/i.test(urlOrPath)
}

function convertBufferToWebp(inputBuf: Buffer, tempDir: string): Buffer {
  const inPath = join(tempDir, 'input.img')
  const outPath = join(tempDir, 'output.webp')
  writeFileSync(inPath, inputBuf)

  execFileSync(
    'python',
    [
      '-c',
      `import sys
from PIL import Image, ImageOps
im = Image.open(sys.argv[1])
im = ImageOps.exif_transpose(im)
if im.mode in ('RGBA', 'LA') or (im.mode == 'P' and 'transparency' in im.info):
    im = im.convert('RGBA')
else:
    im = im.convert('RGB')
im.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
im.save(sys.argv[2], 'WEBP', quality=82, method=6)`,
      inPath,
      outPath,
    ],
    { stdio: 'pipe' },
  )

  return readFileSync(outPath)
}

async function main() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env')
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  })

  const questRows = await db
    .select({
      id: quests.id,
      photoUrl: quests.photoUrl,
      senderPhotoUrl: quests.senderPhotoUrl,
      receiverPhotoUrl: quests.receiverPhotoUrl,
    })
    .from(quests)

  const artRows = await db
    .select({
      id: artworks.id,
      imageUrl: artworks.imageUrl,
      storagePath: artworks.storagePath,
    })
    .from(artworks)

  type Task =
    | {
        table: 'quests'
        id: number
        column: 'photoUrl' | 'senderPhotoUrl' | 'receiverPhotoUrl'
        url: string
        storagePath: string
      }
    | {
        table: 'artworks'
        id: number
        url: string
        storagePath: string
      }

  const tasks: Task[] = []

  for (const q of questRows) {
    const cols = ['photoUrl', 'senderPhotoUrl', 'receiverPhotoUrl'] as const
    for (const column of cols) {
      const url = q[column]
      if (!url || isWebp(url)) continue
      const storagePath = extractStoragePath(url)
      if (!storagePath) continue
      tasks.push({ table: 'quests', id: q.id, column, url, storagePath })
    }
  }

  for (const a of artRows) {
    if (!a.imageUrl || isWebp(a.imageUrl)) continue
    const storagePath = a.storagePath || extractStoragePath(a.imageUrl)
    if (!storagePath) continue
    tasks.push({ table: 'artworks', id: a.id, url: a.imageUrl, storagePath })
  }

  console.log(
    JSON.stringify(
      {
        mode: APPLY ? 'APPLY' : 'DRY-RUN',
        bucket: SUPABASE_STORAGE_BUCKET,
        questsTotal: questRows.length,
        artworksTotal: artRows.length,
        nonWebpToConvert: tasks.length,
        breakdown: {
          quests: tasks.filter((t) => t.table === 'quests').length,
          artworks: tasks.filter((t) => t.table === 'artworks').length,
        },
        samplePaths: tasks.slice(0, 5).map((t) => t.storagePath),
      },
      null,
      2,
    ),
  )

  if (!APPLY || tasks.length === 0) {
    process.exit(0)
  }

  const tempDir = mkdtempSync(join(tmpdir(), 'me-you-webp-'))
  let totalBefore = 0
  let totalAfter = 0
  let converted = 0
  let failed = 0

  try {
    for (const task of tasks) {
      try {
        const res = await fetch(task.url)
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`)
        }
        const origBuf = Buffer.from(await res.arrayBuffer())
        const webpBuf = convertBufferToWebp(origBuf, tempDir)
        const newPath = task.storagePath.replace(/\.[^/.]+$/, '') + '.webp'

        const { error: uploadErr } = await supabase.storage
          .from(SUPABASE_STORAGE_BUCKET)
          .upload(newPath, webpBuf, {
            contentType: 'image/webp',
            upsert: true,
          })

        if (uploadErr) throw uploadErr

        const { data: publicData } = supabase.storage
          .from(SUPABASE_STORAGE_BUCKET)
          .getPublicUrl(newPath)

        const newUrl = publicData.publicUrl

        if (task.table === 'quests') {
          await db
            .update(quests)
            .set({ [task.column]: newUrl })
            .where(eq(quests.id, task.id))
        } else {
          await db
            .update(artworks)
            .set({ imageUrl: newUrl, storagePath: newPath })
            .where(eq(artworks.id, task.id))
        }

        if (!KEEP_OLD && newPath !== task.storagePath) {
          await supabase.storage
            .from(SUPABASE_STORAGE_BUCKET)
            .remove([task.storagePath])
        }

        totalBefore += origBuf.length
        totalAfter += webpBuf.length
        converted += 1
        console.log(
          `OK [${converted}/${tasks.length}] ${task.storagePath} (${Math.round(origBuf.length / 1024)}KB -> ${Math.round(webpBuf.length / 1024)}KB)`,
        )
      } catch (err) {
        failed += 1
        console.error(`FAIL ${task.storagePath}:`, err)
      }
    }
  } finally {
    rmSync(tempDir, { recursive: true, force: true })
  }

  console.log(
    JSON.stringify(
      {
        converted,
        failed,
        beforeMB: Number((totalBefore / 1024 / 1024).toFixed(2)),
        afterMB: Number((totalAfter / 1024 / 1024).toFixed(2)),
        savedPercent:
          totalBefore > 0
            ? Math.round((1 - totalAfter / totalBefore) * 100)
            : 0,
      },
      null,
      2,
    ),
  )

  process.exit(failed > 0 ? 1 : 0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
