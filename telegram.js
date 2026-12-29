// لوحة تيليجرام: أزرار التنصيب وربط الأرقام
import fs from 'fs'
import path from 'path'
import { gataJadiBot, installedIds, stopSubBot, cleanUnpaired } from './plugins/تنصيب.js'

const FILE = path.resolve('telegram_users.json')
const load = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')) } catch { return {} } }
const save = (d) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2))

const B = {
  pair: '🎭 تنصيب بوت', mine: '📱 أرقامي', refresh: '🔄 تحديث', settings: '⚙️ الإعدادات', help: '❓ المساعدة',
  channel: '📣 القناة', dev: '👑 المطور', unlink: '🗑️ فصل رقم', lang: '🌐 تغيير اللغة'
}
const keyboard = {
  keyboard: [[B.pair], [B.mine, B.refresh], [B.settings, B.help], [B.channel, B.dev], [B.unlink, B.lang]]
    .map(row => row.map(text => ({ text }))),
  resize_keyboard: true, is_persistent: true
}
const inline = (rows) => ({ inline_keyboard: rows })
const back = [{ text: '↩️ رجوع', callback_data: 'home' }]
const langs = inline([[{ text: '🇲🇦 العربية', callback_data: 'lang_ar' }, { text: '🇬🇧 English', callback_data: 'lang_en' }], back])

export function startTelegram() {
  const token = process.env.TELEGRAM_TOKEN || global.telegramToken
  if (!token) return
  const api = async (method, body = {}) => {
    const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      signal: AbortSignal.timeout(60000)
    })
    const d = await r.json()
    if (!d.ok) throw new Error(d.description)
    return d.result
  }
  const send = (chat_id, text, reply_markup = keyboard, extra = {}) =>
    api('sendMessage', { chat_id, text, reply_markup, disable_web_page_preview: true, ...extra })
      .catch(e => console.warn('[TG]', String(e.message).replaceAll(token, '***')))
  const sessions = () => fs.existsSync(global.rutaJadiBot)
    ? fs.readdirSync(global.rutaJadiBot).filter(n => fs.existsSync(path.join(global.rutaJadiBot, n, 'creds.json'))).length : 0
  const pending = new Map()
  const NAMES = path.resolve('telegram_names.json')
  const names = () => { try { return JSON.parse(fs.readFileSync(NAMES, 'utf8')) } catch { return {} } }
  const drop = (phone) => {
    stopSubBot(phone)
    fs.rmSync(path.join(global.rutaJadiBot, phone), { recursive: true, force: true })
    const users = load(); delete users[phone]; save(users)
  }
  global.__subBotRemoved = (phone, reason) => {
    const users = load(); const chat = users[phone]
    if (!chat) return
    delete users[phone]; save(users)
    if (reason === 'logged_out') send(chat, `🗑️ تم فصل ${phone} من واتساب وحُذفت جلسته.`)
  }
  cleanUnpaired(global.rutaJadiBot)
  const home = (chat) => send(chat, `⚫️ ${global.botName}\n\nاختر من الأزرار بالأسفل لإدارة تنصيب نسختك.\n\n👤 المطور: @${global.telegramOwner}\n🔗 قناة واتساب: ${global.channel}`)

  async function pair(chat, phone, isOwner) {
    if (!global.__mainSocketOpen) return send(chat, '⏳ البوت الأساسي غير متصل بعد. اربطه من Console اللوحة أولاً ثم أعد المحاولة.')
    const users = load()
    const dir = path.join(global.rutaJadiBot, phone)
    if (users[phone] && users[phone] !== chat && !isOwner) return send(chat, '❌ هذا الرقم مربوط من حساب آخر.')
    if (!installedIds().has(phone) && installedIds().size >= global.maxInstalls) return send(chat, `وصلنا للحد الأقصى (${global.maxInstalls}).`)
    users[phone] = chat; save(users)
    await send(chat, `⏳ جارٍ طلب كود الربط للرقم ${phone}…`)
    await gataJadiBot({
      pathGataJadiBot: dir, phoneNumber: phone, fromCommand: true, conn: global.conn, args: [],
      onCode: (code) => send(chat, `🔐 كود ربط واتساب\n\n<code>${code}</code>\n\nافتح واتساب للرقم ${phone}: الأجهزة المرتبطة ← ربط جهاز ← الربط برقم الهاتف.\nأمامك 3 دقائق كحد أقصى للربط، لا تشاركه مع أحد.`, keyboard, { parse_mode: 'HTML' }),
      onOpen: () => send(chat, `✅ تم ربط ${phone} بنجاح. اكتب .menu في واتساب.`),
      onFail: () => send(chat, `❌ لم يكتمل الربط. اضغط «${B.pair}» لطلب كود جديد.`)
    })
  }

  function unlink(chat, phone, isOwner) {
    const users = load()
    if (users[phone] !== chat && !isOwner) return send(chat, '❌ لم أجد هذا الرقم في حسابك.')
    drop(phone)
    return send(chat, `🗑️ حُذفت جلسة ${phone}. افصل الجهاز من واتساب أيضاً إذا بقي ظاهراً.`)
  }

  async function onMessage(msg) {
    if (msg.chat.type !== 'private' || !msg.text) return
    const chat = msg.chat.id
    fs.writeFileSync(NAMES, JSON.stringify({ ...names(), [chat]: msg.from.username ? '@' + msg.from.username : msg.from.first_name }))
    const text = msg.text.trim()
    const isOwner = (msg.from.username || '').toLowerCase() === String(global.telegramOwner).toLowerCase()
    const is = (label) => text === label || text === label.slice(label.indexOf(' ') + 1)

    if (/^\/(start|menu)/.test(text)) { pending.delete(chat); return home(chat) }
    if (/^\/cancel/.test(text)) { pending.delete(chat)
      for (const [phone, c] of Object.entries(load())) {
        const creds = path.join(global.rutaJadiBot, phone, 'creds.json')
        const online = global.conns?.some(s => s?.isInit && s.user?.id?.split(/[:@]/)[0] === phone)
        let me; try { me = JSON.parse(fs.readFileSync(creds, 'utf8')) } catch {}
        const paired = me && (me.registered || me.account || (me.me && me.me.name !== '~'))
        if (c === chat && !online && !paired) drop(phone)
      }
      return send(chat, 'تم الإلغاء وحُذفت أي جلسة لم يكتمل ربطها.') }
    if (/^\/users/.test(text)) {
      if (!isOwner) return
      const list = Object.entries(load()).map(([n, c], i) => {
        const online = global.conns?.some(s => s?.isInit && s.user?.id?.split(/[:@]/)[0] === n)
        return `${i + 1}. ${n} — ${names()[c] || c} — ${online ? 'متصل ✅' : 'غير متصل ⏳'}`
      })
      return send(chat, list.length ? `📋 الأرقام (${list.length}):\n${list.join('\n')}` : 'لا يوجد أحد رابط حالياً.')
    }
    if (/^\/status/.test(text) || is(B.refresh)) return send(chat, `🟢 لوحة تيليجرام تعمل\n📱 البوت الأساسي: ${global.__mainSocketOpen ? 'متصل ✅' : 'غير متصل ❌'}\n📦 الجلسات: ${installedIds().size} / ${global.maxInstalls}`)
    if (is(B.pair)) { pending.set(chat, 'pair'); return send(chat, '📱 أرسل رقم واتساب الذي تريد ربطه مع رمز الدولة، أرقام فقط ومن دون + أو مسافات.\nمثال: 212600000000\n\nاكتب /cancel للإلغاء.') }
    if (is(B.mine)) {
      const mine = Object.entries(load()).filter(([, c]) => c === chat).map(([n]) => n)
      return send(chat, mine.length ? '📱 أرقامك:\n' + mine.map((n, i) => `${i + 1}. ${n}`).join('\n') : 'لا توجد أرقام مسجلة بعد.')
    }
    if (is(B.settings)) return send(chat, `⚙️ إعدادات ${global.botName}\nاختر الإجراء:`, langs)
    if (is(B.lang)) return send(chat, 'اختر لغة الواجهة:', langs)
    if (is(B.help) || /^\/help/.test(text)) return send(chat, `💤 طريقة التنصيب\n1. اضغط «${B.pair}».\n2. أرسل الرقم مع رمز الدولة دون +.\n3. انسخ كود الاقتران.\n4. في واتساب: الأجهزة المرتبطة ← ربط جهاز برقم الهاتف.\n\nلا تشارك الكود مع أحد.`)
    if (is(B.channel)) return send(chat, '📣 قناة البوت', inline([[{ text: 'فتح قناة واتساب', url: global.channel }], back]))
    if (is(B.dev)) return send(chat, `👑 مطور البوت: @${global.telegramOwner}`, inline([[{ text: 'مراسلة المطور', url: `https://t.me/${global.telegramOwner}` }], back]))
    if (is(B.unlink) || /^\/unlink/.test(text)) { pending.set(chat, 'unlink'); return send(chat, 'أرسل الرقم الذي تريد فصله، أرقام فقط.\nاكتب /cancel للإلغاء.') }

    const action = pending.get(chat)
    if (!action) return
    const phone = text.replace(/[\s+()-]/g, '').replace(/^00/, '')
    if (action === 'pair' && phone.startsWith('0')) return send(chat, '❌ أرسل الرقم مع رمز الدولة بدل الصفر.\nمثال مصر: 201229409956\nمثال المغرب: 212600000000')
    if (!/^\d{8,15}$/.test(phone)) return send(chat, '❌ الرقم غير صحيح. أرسل رمز الدولة ثم الرقم، أرقام فقط.')
    pending.delete(chat)
    return action === 'pair' ? pair(chat, phone, isOwner) : unlink(chat, phone, isOwner)
  }

  async function onCallback(q) {
    const chat = q.message.chat.id
    if (q.data === 'home') await home(chat)
    if (q.data === 'lang_ar') await send(chat, 'تم اختيار العربية 🇲🇦')
    if (q.data === 'lang_en') await send(chat, 'English selected. The main panel labels remain Arabic in this build.')
    await api('answerCallbackQuery', { callback_query_id: q.id })
  }

  ;(async () => {
    let offset = 0, greeted = false
    console.log('[TG] جاري الاتصال بتيليجرام…')
    for (;;) {
      try {
        if (!greeted) {
          const me = await api('getMe')
          await api('deleteWebhook')
          console.log(`[TG] ✅ متصل: @${me.username}`)
          greeted = true
        }
        for (const u of await api('getUpdates', { offset, timeout: 45 })) {
          offset = u.update_id + 1
          const job = u.message ? onMessage(u.message) : u.callback_query ? onCallback(u.callback_query) : null
          job?.catch(e => console.error('[TG]', e.message))
        }
      } catch (e) {
        console.warn('[TG]', String(e.message).replaceAll(token, '***'))
        await new Promise(r => setTimeout(r, 5000))
      }
    }
  })()
}
