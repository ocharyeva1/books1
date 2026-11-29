/**
 * Admin panel language follows the site language (#/ru, #/tk, #/en, #/tr); Russian is the base.
 * a('Русский текст') returns the text in the current site language;
 * "{0}" in a phrase is replaced by the extra argument.
 */
const TR: Record<string, string> = {
  // navigation and common
  'Сообщения': 'Mesajlar', 'Книги': 'Kitaplar', 'Блог': 'Blog', 'Об авторе': 'Yazar hakkında',
  'Доступ к книгам': 'Kitap erişimi', 'Пользователи': 'Kullanıcılar', 'Тексты сайта': 'Site metinleri',
  'Нет прав администратора.': 'Yönetici yetkiniz yok.',
  'Сохранить': 'Kaydet', 'Сохранено': 'Kaydedildi', 'Создано': 'Oluşturuldu', 'Удалено': 'Silindi', 'Удалить': 'Sil',
  'Открыть на сайте': 'Sitede aç', '← Книги': '← Kitaplar', '← Блог': '← Blog', '← К книге': '← Kitaba dön',
  'Язык': 'Dil', 'Статус': 'Durum', 'Раздел': 'Bölüm', 'Черновик': 'Taslak', 'Опубликована': 'Yayımlandı',
  'черновик': 'taslak', 'опубликована': 'yayımlandı', 'Адрес': 'Adres', 'Название': 'Başlık', 'Заголовок': 'Başlık',
  'Туркменистан': 'Türkmenistan', 'Традиции и культура': 'Gelenek ve kültür', 'Медицина': 'Tıp',
  // inquiries
  'Сообщений пока нет.': 'Henüz mesaj yok.', 'Отметить обработанным': 'İşlendi olarak işaretle', 'Вернуть в новые': 'Yeniye geri al',
  // books
  'Название новой книги (по-русски)': 'Yeni kitabın adı', 'Добавить книгу': 'Kitap ekle', 'Введите название': 'Başlığı girin',
  'Основное': 'Genel', 'нет обложки': 'kapak yok', 'Загрузить обложку': 'Kapak yükle', 'Обложка загружена': 'Kapak yüklendi',
  'Адрес (латиницей)': 'Adres (Latin harflerle)', 'Черновик (видно только вам)': 'Taslak (yalnızca siz görürsünüz)',
  'Порядок в списке': 'Listedeki sıra', 'Автор (как показывать)': 'Yazar (gösterilecek ad)', 'Описание': 'Açıklama',
  'Сохранить перевод': 'Çeviriyi kaydet', 'Название обязательно': 'Başlık zorunludur', 'Главы на этом языке': 'Bu dildeki bölümler',
  'бесплатно': 'ücretsiz', 'Глав пока нет.': 'Henüz bölüm yok.', 'Название новой главы': 'Yeni bölümün adı',
  'Добавить главу': 'Bölüm ekle', 'Введите название главы': 'Bölüm adını girin', 'Глава добавлена': 'Bölüm eklendi',
  'Вставить сразу весь текст книги': 'Kitabın tüm metnini bir kerede ekle',
  'Каждая глава начинается со строки «# Название главы». Абзацы разделяйте пустой строкой.':
    'Her bölüm «# Bölüm adı» satırıyla başlar. Paragrafları boş bir satırla ayırın.',
  '# Глава 1\n\nТекст первой главы…\n\n# Глава 2\n\nТекст второй главы…': '# Bölüm 1\n\nBirinci bölümün metni…\n\n# Bölüm 2\n\nİkinci bölümün metni…',
  'Импортировать главы': 'Bölümleri içe aktar', 'Главы импортированы': 'Bölümler içe aktarıldı', 'Нет текста': 'Metin yok',
  'Удалить книгу': 'Kitabı sil', 'Удалить книгу целиком: все переводы, главы и доступы?': 'Kitap tamamen silinsin mi: tüm çeviriler, bölümler ve erişimler?',
  'Удалить главу «{0}» вместе с текстом?': '«{0}» bölümü metniyle birlikte silinsin mi?',
  // chapter
  'Название главы': 'Bölüm adı', 'Номер': 'Sıra no.', 'Бесплатный отрывок (видят все)': 'Ücretsiz bölüm (herkes görür)',
  'Текст': 'Metin', '— абзацы разделяйте пустой строкой · слов:': '(paragrafları boş satırla ayırın) · kelime sayısı:',
  'Сохранить главу': 'Bölümü kaydet', '· язык:': '· dil:',
  // blog
  'Заголовок новой записи': 'Yeni yazının başlığı', 'Новая запись': 'Yeni yazı', 'Введите заголовок': 'Başlığı girin',
  'Картинка записи': 'Yazı görseli', 'Картинка загружена': 'Görsel yüklendi', 'Удалить запись': 'Yazıyı sil', 'Удалить запись?': 'Yazı silinsin mi?',
  // author
  'Фото автора': 'Yazarın fotoğrafı', 'Фото загружено': 'Fotoğraf yüklendi', 'Биография': 'Biyografi',
  '— первый абзац показывается на главной': '(ilk paragraf ana sayfada gösterilir)', 'Произведения': 'Eserler',
  'Ссылки на соцсети': 'Sosyal medya bağlantıları', 'Сайт': 'Web sitesi',
  // access
  'Читатель регистрируется на сайте, затем вы выдаёте ему доступ к книге по его email.':
    'Okuyucu sitede kaydolur, ardından siz ona e-posta adresiyle kitap erişimi verirsiniz.',
  'email читателя': 'okuyucunun e-postası', '— книга —': '(kitap seçin)', 'Выдать доступ': 'Erişim ver', 'Доступ выдан': 'Erişim verildi',
  'Укажите email и книгу': 'E-posta ve kitap seçin',
  'Такой пользователь не найден. Сначала читатель должен зарегистрироваться на сайте.': 'Böyle bir kullanıcı bulunamadı. Okuyucunun önce sitede kaydolması gerekir.',
  'Читатель': 'Okuyucu', 'Книга': 'Kitap', 'Когда': 'Tarih', 'оплата': 'ödeme', 'вручную': 'elle',
  'Забрать доступ': 'Erişimi kaldır', 'Забрать доступ у {0}?': '{0} kullanıcısının erişimi kaldırılsın mı?', 'Доступ снят': 'Erişim kaldırıldı',
  // users
  'Зарегистрирован': 'Kayıt tarihi', 'Роль': 'Rol', 'админ': 'yönetici', 'читатель': 'okuyucu',
  'Сделать админом': 'Yönetici yap', 'Сделать читателем': 'Okuyucu yap',
  'Сделать {0} администратором?': '{0} yönetici yapılsın mı?', 'Убрать права администратора у {0}?': '{0} kullanıcısının yönetici yetkisi kaldırılsın mı?',
  // site texts
  'Здесь можно заменить любую надпись на сайте. Пустое поле — используется стандартный текст (показан серым).':
    'Burada sitedeki herhangi bir yazıyı değiştirebilirsiniz. Alan boşsa standart metin kullanılır (gri gösterilir).',
  'Название сайта': 'Site adı', 'Сохранено. Обновите страницу, чтобы увидеть изменения.': 'Kaydedildi. Değişiklikleri görmek için sayfayı yenileyin.',
};

const TK: Record<string, string> = {
  'Сообщения': 'Hatlar', 'Книги': 'Kitaplar', 'Блог': 'Blog', 'Об авторе': 'Awtor barada',
  'Доступ к книгам': 'Kitaplara rugsat', 'Пользователи': 'Ulanyjylar', 'Тексты сайта': 'Saýtyň ýazgylary',
  'Нет прав администратора.': 'Dolandyryjy hukugyňyz ýok.',
  'Сохранить': 'Ýatda sakla', 'Сохранено': 'Ýatda saklandy', 'Создано': 'Döredildi', 'Удалено': 'Pozuldy', 'Удалить': 'Poz',
  'Открыть на сайте': 'Saýtda aç', '← Книги': '← Kitaplar', '← Блог': '← Blog', '← К книге': '← Kitaba gaýt',
  'Язык': 'Dil', 'Статус': 'Ýagdaýy', 'Раздел': 'Bölüm', 'Черновик': 'Garalama', 'Опубликована': 'Çap edildi',
  'черновик': 'garalama', 'опубликована': 'çap edildi', 'Адрес': 'Salgy', 'Название': 'Ady', 'Заголовок': 'Sözbaşy',
  'Туркменистан': 'Türkmenistan', 'Традиции и культура': 'Däp-dessurlar we medeniýet', 'Медицина': 'Lukmançylyk',
  'Сообщений пока нет.': 'Entek hat ýok.', 'Отметить обработанным': 'Seredildi diýip belle', 'Вернуть в новые': 'Täzelere gaýtar',
  'Название новой книги (по-русски)': 'Täze kitabyň ady', 'Добавить книгу': 'Kitap goş', 'Введите название': 'Adyny ýazyň',
  'Основное': 'Esasy', 'нет обложки': 'daşy ýok', 'Загрузить обложку': 'Daşyny ýükle', 'Обложка загружена': 'Daşy ýüklendi',
  'Адрес (латиницей)': 'Salgy (latyn harplary bilen)', 'Черновик (видно только вам)': 'Garalama (diňe size görünýär)',
  'Порядок в списке': 'Sanawdaky tertibi', 'Автор (как показывать)': 'Awtor (nähili görkezmeli)', 'Описание': 'Beýany',
  'Сохранить перевод': 'Terjimäni ýatda sakla', 'Название обязательно': 'Ady hökmany', 'Главы на этом языке': 'Bu dildäki baplar',
  'бесплатно': 'mugt', 'Глав пока нет.': 'Entek bap ýok.', 'Название новой главы': 'Täze babyň ady',
  'Добавить главу': 'Bap goş', 'Введите название главы': 'Babyň adyny ýazyň', 'Глава добавлена': 'Bap goşuldy',
  'Вставить сразу весь текст книги': 'Kitabyň ähli tekstini birden goýmak',
  'Каждая глава начинается со строки «# Название главы». Абзацы разделяйте пустой строкой.':
    'Her bap «# Babyň ady» setiri bilen başlanýar. Abzaslary boş setir bilen bölüň.',
  '# Глава 1\n\nТекст первой главы…\n\n# Глава 2\n\nТекст второй главы…': '# 1-nji bap\n\nBirinji babyň teksti…\n\n# 2-nji bap\n\nIkinji babyň teksti…',
  'Импортировать главы': 'Baplary goş', 'Главы импортированы': 'Baplar goşuldy', 'Нет текста': 'Tekst ýok',
  'Удалить книгу': 'Kitaby poz', 'Удалить книгу целиком: все переводы, главы и доступы?': 'Kitap doly pozulsynmy: ähli terjimeler, baplar we rugsatlar?',
  'Удалить главу «{0}» вместе с текстом?': '«{0}» bap teksti bilen bilelikde pozulsynmy?',
  'Название главы': 'Babyň ady', 'Номер': 'Belgisi', 'Бесплатный отрывок (видят все)': 'Mugt bölek (hemmeler görýär)',
  'Текст': 'Tekst', '— абзацы разделяйте пустой строкой · слов:': '(abzaslary boş setir bilen bölüň) · söz sany:',
  'Сохранить главу': 'Baby ýatda sakla', '· язык:': '· dili:',
  'Заголовок новой записи': 'Täze ýazgynyň sözbaşysy', 'Новая запись': 'Täze ýazgy', 'Введите заголовок': 'Sözbaşyny ýazyň',
  'Картинка записи': 'Ýazgynyň suraty', 'Картинка загружена': 'Surat ýüklendi', 'Удалить запись': 'Ýazgyny poz', 'Удалить запись?': 'Ýazgy pozulsynmy?',
  'Фото автора': 'Awtoryň suraty', 'Фото загружено': 'Surat ýüklendi', 'Биография': 'Terjimehal',
  '— первый абзац показывается на главной': '(birinji abzas baş sahypada görkezilýär)', 'Произведения': 'Eserler',
  'Ссылки на соцсети': 'Sosial ulgamlara salgylar', 'Сайт': 'Saýt',
  'Читатель регистрируется на сайте, затем вы выдаёте ему доступ к книге по его email.':
    'Okyjy saýtda hasaba durýar, soňra siz oňa e-poçtasy boýunça kitaba rugsat berýärsiňiz.',
  'email читателя': 'okyjynyň e-poçtasy', '— книга —': '(kitaby saýlaň)', 'Выдать доступ': 'Rugsat ber', 'Доступ выдан': 'Rugsat berildi',
  'Укажите email и книгу': 'E-poçtany we kitaby görkeziň',
  'Такой пользователь не найден. Сначала читатель должен зарегистрироваться на сайте.': 'Beýle ulanyjy tapylmady. Ilki okyjy saýtda hasaba durmaly.',
  'Читатель': 'Okyjy', 'Книга': 'Kitap', 'Когда': 'Senesi', 'оплата': 'töleg', 'вручную': 'el bilen',
  'Забрать доступ': 'Rugsady aýyr', 'Забрать доступ у {0}?': '{0} ulanyjydan rugsat aýrylsynmy?', 'Доступ снят': 'Rugsat aýryldy',
  'Зарегистрирован': 'Hasaba duran senesi', 'Роль': 'Orny', 'админ': 'dolandyryjy', 'читатель': 'okyjy',
  'Сделать админом': 'Dolandyryjy et', 'Сделать читателем': 'Okyjy et',
  'Сделать {0} администратором?': '{0} dolandyryjy edilsinmi?', 'Убрать права администратора у {0}?': '{0} ulanyjydan dolandyryjy hukugy aýrylsynmy?',
  'Здесь можно заменить любую надпись на сайте. Пустое поле — используется стандартный текст (показан серым).':
    'Bu ýerde saýtdaky islendik ýazgyny çalşyp bilersiňiz. Meýdan boş bolsa, adaty tekst ulanylýar (çal reňkde görkezilen).',
  'Название сайта': 'Saýtyň ady', 'Сохранено. Обновите страницу, чтобы увидеть изменения.': 'Ýatda saklandy. Üýtgeşmeleri görmek üçin sahypany täzeläň.',
};

const EN: Record<string, string> = {
  'Сообщения': 'Messages', 'Книги': 'Books', 'Блог': 'Blog', 'Об авторе': 'About the author',
  'Доступ к книгам': 'Book access', 'Пользователи': 'Users', 'Тексты сайта': 'Site texts',
  'Нет прав администратора.': 'You do not have administrator rights.',
  'Сохранить': 'Save', 'Сохранено': 'Saved', 'Создано': 'Created', 'Удалено': 'Deleted', 'Удалить': 'Delete',
  'Открыть на сайте': 'Open on the site', '← Книги': '← Books', '← Блог': '← Blog', '← К книге': '← Back to the book',
  'Язык': 'Language', 'Статус': 'Status', 'Раздел': 'Section', 'Черновик': 'Draft', 'Опубликована': 'Published',
  'черновик': 'draft', 'опубликована': 'published', 'Адрес': 'Address', 'Название': 'Title', 'Заголовок': 'Title',
  'Туркменистан': 'Turkmenistan', 'Традиции и культура': 'Traditions and culture', 'Медицина': 'Medicine',
  'Сообщений пока нет.': 'No messages yet.', 'Отметить обработанным': 'Mark as handled', 'Вернуть в новые': 'Move back to new',
  'Название новой книги (по-русски)': 'Title of the new book', 'Добавить книгу': 'Add book', 'Введите название': 'Enter a title',
  'Основное': 'General', 'нет обложки': 'no cover', 'Загрузить обложку': 'Upload cover', 'Обложка загружена': 'Cover uploaded',
  'Адрес (латиницей)': 'Address (Latin letters)', 'Черновик (видно только вам)': 'Draft (visible only to you)',
  'Порядок в списке': 'Order in the list', 'Автор (как показывать)': 'Author (as displayed)', 'Описание': 'Description',
  'Сохранить перевод': 'Save translation', 'Название обязательно': 'A title is required', 'Главы на этом языке': 'Chapters in this language',
  'бесплатно': 'free', 'Глав пока нет.': 'No chapters yet.', 'Название новой главы': 'Title of the new chapter',
  'Добавить главу': 'Add chapter', 'Введите название главы': 'Enter the chapter title', 'Глава добавлена': 'Chapter added',
  'Вставить сразу весь текст книги': 'Paste the whole text of the book at once',
  'Каждая глава начинается со строки «# Название главы». Абзацы разделяйте пустой строкой.':
    'Each chapter starts with a line "# Chapter title". Separate paragraphs with an empty line.',
  '# Глава 1\n\nТекст первой главы…\n\n# Глава 2\n\nТекст второй главы…': '# Chapter 1\n\nText of the first chapter…\n\n# Chapter 2\n\nText of the second chapter…',
  'Импортировать главы': 'Import chapters', 'Главы импортированы': 'Chapters imported', 'Нет текста': 'No text',
  'Удалить книгу': 'Delete book', 'Удалить книгу целиком: все переводы, главы и доступы?': 'Delete the whole book, with all translations, chapters and access?',
  'Удалить главу «{0}» вместе с текстом?': 'Delete the chapter "{0}" with its text?',
  'Название главы': 'Chapter title', 'Номер': 'Number', 'Бесплатный отрывок (видят все)': 'Free excerpt (visible to everyone)',
  'Текст': 'Text', '— абзацы разделяйте пустой строкой · слов:': '(separate paragraphs with an empty line) · words:',
  'Сохранить главу': 'Save chapter', '· язык:': '· language:',
  'Заголовок новой записи': 'Title of the new post', 'Новая запись': 'New post', 'Введите заголовок': 'Enter a title',
  'Картинка записи': 'Post image', 'Картинка загружена': 'Image uploaded', 'Удалить запись': 'Delete post', 'Удалить запись?': 'Delete this post?',
  'Фото автора': 'Author photo', 'Фото загружено': 'Photo uploaded', 'Биография': 'Biography',
  '— первый абзац показывается на главной': '(the first paragraph is shown on the home page)', 'Произведения': 'Works',
  'Ссылки на соцсети': 'Social media links', 'Сайт': 'Website',
  'Читатель регистрируется на сайте, затем вы выдаёте ему доступ к книге по его email.':
    'A reader signs up on the site, then you give them access to a book by their email.',
  'email читателя': 'reader email', '— книга —': '(choose a book)', 'Выдать доступ': 'Give access', 'Доступ выдан': 'Access given',
  'Укажите email и книгу': 'Enter an email and choose a book',
  'Такой пользователь не найден. Сначала читатель должен зарегистрироваться на сайте.': 'No such user. The reader must sign up on the site first.',
  'Читатель': 'Reader', 'Книга': 'Book', 'Когда': 'Date', 'оплата': 'payment', 'вручную': 'manual',
  'Забрать доступ': 'Remove access', 'Забрать доступ у {0}?': 'Remove access for {0}?', 'Доступ снят': 'Access removed',
  'Зарегистрирован': 'Signed up', 'Роль': 'Role', 'админ': 'admin', 'читатель': 'reader',
  'Сделать админом': 'Make admin', 'Сделать читателем': 'Make reader',
  'Сделать {0} администратором?': 'Make {0} an administrator?', 'Убрать права администратора у {0}?': 'Remove administrator rights from {0}?',
  'Здесь можно заменить любую надпись на сайте. Пустое поле — используется стандартный текст (показан серым).':
    'Here you can replace any text on the site. If a field is empty, the standard text is used (shown in grey).',
  'Название сайта': 'Site name', 'Сохранено. Обновите страницу, чтобы увидеть изменения.': 'Saved. Reload the page to see the changes.',
};

const DICTS: Record<string, Record<string, string>> = { tr: TR, tk: TK, en: EN };
const siteLocale = () => window.location.hash.slice(2, 4);

export function a(ru: string, arg?: string) {
  const s = DICTS[siteLocale()]?.[ru] ?? ru;
  return arg === undefined ? s : s.replace('{0}', arg);
}

const DATE_LOCALES: Record<string, string> = { ru: 'ru', tr: 'tr', en: 'en-GB', tk: 'ru' };
export const dateLocale = () => DATE_LOCALES[siteLocale()] ?? 'ru';
