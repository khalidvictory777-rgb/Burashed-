import fs from 'fs';
import path from 'path';
import { startTime } from './index.js';
import { Sticker, StickerTypes } from 'wa-sticker-formatter';
import { downloadContentFromMessage } from '@whiskeysockets/baileys';
import axios from 'axios';
import fetch from 'node-fetch';
import { ttdl } from 'ruhend-scraper';

const DATA_DIR = './data';
const USERS_DB = path.join(DATA_DIR, 'users.json');
const GAMES_DB = path.join(DATA_DIR, 'games.json');
const AUTH_DB = path.join(DATA_DIR, 'authorized.json');
const SETTINGS_DB = path.join(DATA_DIR, 'settings.json');
const STATS_DB = path.join(DATA_DIR, 'stats.json');
const REPLIES_DB = path.join(DATA_DIR, 'replies.json');
const SHOP_DB = path.join(DATA_DIR, 'shop.json');
const ACTIVITY_STATS_DB = path.join(DATA_DIR, 'activity_stats.json');

function initDB() {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(USERS_DB)) fs.writeFileSync(USERS_DB, JSON.stringify({}));
    if (!fs.existsSync(GAMES_DB)) fs.writeFileSync(GAMES_DB, JSON.stringify({}));
    if (!fs.existsSync(AUTH_DB)) fs.writeFileSync(AUTH_DB, JSON.stringify([]));
    if (!fs.existsSync(SETTINGS_DB)) fs.writeFileSync(SETTINGS_DB, JSON.stringify({ active: true, zikrActive: true, zikrGroups: [], scratchCodes: [], lastCodeUpdate: 0, rewardGroups: [], stickerPack: 'Hancook-Bot', stickerAuthor: 'Hancook', antilink: {} }));
    if (!fs.existsSync(STATS_DB)) fs.writeFileSync(STATS_DB, JSON.stringify({ date: new Date().toLocaleDateString('en-US', {timeZone: 'Asia/Riyadh'}), users: {} }));
    if (!fs.existsSync(REPLIES_DB)) fs.writeFileSync(REPLIES_DB, JSON.stringify({}));
    if (!fs.existsSync(SHOP_DB)) fs.writeFileSync(SHOP_DB, JSON.stringify({ reservations: {} }));
}

const getDB = (file) => { initDB(); try { return JSON.parse(fs.readFileSync(file, 'utf-8')); } catch { return file.endsWith('json') ? {} : []; } };
const saveDB = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));

const footer = "\n*『𝑯𝒂𝒏𝒄𝒐𝒄𝒌⊰❄️⊱𝒃𝒐𝒕』*";
const BANK_CAP = 999999999999999999;

const azkar = [
    "🌿 سُبحان الله وبحمده، سُبحان الله العظيم.",
    "🌿 لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.",
    "🌿 اللهم صلِّ وسلم على نبينا محمد.",
    "🌿 أستغفر الله العظيم وأتوب إليه.",
    "🌿 لا حول ولا قوة إلا بالله العلي العظيم.",
    "🌿 سُبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر.",
    "🌿 ربي اغفر لي ولوالدي وللمؤمنين والمؤمنات.",
    "🌿 حسبي الله ونعم الوكيل.",
    "🌿 لا إله إلا أنت سبحانك إني كنت من الظالمين.",
    "🌿 اللهم إنك عفو كريم تحب العفو فاعفُ عنا.",
    "🌿 يا حي يا قيوم برحمتك أستغيث.",
    "🌿 رضيت بالله رباً، وبالإسلام ديناً، وبمحمد صلى الله عليه وسلم نبياً.",
    "🌿 اللهم آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار.",
    "🌿 سبحان الله وبحمده عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته.",
    "🌿 اللهم اكفني بحلالك عن حرامك، وأغنني بفضلك عمن سواك.",
    "🌿 اللهم إني أسألك الهدى والتقى والعفاف والغنى.",
    "🌿 يا مقلب القلوب ثبت قلبي على دينك.",
    "🌿 الحمد لله حمداً كثيراً طيباً مباركاً فيه.",
    "🌿 اللهم إني أسألك علماً نافعاً، ورزقاً طيباً، وعملاً متقبلاً.",
    "🌿 استغفر الله الذي لا إله إلا هو الحي القيوم وأتوب إليه."
];

const shopItems = [
    { id: 1, name: "👁️ شارينغان", price: 15000 },
    { id: 2, name: "🔮 كرات دراغون بول", price: 45000 },
    { id: 3, name: "🍎 فاكهة شيطان", price: 35000 },
    { id: 4, name: "⚔️ سيف زورو (إنما)", price: 25000 },
    { id: 5, name: "🌀 عين الرينغان", price: 50000 },
    { id: 6, name: "🛡️ درع الساموراي", price: 10000 },
    { id: 7, name: "🏎️ سيارة رياضية", price: 100000 },
    { id: 8, name: "🏰 قصر ملكي", price: 500000 },
    { id: 9, name: "📱 آيفون 15 برو", price: 15000 },
    { id: 10, name: "⌚ ساعة رولكس", price: 25000 }
];

const animeChars = ["ناروتو", "لوفي", "زورو", "سانجي", "إيتاتشي", "ليفاي", "ميكاسا", "إيرين", "غوكو", "فيجيتا", "ريك", "ديريل", "نيغان", "ميشون", "هانكوك", "ساسكي", "مادارا", "كاكاشي", "غارا", "هيناتا", "نامي", "روبين", "ايس", "سابو", "تيتش", "شانكس", "دوفلامينغو", "لاو", "كيد", "باغي", "غون", "كيلوا", "كورابيكا", "يوريو", "هيسوكا", "نيتيرو", "ميرويم", "سايتاما", "جينوس", "تاتسوماكي", "تانجيرو", "نيزوكو", "زينيتسو", "إينوسكي", "رينغوكو", "موزان", "غيو", "شينوبو", "كانروجي", "أوزوي", "غلين", "كارل", "شين", "ماغي", "ساشا", "أبراهام", "يوجين", "روزيتا", "جوديث", "ألفا"];
const flagsData = { "🇾🇪": "اليمن", "🇸🇦": "السعودية", "🇪🇬": "مصر", "🇵🇸": "فلسطين", "🇲🇦": "المغرب", "🇶🇦": "قطر", "🇦🇪": "الامارات", "🇰🇼": "الكويت", "🇯🇵": "اليابان", "🇧🇷": "البرازيل", "🇩🇿": "الجزائر", "🇮🇶": "العراق", "🇸🇾": "سوريا", "🇱🇧": "لبنان", "🇯🇴": "الاردن", "🇴🇲": "عمان", "🇧🇭": "البحرين", "🇹🇳": "تونس", "🇱🇾": "ليبيا", "🇸🇩": "السودان", "🇲🇷": "موريتانيا", "🇸🇴": "الصومال", "🇩🇯": "جيبوتي", "🇰🇲": "جزر القمر", "🇺🇸": "امريكا", "🇬🇧": "بريطانيا", "🇫🇷": "فرنسا", "🇩🇪": "المانيا", "🇮🇹": "ايطاليا", "🇪🇸": "اسبانيا", "🇷🇺": "روسيا", "🇨🇳": "الصين", "🇰🇷": "كوريا الجنوبية", "🇮🇳": "الهند", "🇹🇷": "تركيا", "🇨🇦": "كندا", "🇦🇺": "استراليا", "🇲🇽": "المكسيك", "🇦🇷": "الارجنتين", "🇵🇹": "البرتغال", "🇳🇱": "هولندا", "🇧🇪": "بلجيكا", "🇨🇭": "سويسرا", "🇸🇪": "السويد", "🇳🇴": "النرويج", "🇩🇰": "الدنمارك", "🇫🇮": "فنلندا", "🇬🇷": "اليونان", "🇿🇦": "جنوب افريقيا", "🇳🇬": "نيجيريا" };
const emojiData = { "🦁": "أسد", "🍎": "تفاحة", "🥕": "جزر", "🍌": "موز", "🐘": "فيل", "🍓": "فراولة", "🦒": "زرافة", "🍔": "همبرغر", "🍕": "بيتزا", "🐼": "باندا", "🐒": "قرد", "🐯": "نمر", "🦓": "حمار وحشي", "🐫": "جمل", "🐎": "حصان", "🐑": "خروف", "🐓": "ديك", "🐧": "بطريق", "🐬": "دولفين", "🦈": "قرش", "🍇": "عنب", "🍉": "بطيخ", "🍒": "كرز", "🍍": "أناناس", "🥑": "أفوكادو", "🌽": "ذرة", "🥦": "بروكلي", "🍦": "آيس كريم", "🍩": "دونات", "🍪": "كوكيز" };
const emojisList = ["😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚", "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🤩", "🥳", "😏", "😒", "😞", "😔", "😟", "😕", "🙁", "☹️", "😣", "😖", "😫", "😩", "🥺", "😢", "😭", "😤", "😠", "😡", "🤬", "🤯", "😳", "🥵", "🥶", "😱", "😨", "😰", "😥", "😓", "🤗", "🤔", "🤭", "🤫", "🤥", "😶", "😐", "😑", "😬", "🙄", "😯", "😦", "😧", "😮", "😲", "🥱", "😴", "🤤", "😪", "😵", "🤐", "🥴", "🤢", "🤮", "🤧", "😷", "🤒", "🤕", "🤑", "🤠", "😈", "👿", "👹", "👺", "🤡", "💩", "👻", "💀", "☠️", "👽", "👾", "🤖", "🎃", "😺", "😸", "😻", "😼", "😽", "🙀", "😿", "😾"];

const animeQuiz = [
    { q: "من هو بطل أنمي ون بيس؟", a: "لوفي" }, { q: "ما هو اسم سيف زورو الذي حصل عليه من وانو؟", a: "انما" }, { q: "من هو مدرب ناروتو الأول؟", a: "ايروكا" }, { q: "ما هو اسم والد لوفي؟", a: "دراغون" }, { q: "من قتل إيتاتشي أوتشيها؟", a: "ساسكي" },
    { q: "ما هو اسم الوحش داخل ناروتو؟", a: "كوراما" }, { q: "من هو قبطان طاقم قراصنة القلب؟", a: "لاو" }, { q: "ما هو اسم الأنمي الذي فيه عملاقة؟", a: "هجوم العمالقة" }, { q: "من هو أقوى رجل في العالم في ون بيس سابقاً؟", a: "اللحية البيضاء" }, { q: "ما هو اسم بطل أنمي دراغون بول؟", a: "غوكو" }
];

const commands = {
    'بوا': { category: 'النظام', desc: 'عرض قائمة الأوامر الرئيسية', handler: async (sock, m) => {
        let help = `*🧊 قـائـمـة أوامـر هـانـكـوك 🧊*\n\n`;
        help += `*‏┫───〈 🤖 الـذكـاء الاصـطـنـاعـي 〉───┣*\n\n`;
        help += `*• [ .ذكاء ] :* التحدث مع الذكاء الاصطناعي GPT\n`;
        help += `*• [ .تخيل ] :* توليد صور من النص\n\n`;
        
        help += `*‏┫───〈 📥 الـتـحـمـيـل 〉───┣*\n\n`;
        help += `*• [ .تيك ] :* تحميل فيديو من تيك توك\n`;
        help += `*• [ .فيس ] :* تحميل من فيسبوك\n`;
        help += `*• [ .انستا ] :* تحميل من انستغرام\n`;
        help += `*• [ .يوتيوب ] :* تحميل صوت/فيديو من يوتيوب\n\n`;

        help += `*‏┫───〈 🛡️ الإدارة والـحـمـايـة 〉───┣*\n\n`;
        help += `*• [ .رابط ] :* تفعيل/إيقاف مانع الروابط (on/off)\n`;
        help += `*• [ .طرد ] :* طرد عضو من المجموعة\n`;
        help += `*• [ .رفع ] :* رفع عضو لمشرف\n`;
        help += `*• [ .تنزيل ] :* تنزيل مشرف لعضو\n`;
        help += `*• [ .منشن ] :* منشن للكل\n\n`;

        help += `*‏┫───〈 💰 الـبـنـك 〉───┣*\n\n`;
        help += `*• [ .انش ] :* إنشاء حساب بنكي\n`;
        help += `*• [ .مح ] :* رصيد المحفظة\n`;
        help += `*• [ .حس ] :* تفاصيل الحساب\n`;
        help += `*• [ .ايداع ] :* ايداع للبنك\n`;
        help += `*• [ .سح ] :* سحب للمحفظة\n`;
        help += `*• [ .اس ] :* استثمار\n`;
        help += `*• [ .را ] :* راتب\n\n`;

        help += `*‏┫───〈 🎮 الـفـعـالـيـات 〉───┣*\n\n`;
        help += `*• [ .تر ] :* ترتيب الكلمات\n`;
        help += `*• [ .فك ] :* تفكيك الكلمات\n`;
        help += `*• [ .اكس ] :* لعبة XO\n`;
        help += `*• [ .علم ] :* تخمين الأعلام\n`;
        help += `*• [ .تخطي ] :* تخطي اللعبة\n\n`;

        help += `*‏『 𝑯𝒂𝒏𝒄𝒐𝒄𝒌 ⊰❄️⊱ 𝑩𝒐𝒕 』*`;
        m.reply(help);
    }},

    // === أوامر الذكاء الاصطناعي (من BODY Bot) ===
    'ذكاء': { category: 'الذكاء الاصطناعي', desc: 'التحدث مع GPT', handler: async (sock, m, args) => {
        const query = args.join(' ');
        if (!query) return m.reply('❌ يرجى كتابة سؤال بعد الأمر. مثال: .ذكاء من أنت؟');
        try {
            m.react('🤖');
            const res = await axios.get(`https://zellapi.autos/ai/chatbot?text=${encodeURIComponent(query)}`);
            if (res.data && res.data.result) {
                m.reply(res.data.result + footer);
            } else {
                throw new Error();
            }
        } catch (e) {
            m.reply('❌ عذراً، حدث خطأ في الاتصال بالذكاء الاصطناعي.');
        }
    }},
    'تخيل': { category: 'الذكاء الاصطناعي', desc: 'توليد صور', handler: async (sock, m, args) => {
        const query = args.join(' ');
        if (!query) return m.reply('❌ يرجى وصف الصورة. مثال: .تخيل قطة رائدة فضاء');
        try {
            m.reply('🎨 جاري رسم صورتك، انتظر قليلاً...');
            const res = await axios.get(`https://shizoapi.onrender.com/api/ai/imagine?apikey=shizo&query=${encodeURIComponent(query)}`, { responseType: 'arraybuffer' });
            await sock.sendMessage(m.key.remoteJid, { image: Buffer.from(res.data), caption: `✨ نتيجة تخيل: ${query}${footer}` }, { quoted: m });
        } catch (e) {
            m.reply('❌ فشل توليد الصورة، حاول لاحقاً.');
        }
    }},

    // === أوامر التحميل (من BODY Bot) ===
    'تيك': { category: 'التحميل', desc: 'تحميل من تيك توك', handler: async (sock, m, args) => {
        const url = args[0];
        if (!url || !url.includes('tiktok.com')) return m.reply('❌ يرجى وضع رابط تيك توك صحيح.');
        try {
            m.react('🔄');
            const data = await ttdl(url);
            if (data && data.data && data.data.length > 0) {
                await sock.sendMessage(m.key.remoteJid, { video: { url: data.data[0].url }, caption: `✅ تم التحميل بنجاح${footer}` }, { quoted: m });
            } else {
                throw new Error();
            }
        } catch (e) {
            m.reply('❌ فشل تحميل الفيديو.');
        }
    }},
    'انستا': { category: 'التحميل', desc: 'تحميل من انستغرام', handler: async (sock, m, args) => {
        const url = args[0];
        if (!url || !url.includes('instagram.com')) return m.reply('❌ يرجى وضع رابط انستغرام صحيح.');
        try {
            m.react('🔄');
            const res = await axios.get(`https://api.siputzx.my.id/api/d/igdl?url=${encodeURIComponent(url)}`);
            if (res.data && res.data.data && res.data.data.length > 0) {
                const media = res.data.data[0];
                if (media.url.includes('.mp4')) {
                    await sock.sendMessage(m.key.remoteJid, { video: { url: media.url }, caption: footer }, { quoted: m });
                } else {
                    await sock.sendMessage(m.key.remoteJid, { image: { url: media.url }, caption: footer }, { quoted: m });
                }
            }
        } catch (e) {
            m.reply('❌ فشل التحميل من انستغرام.');
        }
    }},

    // === أوامر الإدارة (من BODY Bot) ===
    'رابط': { category: 'الإدارة', desc: 'مانع الروابط', handler: async (sock, m, args, sender) => {
        if (!m.isGroup) return m.reply('❌ هذا الأمر للمجموعات فقط.');
        const groupMetadata = await sock.groupMetadata(m.key.remoteJid);
        const isAdmin = groupMetadata.participants.find(p => p.id === sender)?.admin;
        if (!isAdmin) return m.reply('❌ هذا الأمر للمشرفين فقط.');
        
        const action = args[0];
        let settings = getDB(SETTINGS_DB);
        if (!settings.antilink) settings.antilink = {};
        
        if (action === 'on') {
            settings.antilink[m.key.remoteJid] = true;
            saveDB(SETTINGS_DB, settings);
            m.reply('✅ تم تفعيل مانع الروابط في هذه المجموعة.');
        } else if (action === 'off') {
            settings.antilink[m.key.remoteJid] = false;
            saveDB(SETTINGS_DB, settings);
            m.reply('❌ تم إيقاف مانع الروابط في هذه المجموعة.');
        } else {
            m.reply('💡 الاستخدام: .رابط on أو .رابط off');
        }
    }},
    'منشن': { category: 'الإدارة', desc: 'منشن للكل', handler: async (sock, m, args) => {
        if (!m.isGroup) return m.reply('❌ هذا الأمر للمجموعات فقط.');
        const groupMetadata = await sock.groupMetadata(m.key.remoteJid);
        const participants = groupMetadata.participants.map(p => p.id);
        const text = args.join(' ') || 'تنبيه للجميع! 📢';
        await sock.sendMessage(m.key.remoteJid, { text: `📢 *منشن جماعي*\n\n${text}`, mentions: participants }, { quoted: m });
    }},

    // === أوامر هانكوك الأصلية (البنك، الألعاب، إلخ) ===
    'انش': { category: 'البنك', handler: async (sock, m, args, sender) => {
        let users = getDB(USERS_DB);
        if (users[sender]?.accNum) return m.reply(`⚠️ لديك حساب بالفعل: ${users[sender].accNum}`);
        const acc = Math.floor(100000 + Math.random() * 900000);
        users[sender] = { accNum: acc, wallet: 1000, balance: 0, items: [], lastSalary: 0, lastInvest: 0 };
        saveDB(USERS_DB, users); m.reply(`✅ تم إنشاء حساب بنكي!\nرقم الحساب: ${acc}\nهدية: 1000$ في محفظتك`);
    }},
    'مح': { category: 'البنك', handler: async (sock, m, args, sender) => {
        let users = getDB(USERS_DB);
        m.reply(`👛 محفظتك: ${users[sender]?.wallet || 0}$`);
    }},
    'حس': { category: 'البنك', handler: async (sock, m, args, sender) => {
        let users = getDB(USERS_DB);
        const u = users[sender];
        if (!u?.accNum) return m.reply('❌ ليس لديك حساب. اكتب .انش');
        m.reply(`🏦 *تفاصيل الحساب*\n\nرقم الحساب: ${u.accNum}\nالبنك: ${u.balance}$\nالمحفظة: ${u.wallet}$${footer}`);
    }},
    'ايداع': { category: 'البنك', handler: async (sock, m, args, sender) => {
        const amount = parseInt(args[0]);
        let users = getDB(USERS_DB);
        if (isNaN(amount) || (users[sender]?.wallet || 0) < amount) return m.reply('❌ رصيد المحفظة غير كافٍ');
        users[sender].wallet -= amount;
        users[sender].balance += amount;
        saveDB(USERS_DB, users); m.reply(`✅ تم ايداع ${amount}$ في البنك.`);
    }},
    'سح': { category: 'البنك', handler: async (sock, m, args, sender) => {
        const amount = parseInt(args[0]);
        let users = getDB(USERS_DB);
        if (isNaN(amount) || (users[sender]?.balance || 0) < amount) return m.reply('❌ رصيد البنك غير كافٍ');
        users[sender].balance -= amount; users[sender].wallet += amount;
        saveDB(USERS_DB, users); m.reply(`✅ تم سحب ${amount}$ إلى المحفظة.`);
    }},
    'را': { category: 'البنك', handler: async (sock, m, args, sender) => {
        let users = getDB(USERS_DB);
        if (!users[sender]) return m.reply('❌ اكتب .انش أولاً');
        const now = Date.now();
        if (now - (users[sender].lastSalary || 0) < 10 * 60 * 1000) return m.reply('⏳ انتظر 10 دقائق بين كل راتب');
        users[sender].wallet += 500;
        users[sender].lastSalary = now;
        saveDB(USERS_DB, users); m.reply(`💵 تم استلام راتبك: 500$`);
    }},
    'تر': { category: 'الفعاليات', handler: async (sock, m, args, sender) => {
        startActivity(sock, m, 'ترتيب', animeChars[Math.floor(Math.random() * animeChars.length)], (word) => word.split('').sort(() => 0.5 - Math.random()).join(''), sender);
    }},
    'فك': { category: 'الفعاليات', handler: async (sock, m, args, sender) => {
        startActivity(sock, m, 'تفكيك', animeChars[Math.floor(Math.random() * animeChars.length)], (word) => word, sender, true);
    }},
    'اكس': { category: 'الفعاليات', handler: async (sock, m, args, sender) => {
        let games = getDB(GAMES_DB);
        if (games[m.key.remoteJid]) return m.reply('⚠️ هناك لعبة جارية! اكتب .تخطي');
        games[m.key.remoteJid] = { type: 'xo', p1: sender, p2: null, board: ['1','2','3','4','5','6','7','8','9'], turn: sender, status: 'waiting' };
        saveDB(GAMES_DB, games);
        m.reply(`🎮 بدأت لعبة XO! بانتظار لاعب آخر (اكتب .او للانضمام)`);
    }},
    'تخطي': { category: 'الفعاليات', handler: async (sock, m) => {
        let games = getDB(GAMES_DB);
        delete games[m.key.remoteJid]; saveDB(GAMES_DB, games); m.reply('✅ تم تخطي اللعبة');
    }}
};

async function startActivity(sock, m, title, answer, displayFn, sender, isFakik = false) {
    let games = getDB(GAMES_DB);
    const jid = m.key.remoteJid;
    if (games[jid]) return m.reply('⚠️ هناك لعبة جارية بالفعل!');
    const display = displayFn(answer);
    const msg = `*┇⦏فعـ🃏ـالية ${title}⦐┇*\n\n*❄️┇السؤال┇${display}⤹*\n*❄️┇المقدم ┇@${sender.split('@')[0]} ⤹*${footer}`;
    games[jid] = { type: 'لعبة', answer: answer, startTime: Date.now(), isFakik: isFakik };
    saveDB(GAMES_DB, games);
    m.reply(msg, { mentions: [sender] });
}

export async function handleMessage(sock, m) {
    const prefix = '.';
    const body = m.message?.conversation || m.message?.extendedTextMessage?.text || '';
    if (!body.startsWith(prefix)) {
        // فحص الروابط إذا كان المانع مفعلاً
        if (m.isGroup) {
            const settings = getDB(SETTINGS_DB);
            if (settings.antilink && settings.antilink[m.key.remoteJid]) {
                const linkPattern = /chat\.whatsapp\.com\/|wa\.me\/|http:\/\/|https:\/\//i;
                if (linkPattern.test(body)) {
                    const groupMetadata = await sock.groupMetadata(m.key.remoteJid);
                    const isSenderAdmin = groupMetadata.participants.find(p => p.id === m.key.participant)?.admin;
                    if (!isSenderAdmin) {
                        await sock.sendMessage(m.key.remoteJid, { delete: m.key });
                        await sock.sendMessage(m.key.remoteJid, { text: `⚠️ @${m.key.participant.split('@')[0]} ممنوع إرسال الروابط!`, mentions: [m.key.participant] });
                    }
                }
            }
        }
        return;
    }

    const args = body.slice(prefix.length).trim().split(/ +/);
    const cmdName = args.shift().toLowerCase();
    const sender = m.key.participant || m.key.remoteJid;

    m.reply = (text, options = {}) => sock.sendMessage(m.key.remoteJid, { text, ...options }, { quoted: m });
    m.react = (emoji) => sock.sendMessage(m.key.remoteJid, { react: { text: emoji, key: m.key } });

    if (commands[cmdName]) {
        try {
            await commands[cmdName].handler(sock, m, args, sender);
        } catch (e) {
            console.error(e);
            m.reply('❌ حدث خطأ أثناء تنفيذ الأمر.');
        }
    } else {
        // فحص الردود المخصصة أو الألعاب الجارية
        let games = getDB(GAMES_DB);
        const game = games[m.key.remoteJid];
        if (game && game.type === 'لعبة') {
            const answer = body.trim();
            if (answer.toLowerCase() === game.answer.toLowerCase()) {
                delete games[m.key.remoteJid]; saveDB(GAMES_DB, games);
                m.reply(`🎉 مبروك @${sender.split('@')[0]}! إجابة صحيحة: *${game.answer}*`, { mentions: [sender] });
            }
        }
    }
}

export async function sendAutoZikr(sock) {
    const settings = getDB(SETTINGS_DB);
    if (!settings.zikrActive) return;
    
    const zikr = azkar[Math.floor(Math.random() * azkar.length)];
    const stats = getDB(STATS_DB);
    const groups = Object.keys(stats.users).filter(jid => jid.endsWith('@g.us'));
    
    for (const jid of groups) {
        try {
            await sock.sendMessage(jid, { text: `*🕋 ذكر الله طمأنينة 🕋*\n\n${zikr}${footer}` });
        } catch (e) {}
    }
}
