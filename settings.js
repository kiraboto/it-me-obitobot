// config.js
// ✧ 𝒐𝒃𝒊𝒕𝒐 𝒃𝒐𝒕 - Configuration ✧

import { unwatchFile, watchFile } from 'fs'
import chalk from 'chalk'
import { fileURLToPath } from 'url'
import fs from 'fs'
import fetch from 'node-fetch'
import axios from 'axios'
import moment from 'moment-timezone'
import { setConfiguredDevelopers } from './core/developer_auth.js'

// ضع أرقام المطورين بصيغة دولية مع رمز الدولة، أرقام فقط دون + أو @lid
// مثال المغرب: 2126XXXXXXXX
global.owner = ['212710140066']
// اختياري فقط للتوافق مع حسابات قديمة؛ لا تحتاج إلى إضافة LID إذا كان رقم المطور موجوداً في global.owner
global.ownerLids = []
// لقطة صلاحيات موثوقة: لا تمنح global.owner المعدّلة أثناء التشغيل أي صلاحية جديدة.
setConfiguredDevelopers(global.owner, global.ownerLids)

// ========== المطورين ==========
global.mods = [212710140066]

// 🛡️ حماية المشرفين: لا يُطرد/يُنزَّل مشرف أو مطور أو البوت إلا بأمر مطور (false لإيقافها)
global.protectAdmins = true
global.prems = []

// ========== إعدادات البوت ==========
global.baileys = '@whiskeysockets/baileys'
global.botName = '✧ 𝒐𝒃𝒊𝒕𝒐 𝒃𝒐𝒕 ✧'
global.botNameShort = '𝒐𝒃𝒊𝒕𝒐 𝒃𝒐𝒕'
global.watermark = '✧ 𝒐𝒃𝒊𝒕𝒐 𝒃𝒐𝒕 ✧'

// هوية موحدة تمر عبر نقطة الإرسال، فتشمل كل الإضافات والأوامر وأحداث المجموعات.
global.botBrandIdentity = {
  enabled: true,
  line: global.watermark,
  text: true,
  media: true,
  interactive: true,
  documentCaption: true,
  maxTextLength: 3900,
  maxCaptionLength: 1000
}

// ========== المكتبات العامة ==========
global.fetch = fetch
global.axios = axios
global.moment = moment
global.fs = fs

// ========== إعدادات البوت ==========
global.packname = '𝒐𝒃𝒊𝒕𝒐 𝒃𝒐𝒕'
global.author = '  𝒐𝒃𝒊𝒕𝒐 𝒃𝒐𝒕 '

global.multiplier = 85

// اتركه فارغاً ليطلب البوت رقم الاقتران عند تشغيل وضع Pair Code.
// يمكن وضع رقم دولي هنا اختيارياً، أرقام فقط دون + أو فواصل.
global.botNumberCode = "212710140066"

// ========== زر القناة للنصوص والبطاقات فقط؛ الصور والفيديو تبقى وسائط أصلية ==========
global.channel = 'https://whatsapp.com/channel/0029Vb9L2zDHAdNTPJ6hPP3s'
global.channelButton = {
  enabled: true,
  text: '🍁 انضم للقناة الرسمية',
  url: global.channel,
  footer: '✧ 𝒐𝒃𝒊𝒕𝒐 𝒃𝒐𝒕 ✧',
  cardTitle: '✧ 𝒐𝒃𝒊𝒕𝒐 𝒃𝒐𝒕 ✧',
  followUpText: '✨ أحدث الألعاب والأوامر والتحديثات تجدها في قناتنا الرسمية',
  addToText: true,
  addToMedia: false,
  addToDocument: false,
  addToInteractive: true,
  standardize: true,
  hideForwarded: true,
  richMode: 'raw',       // رسائل Rich/HTML تُرسل بحمولتها الأصلية دون حقن عقدة biz إضافية
  richFollowUp: false,  // لا ترسل بطاقة قناة بعد رسائل Rich/HTML
  followUp: false,      // لا ترسل بطاقة قناة منفصلة لأي بلوجين
  compat: 'auto'
}

// ========== القنوات ==========
global.ch = {}

// روابط  السوشيال ميديا بتاعتي 
global.yt = 'https://whatsapp.com/channel/0029Vb9L2zDHAdNTPJ6hPP3s'
global.ig = 'https://whatsapp.com/channel/0029Vb9L2zDHAdNTPJ6hPP3s'
global.md = 'https://whatsapp.com/channel/0029Vb9L2zDHAdNTPJ6hPP3s'
global.fb = 'https://whatsapp.com/channel/0029Vb9L2zDHAdNTPJ6hPP3s'
global.tk = 'https://whatsapp.com/channel/0029Vb9L2zDHAdNTPJ6hPP3s'
global.paypal = 'https://whatsapp.com/channel/0029Vb9L2zDHAdNTPJ6hPP3s'
global.soporteGB = 'https://whatsapp.com/channel/0029Vb9L2zDHAdNTPJ6hPP3s'

//  ٤١٤×٧٣٦ صور الخطاء لو عايز تغيره بس عشان تكون عارف لزما تكون الصور بي ابعاد مثلا
global.dfailPool = [
    'http://127.0.0.1:47213/obito2.jpg',
    'http://127.0.0.1:47213/obito2.jpg',
    'http://127.0.0.1:47213/obito1.jpg',
    'http://127.0.0.1:47213/obito1.jpg',
    'http://127.0.0.1:47213/obito1.jpg',
    'http://127.0.0.1:47213/obito2.jpg',
    'http://127.0.0.1:47213/obito2.jpg',
    'http://127.0.0.1:47213/obito2.jpg',
    'http://127.0.0.1:47213/obito1.jpg'
]

// ========== رسائل dfail ==========
global.dfailMessages = {
    rowner: '❌ *المطور فقط*',
    owner: '❌ *المطور فقط*',
    mods: '❌ *القادة فقط*',
    premium: '⭐ *بريميوم فقط*',
    group: '👥 *جروبات فقط*',
    private: '📱 *خاص فقط*',
    admin: '👑 *مشرفين فقط*',
    botAdmin: '🤖 *البوت مش أدمن*',
    unreg: '📝 *غير مسجل*',
    restrict: '🚫 *معطل حالياً*'
}

// ========== زخرفة dfail ==========
global.dfailTitle ='𝒐𝒃𝒊𝒕𝒐 𝒃𝒐𝒕'
global.dfailDesc = '⧼ 𝒐𝒃𝒊𝒕𝒐 𝒃𝒐𝒕 ⧽'
global.dfailUrl = '𝒐𝒃𝒊𝒕𝒐 𝒃𝒐𝒕'

// ========== مراقبة الملف ==========
let file = fileURLToPath(import.meta.url)
watchFile(file, () => {
  unwatchFile(file)
  console.log(chalk.redBright("Update 'config.js'"))
  import(`${file}?update=${Date.now()}`)
})
// ========== تيليجرام ==========
global.telegramToken = '8731995534:AAGuaxBFW_5K57ktmS6ducbG-eqCC5HCEJg'
global.telegramOwner = 'Qg_xc'
global.maxInstalls = 40
