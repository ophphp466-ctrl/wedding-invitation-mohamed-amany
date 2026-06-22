import { Hono } from 'hono'
import { cors } from 'hono/cors'

type Bindings = {
  WISHES?: KVNamespace
  ASSETS?: { fetch: (req: Request) => Promise<Response> }
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('/api/*', cors())

// In-memory fallback store (used when KV is not bound, e.g. local dev)
const memoryWishes: Wish[] = [
  { name: 'عائلة العروسين', attendance: 'نعم سأحضر', message: 'ألف مبروك يا أحلى عروسين، عقبال الفرحة الكبيرة وتعمرون بيتكم بالحب 🤍', at: Date.now() - 86400000 },
  { name: 'أصدقاء العمر', attendance: 'نعم سأحضر', message: 'بالرفاء والبنين، يا رب يديم عليكم المحبة والسعادة 🌿', at: Date.now() - 43200000 },
  { name: 'خالة أماني', attendance: 'نعم سأحضر', message: 'فرحتي بكم لا توصف، ربنا يسعدكم ويتمم لكم على خير 💍', at: Date.now() - 7200000 }
]

interface Wish {
  name: string
  attendance: string
  event?: string
  guests?: number
  message: string
  at: number
}

const KV_KEY = 'wishes:list'

async function readWishes(c: any): Promise<Wish[]> {
  const kv = c.env?.WISHES as KVNamespace | undefined
  if (kv) {
    const raw = await kv.get(KV_KEY)
    if (raw) {
      try { return JSON.parse(raw) as Wish[] } catch { return [] }
    }
    return []
  }
  return memoryWishes
}

async function writeWishes(c: any, list: Wish[]): Promise<void> {
  const kv = c.env?.WISHES as KVNamespace | undefined
  if (kv) {
    await kv.put(KV_KEY, JSON.stringify(list.slice(-200)))
  }
}

// GET wishes
app.get('/api/wishes', async (c) => {
  const list = await readWishes(c)
  const sorted = [...list].sort((a, b) => b.at - a.at)
  return c.json({ ok: true, wishes: sorted })
})

// POST rsvp / wish
app.post('/api/rsvp', async (c) => {
  let body: any = {}
  try { body = await c.req.json() } catch { return c.json({ ok: false, error: 'invalid' }, 400) }

  const name = (body.name || '').toString().trim().slice(0, 60)
  if (!name) return c.json({ ok: false, error: 'name_required' }, 400)

  const wish: Wish = {
    name,
    attendance: (body.attendance || 'نعم سأحضر').toString().slice(0, 40),
    event: (body.event || '').toString().slice(0, 40),
    guests: Math.max(0, Math.min(20, parseInt(body.guests, 10) || 0)),
    message: (body.message || '').toString().trim().slice(0, 280),
    at: Date.now()
  }

  const list = await readWishes(c)
  list.push(wish)
  await writeWishes(c, list)
  if (!c.env?.WISHES) memoryWishes.push(wish) // keep memory store in sync

  return c.json({ ok: true, wish })
})

// Serve the main page from the static asset bundle
app.get('/', async (c) => {
  if (c.env?.ASSETS) {
    const url = new URL(c.req.url)
    url.pathname = '/static/index.html'
    const res = await c.env.ASSETS.fetch(new Request(url.toString(), { method: 'GET' }))
    if (res.ok) {
      const html = await res.text()
      return c.html(html)
    }
  }
  return c.redirect('/static/index.html', 302)
})

// Fallback for static assets
app.get('/static/*', async (c) => {
  if (c.env?.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw)
  }
  return c.notFound()
})

export default app
