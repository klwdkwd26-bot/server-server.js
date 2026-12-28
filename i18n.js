/* لغة التطبيق: العربية الفصحى (الأساسية) / English / हिन्दी / اردو */
(function () {
  var KEY = "rv_lang", LANGS = { ar: "العربية الفصحى", en: "English", hi: "हिन्दी", ur: "اردو (پاکستان)" };
  var MORE = {"fr": ["Français", "Accueil|Discussion|Mon compte|Salon|Paramètres|Langue de l’application|Modifier le profil|Associer un compte|Supprimer le compte|Notifications|Sons de notification|Me masquer des recherches|Se déconnecter|Abonnements|Fans|Abonnés|Abonnements|Amis|Charme|Boutique|Sac|Mon sac|Badge|Niveau|ID spécial|Portefeuille|Recharger des pièces|Agent de recharge|Espace hôte|Espace agence|Missions|Suggestions|Administration|Cadeaux reçus|Créez votre salon|+ Créer un salon|Classement|Salons vocaux en direct|Salons vocaux|Mes salons|Tous les salons|Actualiser|Mettre à jour|Discussions et amis|Conversations|Demandes|Envoyées|Rechercher|Chargement..."], "es": ["Español", "Inicio|Chat|Mi cuenta|Sala|Ajustes|Idioma de la app|Editar perfil|Vincular cuenta|Eliminar cuenta|Notificaciones|Sonidos de notificación|Ocultarme en búsquedas|Cerrar sesión|Siguiendo|Fans|Seguidores|Siguiendo|Amigos|Encanto|Tienda|Mochila|Mi mochila|Insignia|Nivel|ID especial|Cartera|Recargar monedas|Agente de recarga|Centro de anfitriones|Centro de agencia|Tareas|Sugerencias|Administración|Regalos recibidos|Crea tu propia sala|+ Crear sala|Clasificación|Salas de voz en vivo|Salas de voz|Mis salas|Todas las salas|Actualizar|Actualizar ahora|Chat y amigos|Conversaciones|Solicitudes|Enviadas|Buscar|Cargando..."], "tr": ["Türkçe", "Ana sayfa|Sohbet|Hesabım|Oda|Ayarlar|Uygulama dili|Profili düzenle|Hesap bağla|Hesabı sil|Bildirimler|Bildirim sesleri|Aramada beni gizle|Çıkış yap|Takip edilenler|Hayranlar|Takipçiler|Takip ettiklerim|Arkadaşlar|Çekicilik|Mağaza|Çanta|Çantam|Rozet|Seviye|Özel ID|Cüzdan|Jeton yükle|Yükleme temsilcisi|Sunucu merkezi|Ajans merkezi|Görevler|Öneriler|Yönetim|Alınan hediyeler|Kendi odanı oluştur|+ Oda oluştur|Sıralama|Canlı sesli odalar|Sesli odalar|Odalarım|Tüm odalar|Yenile|Şimdi güncelle|Sohbet ve arkadaşlar|Konuşmalar|İstekler|Gönderilenler|Ara|Yükleniyor..."], "id": ["Bahasa Indonesia", "Beranda|Obrolan|Akun saya|Ruang|Pengaturan|Bahasa aplikasi|Edit profil|Tautkan akun|Hapus akun|Notifikasi|Suara notifikasi|Sembunyikan dari pencarian|Keluar|Mengikuti|Penggemar|Pengikut|Mengikuti|Teman|Pesona|Toko|Tas|Tas saya|Lencana|Level|ID khusus|Dompet|Isi ulang koin|Agen isi ulang|Pusat host|Pusat agensi|Tugas|Saran|Admin|Hadiah diterima|Buat ruang sendiri|+ Buat ruang|Peringkat|Ruang suara langsung|Ruang suara|Ruang saya|Semua ruang|Segarkan|Perbarui sekarang|Obrolan & teman|Percakapan|Permintaan|Terkirim|Cari|Memuat..."], "pt": ["Português", "Início|Chat|Minha conta|Sala|Configurações|Idioma do app|Editar perfil|Vincular conta|Excluir conta|Notificações|Sons de notificação|Ocultar-me da busca|Sair|Seguindo|Fãs|Seguidores|Seguindo|Amigos|Charme|Loja|Mochila|Minha mochila|Emblema|Nível|ID especial|Carteira|Recarregar moedas|Agente de recarga|Central do anfitrião|Central da agência|Tarefas|Sugestões|Administração|Presentes recebidos|Crie sua própria sala|+ Criar sala|Classificação|Salas de voz ao vivo|Salas de voz|Minhas salas|Todas as salas|Atualizar|Atualizar agora|Chat e amigos|Conversas|Solicitações|Enviadas|Buscar|Carregando..."], "ru": ["Русский", "Главная|Чат|Мой аккаунт|Комната|Настройки|Язык приложения|Изменить профиль|Привязать аккаунт|Удалить аккаунт|Уведомления|Звуки уведомлений|Скрыть меня из поиска|Выйти|Подписки|Фанаты|Подписчики|Подписки|Друзья|Обаяние|Магазин|Сумка|Моя сумка|Значок|Уровень|Особый ID|Кошелёк|Пополнить монеты|Агент пополнения|Центр ведущих|Центр агентства|Задания|Предложения|Управление|Полученные подарки|Создайте свою комнату|+ Создать комнату|Рейтинг|Голосовые комнаты в эфире|Голосовые комнаты|Мои комнаты|Все комнаты|Обновить|Обновить сейчас|Чат и друзья|Беседы|Запросы|Отправленные|Поиск|Загрузка..."], "zh": ["中文", "首页|聊天|我的账户|房间|设置|应用语言|编辑资料|关联账户|删除账户|通知|通知声音|在搜索中隐藏我|退出登录|关注|粉丝|关注者|我的关注|好友|魅力|商店|背包|我的背包|徽章|等级|靓号|钱包|充值金币|充值代理|主播中心|公会中心|任务|建议|管理|收到的礼物|创建你的房间|+ 创建房间|排行榜|语音直播间|语音房|我的房间|全部房间|刷新|立即更新|聊天和好友|会话|请求|已发送|搜索|加载中..."], "fa": ["فارسی", "خانه|گفتگو|حساب من|اتاق|تنظیمات|زبان برنامه|ویرایش نمایه|اتصال حساب|حذف حساب|اعلان‌ها|صدای اعلان|پنهان کردن من از جستجو|خروج|دنبال‌شده‌ها|هواداران|دنبال‌کنندگان|دنبال می‌کنم|دوستان|جذابیت|فروشگاه|کیف|کیف من|نشان|سطح|شناسه ویژه|کیف پول|شارژ سکه|نماینده شارژ|مرکز میزبان|مرکز آژانس|مأموریت‌ها|پیشنهادها|مدیریت|هدایای دریافتی|اتاق خود را بسازید|+ ساخت اتاق|جدول رتبه‌بندی|اتاق‌های صوتی زنده|اتاق‌های صوتی|اتاق‌های من|همه اتاق‌ها|تازه‌سازی|اکنون به‌روزرسانی کنید|گفتگو و دوستان|گفتگوها|درخواست‌ها|ارسال‌شده|جستجو|در حال بارگذاری..."], "bn": ["বাংলা", "হোম|চ্যাট|আমার অ্যাকাউন্ট|রুম|সেটিংস|অ্যাপের ভাষা|প্রোফাইল সম্পাদনা|অ্যাকাউন্ট যুক্ত করুন|অ্যাকাউন্ট মুছুন|বিজ্ঞপ্তি|বিজ্ঞপ্তির শব্দ|সার্চ থেকে আমাকে লুকান|লগ আউট|অনুসরণ করছেন|ভক্ত|অনুসারী|অনুসরণ করছি|বন্ধু|আকর্ষণ|স্টোর|ব্যাগ|আমার ব্যাগ|ব্যাজ|লেভেল|বিশেষ ID|ওয়ালেট|কয়েন রিচার্জ|রিচার্জ এজেন্ট|হোস্ট সেন্টার|এজেন্সি সেন্টার|কাজ|পরামর্শ|অ্যাডমিন|প্রাপ্ত উপহার|নিজের রুম তৈরি করুন|+ রুম তৈরি|লিডারবোর্ড|লাইভ ভয়েস রুম|ভয়েস রুম|আমার রুম|সব রুম|রিফ্রেশ|এখনই আপডেট করুন|চ্যাট ও বন্ধু|কথোপকথন|অনুরোধ|পাঠানো|খুঁজুন|লোড হচ্ছে..."]};
  Object.keys(MORE).forEach(function (c) { LANGS[c] = MORE[c][0]; });
  var lang = "ar";
  try { if (LANGS[localStorage.getItem(KEY)]) lang = localStorage.getItem(KEY); } catch (e) {}

  /* كل سطر: النص الأصلي|English|हिन्दी|اردو */
  var T = `الرئيسية|Home|होम|ہوم
الدردشة|Chat|चैट|چیٹ
حسابي|My Account|मेरा खाता|میرا اکاؤنٹ
غرفة|Room|रूम|روم
الإعدادات|Settings|सेटिंग्स|ترتیبات
لغة التطبيق|App language|ऐप की भाषा|ایپ کی زبان
تعديل الملف الشخصي|Edit profile|प्रोफ़ाइल बदलें|پروفائل میں ترمیم
ربط الحساب|Link account|खाता जोड़ें|اکاؤنٹ لنک کریں
حذف الحساب|Delete account|खाता हटाएँ|اکاؤنٹ حذف کریں
الإشعارات|Notifications|सूचनाएँ|اطلاعات
تنبيهات الإشعارات|Notification sounds|सूचना ध्वनि|اطلاع کی آواز
إخفائي من نتائج البحث|Hide me from search|खोज से मुझे छिपाएँ|تلاش سے مجھے چھپائیں
تسجيل الخروج|Log out|लॉग आउट|لاگ آؤٹ
المتابعة|Following|फ़ॉलोइंग|فالو کر رہے ہیں
المعجبون|Fans|प्रशंसक|مداح
المتابعون|Followers|फ़ॉलोअर्स|فالوورز
أتابعهم|Following|फ़ॉलोइंग|فالو کر رہے ہیں
الأصدقاء|Friends|दोस्त|دوست
قيمة الجاذبية|Charm|आकर्षण|کشش
المتجر|Store|स्टोर|اسٹور
الحقيبة|Bag|बैग|بیگ
حقيبتي|My bag|मेरा बैग|میرا بیگ
الشارة|Badge|बैज|بیج
المستوى|Level|स्तर|لیول
ID مميز|Special ID|विशेष ID|خصوصی ID
محفظة|Wallet|वॉलेट|والیٹ
شحن عملات|Recharge coins|सिक्के रिचार्ज करें|سکے ریچارج کریں
وكيل الشحن|Recharge agent|रिचार्ज एजेंट|ریچارج ایجنٹ
مركز المضيفة|Host center|होस्ट सेंटर|ہوسٹ سینٹر
مركز الوكالة|Agency center|एजेंसी सेंटर|ایجنسی سینٹر
مهمة|Tasks|कार्य|ٹاسک
الاقتراحات|Suggestions|सुझाव|تجاویز
الإدارة|Admin|प्रबंधन|انتظامیہ
الهدايا المستلمة|Gifts received|मिले उपहार|موصولہ تحائف
أنشئ غرفتك الخاصة|Create your own room|अपना रूम बनाएँ|اپنا روم بنائیں
+ إنشاء غرفة|+ Create room|+ रूम बनाएँ|+ روم بنائیں
قائمة الترتيب|Leaderboard|लीडरबोर्ड|لیڈر بورڈ
الغرف الصوتية المباشرة|Live voice rooms|लाइव वॉइस रूम|لائیو وائس رومز
الغرف الصوتية|Voice rooms|वॉइस रूम|وائس رومز
غرفي وإشرافي|My rooms|मेरे रूम|میرے رومز
جميع الغرف|All rooms|सभी रूम|تمام رومز
تحديث|Refresh|रीफ़्रेश|تازہ کریں
تحديث الآن|Update now|अभी अपडेट करें|ابھی اپ ڈیٹ کریں
الدردشة والأصدقاء|Chat & friends|चैट और दोस्त|چیٹ اور دوست
المحادثات|Conversations|बातचीत|گفتگو
الطلبات|Requests|अनुरोध|درخواستیں
المرسلة|Sent|भेजे गए|بھیجی گئی
بحث|Search|खोजें|تلاش
جاري التحميل...|Loading...|लोड हो रहा है...|لوڈ ہو رہا ہے...`;

  var i = { en: 1, hi: 2, ur: 3 }[lang], D = {};
  if (i) T.split("\n").forEach(function (l) { var p = l.split("|"); D[p[0]] = p[i]; });
  if (MORE[lang]) {
    i = 1;
    var W = MORE[lang][1].split("|");
    T.split("\n").forEach(function (l, n) { D[l.split("|")[0]] = W[n]; });
  }
  if (i) D["سجّل الدخول بحساب Google أو Facebook وادخل إلى الغرف الصوتية."] = {"en": "Sign in with Google or Facebook and join the voice rooms.", "hi": "Google या Facebook से साइन इन करें और वॉइस रूम में शामिल हों।", "ur": "Google یا Facebook سے سائن اِن کریں اور وائس رومز میں شامل ہوں۔", "fr": "Connectez-vous avec Google ou Facebook et rejoignez les salons vocaux.", "es": "Inicia sesión con Google o Facebook y entra en las salas de voz.", "tr": "Google veya Facebook ile giriş yap ve sesli odalara katıl.", "id": "Masuk dengan Google atau Facebook dan bergabunglah ke ruang suara.", "pt": "Entre com Google ou Facebook e participe das salas de voz.", "ru": "Войдите через Google или Facebook и заходите в голосовые комнаты.", "zh": "使用 Google 或 Facebook 登录，加入语音房。", "fa": "با Google یا Facebook وارد شوید و به اتاق‌های صوتی بپیوندید.", "bn": "Google বা Facebook দিয়ে সাইন ইন করে ভয়েস রুমে যোগ দিন।"}[lang];
  document.documentElement.lang = lang;

  /* محتوى المستخدمين (الرسائل) لا يُترجم */
  var SKIP = "script,style,textarea,[contenteditable],[class*=msg],[class*=bubble]";

  function tr(node) {
    var el = node.parentElement;
    if (!el || el.closest(SKIP)) return;
    var v = node.nodeValue;
    /* نحافظ على الإيموجي والمسافات قبل النص */
    var m = v.match(/^([^A-Za-z+\u0621-\u064a]*)([\s\S]*?)(\s*)$/);
    if (m && D.hasOwnProperty(m[2])) node.nodeValue = m[1] + D[m[2]] + m[3];
  }
  function walk(root) {
    if (root.nodeType === 3) return tr(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) tr(n);
  }

  window.RVLang = {
    langs: LANGS,
    get: function () { return lang; },
    set: function (code) {
      if (!LANGS[code]) return;
      try { localStorage.setItem(KEY, code); } catch (e) {}
      location.reload();
    }
  };

  if (!i) return;
  walk(document.body);
  new MutationObserver(function (list) {
    list.forEach(function (r) {
      if (r.type === "characterData") tr(r.target);
      else r.addedNodes.forEach(walk);
    });
  }).observe(document.body, { childList: true, characterData: true, subtree: true });
})();
