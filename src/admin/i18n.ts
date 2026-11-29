/**
 * Admin panel language: Russian by default, Turkish on the Turkish site (#/tr/...).
 * a('Русский текст') returns the Turkish text when the admin is opened in Turkish;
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

const isTurkish = () => window.location.hash.startsWith('#/tr');

export function a(ru: string, arg?: string) {
  const s = isTurkish() ? TR[ru] ?? ru : ru;
  return arg === undefined ? s : s.replace('{0}', arg);
}

export const dateLocale = () => (isTurkish() ? 'tr' : 'ru');
