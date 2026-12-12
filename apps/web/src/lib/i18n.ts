// i18n core — locales, validation and the UI dictionary.
// Showcase build (D-016): texts are minimal introductions only; no RFQ/pricing flow.
// Content of each language is written independently (not translated literal), §7.1.
// Trilingual since 2026-11-28 (owner request): fa (RTL) + en (LTR) + ru (LTR) —
// Russian copy uses the feed-industry terminology standard in Russia
// (шрот, жмых, сырой протеин, фуражное зерно, натурная масса, сорная примесь…).

export const locales = ["fa", "en", "ru"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fa";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function dirFor(locale: Locale): "rtl" | "ltr" {
  return locale === "fa" ? "rtl" : "ltr";
}

export const themes = ["green", "grayscale", "slate", "bronze"] as const;
export type Theme = (typeof themes)[number];
export const defaultTheme: Theme = "green";

export function isTheme(value: string): value is Theme {
  return (themes as readonly string[]).includes(value);
}

export const themeLabels: Record<Theme, { fa: string; en: string; ru: string }> = {
  green: { fa: "سبز", en: "Green", ru: "Зелёная" },
  grayscale: { fa: "خاکستری", en: "Grayscale", ru: "Серая" },
  slate: { fa: "آبی‌خاکستری", en: "Slate", ru: "Серо-синяя" },
  bronze: { fa: "برنز", en: "Bronze", ru: "Бронзовая" },
};

// Three-locale inline picker for page-level copy that is not worth a ui entry.
export function tr(l: Locale, fa: string, en: string, ru: string): string {
  return l === "fa" ? fa : l === "en" ? en : ru;
}

export const ui = {
  brandPlaceholder: {
    fa: "هوشمند آذین",
    en: "Hooshmand Azin",
    ru: "Хушманд Азин",
  },
  nav: {
    home: { fa: "خانه", en: "Home", ru: "Главная" },
    products: { fa: "محصولات", en: "Products", ru: "Продукция" },
    insights: { fa: "مقالات", en: "Insights", ru: "Статьи" },
    about: { fa: "درباره ما", en: "About Us", ru: "О компании" },
    contact: { fa: "تماس با ما", en: "Contact Us", ru: "Контакты" },
  },
  cta: {
    contact: { fa: "تماس با ما", en: "Contact Us", ru: "Связаться с нами" },
    allProducts: { fa: "همه محصولات", en: "All products", ru: "Вся продукция" },
    allInsights: { fa: "همه مقالات", en: "All articles", ru: "Все статьи" },
    viewProduct: { fa: "مشاهده", en: "View", ru: "Подробнее" },
    callUs: { fa: "تماس مستقیم", en: "Call us directly", ru: "Прямой звонок" },
    // formal closing band (owner feedback 2026-11-22: «خیلی رسمی بنویس»)
    bandTitle: { fa: "ارتباط با ما", en: "Contact", ru: "Связь с нами" },
    bandBody: {
      fa: "برای دریافت اطلاعات بیشتر یا هرگونه هماهنگی، از طریق صفحه تماس در ارتباط باشید؛ پاسخ‌گویی در ساعات اداری صورت می‌پذیرد.",
      en: "For further information or any coordination, please reach us via the contact page; responses are provided during office hours.",
      ru: "Для получения дополнительной информации и согласования вопросов свяжитесь с нами через страницу контактов; ответы предоставляются в рабочие часы.",
    },
  },
  demoBadge: {
    fa: "نمونه — داده نمایشی",
    en: "SAMPLE / DEMO data",
    ru: "ОБРАЗЕЦ / демо-данные",
  },
  demoNotice: {
    fa: "نسخه آزمایشی؛ محتوا پس از تأیید مالک جایگزین می‌شود.",
    en: "Pre-release build; content is replaced once the owner approves it.",
    ru: "Предрелизная сборка; содержимое будет заменено после утверждения владельцем.",
  },
  home: {
    heroTitle: {
      fa: "نهاده‌های دامی، غلات و دانه‌های روغنی",
      en: "Feed ingredients, grains and oilseeds",
      ru: "Кормовые ингредиенты, зерновые и масличные культуры",
    },
    heroSubtitle: {
      fa: "نمایشگاه کالای تأمین‌کننده نهاده — معرفی کوتاه، انتخاب آسان.",
      en: "A supplier showcase — short introductions, easy choices.",
      ru: "Витрина поставщика — краткие описания, лёгкий выбор.",
    },
    categoriesTitle: { fa: "دسته بندی محصولات", en: "Products Category", ru: "Продукция" },
    introTitle: { fa: "ما که هستیم؟", en: "Who we are", ru: "Кто мы" },
    // Owner-provided fact (2026-11-22): a trading company in animal feed
    // ingredients and related products — three lines, no fabricated claims.
    introLines: {
      fa: [
        "ما یک شرکت بازرگانی در حوزه نهاده‌های دامی، غلات و دانه‌های روغنی هستیم.",
        "فعالیت ما بر تأمین و معرفی شفاف این محصولات و کالاهای مرتبط استوار است.",
        "هر کالا را کوتاه و دقیق معرفی می‌کنیم تا انتخاب آسان باشد؛ برای جزئیات بیشتر، در تماس هستیم.",
      ],
      en: [
        "We are a trading company specialising in animal feed ingredients, cereals and oilseeds.",
        "Our work is built on the transparent supply and presentation of these products and related goods.",
        "We introduce every product briefly and precisely so that choosing is easy — for details, we are one message away.",
      ],
      ru: [
        "Мы — торговая компания в сфере кормовых ингредиентов, зерновых и масличных культур.",
        "Наша работа строится на прозрачной поставке и представлении этой продукции и сопутствующих товаров.",
        "Каждый продукт мы представляем кратко и точно, чтобы выбор был простым; за подробностями — мы на связи.",
      ],
    },
  },
  products: {
    title: { fa: "محصولات", en: "Products", ru: "Продукция" },
    intro: {
      fa: "کاتالوگ نمایشگاهی نهاده‌ها؛ برای هر کالا جزئیات کوتاه در صفحه خودش.",
      en: "A showcase ingredient catalogue; each product has its own short page.",
      ru: "Витрина ингредиентов; у каждого продукта — своя страница с кратким описанием.",
    },
    filterAll: { fa: "همه", en: "All", ru: "Все" },
    productsIn: { fa: "کالا", en: "products", ru: "позиций" },
    specsTitle: { fa: "مشخصات", en: "Specifications", ru: "Характеристики" },
    specOnRequest: {
      fa: "در تماس اعلام می‌شود",
      en: "Provided on request",
      ru: "Предоставляется по запросу",
    },
    categoryLabel: { fa: "دسته", en: "Category", ru: "Категория" },
    // ERP — add-product form labels
    addProduct: { fa: "افزودن محصول جدید", en: "Add new product", ru: "Добавить товар" },
    newProductTitle: { fa: "محصول جدید", en: "New product", ru: "Новый товар" },
    productCreated: { fa: "محصول جدید ساخته شد ✓", en: "New product created ✓", ru: "Товар создан ✓" },
    chooseCategory: { fa: "انتخاب دسته", en: "Choose category", ru: "Выбрать категорию" },
    nameFaLabel: { fa: "نام فارسی", en: "Persian name", ru: "Имя (FA)" },
    priceLabel: { fa: "قیمت", en: "Price", ru: "Цена" },
    pricePerKg: { fa: "هر کیلوگرم", en: "per kilogram", ru: "за килограмм" },
    pricePerTonne: { fa: "هر تن", en: "per tonne", ru: "за тонну" },
    priceUnit: { fa: "تومان", en: "Toman", ru: "томан" },
    priceOnRequest: { fa: "استعلام قیمت", en: "Price on request", ru: "Цена по запросу" },
    priceDemoNote: {
      fa: "قیمت نمونه (DEMO)؛ قیمت نهایی هنگام تماس اعلام می‌شود.",
      en: "Sample price (DEMO); the final quote is confirmed on contact.",
      ru: "Образец цены (DEMO); окончательная цена — при обращении.",
    },
    moreInfo: { fa: "اطلاعات بیشتر", en: "More information", ru: "Подробнее" },
    buyContact: { fa: "تماس برای خرید", en: "Contact to buy", ru: "Связаться для покупки" },
    detailsTitle: { fa: "اطلاعات محصول", en: "Product details", ru: "Информация о продукте" },
    overviewTitle: { fa: "معرفی کالا", en: "Overview", ru: "Обзор" },
    descriptionTitle: { fa: "توضیحات", en: "Description", ru: "Описание" },
    usageTitle: { fa: "کاربرد", en: "Usage", ru: "Применение" },
    factsTitle: { fa: "خلاصه کالا", en: "At a glance", ru: "Кратко" },
    factPackaging: { fa: "بسته‌بندی", en: "Packaging", ru: "Упаковка" },
    factStorage: { fa: "شرایط نگهداری", en: "Storage", ru: "Условия хранения" },
    factMoq: { fa: "حداقل سفارش", en: "Minimum order", ru: "Минимальный заказ" },
    factShipping: { fa: "شرایط حمل", en: "Shipping terms", ru: "Условия поставки" },
    factOrigin: { fa: "مبدأ", en: "Origin", ru: "Происхождение" },
    factGrade: { fa: "گرید", en: "Grade", ru: "Сорт" },
    factRegistration: { fa: "شماره درج", en: "Registration No.", ru: "Рег. №" },
    purchaseTitle: { fa: "خرید و استعلام", en: "Purchase & inquiry", ru: "Покупка и запрос" },
    purchaseBody: {
      fa: "برای دریافت قیمت نهایی، موجودی و شرایط تحویل، با ما تماس بگیرید.",
      en: "Contact us for the final quote, availability and delivery terms.",
      ru: "Свяжитесь с нами для окончательной цены, наличия и условий поставки.",
    },
    relatedTitle: { fa: "محصولات مرتبط", en: "Related products", ru: "Связанная продукция" },
  },
  search: {
    title: { fa: "جستجوی محصولات", en: "Search products", ru: "Поиск продукции" },
    subtitle: {
      fa: "نام کالا، دسته‌بندی یا مشخصات را جستجو کنید و در چند ثانیه کالای مناسب را پیدا کنید.",
      en: "Search by product name, category or specification and find the right ingredient in seconds.",
      ru: "Ищите по названию, категории или характеристике — и находите нужный ингредиент за секунды.",
    },
    placeholder: {
      fa: "مثلاً کنجاله سویا، ذرت، آنتی‌اکسیدان…",
      en: "e.g. soybean meal, corn, antioxidants…",
      ru: "например, соевый шрот, кукуруза, антиоксиданты…",
    },
    submit: { fa: "جستجو", en: "Search", ru: "Найти" },
    clear: { fa: "پاک کردن", en: "Clear", ru: "Сбросить" },
    resultsFor: { fa: "نتایج جستجو برای", en: "Results for", ru: "Результаты для" },
    resultCount: { fa: "کالا پیدا شد", en: "products found", ru: "позиций найдено" },
    noneTitle: { fa: "محصولی پیدا نشد", en: "No products found", ru: "Ничего не найдено" },
    noneBody: {
      fa: "عبارت دیگری را امتحان کنید یا از دسته‌بندی‌ها برای پیدا کردن کالا کمک بگیرید.",
      en: "Try another term, or browse the categories to find the product.",
      ru: "Попробуйте другой запрос или выберите категорию.",
    },
    allTitle: { fa: "همه محصولات", en: "All products", ru: "Вся продукция" },
    allHint: {
      fa: "برای شروع جستجو کنید یا از میان کالاهای زیر انتخاب کنید.",
      en: "Start typing above, or pick a product below.",
      ru: "Начните поиск выше или выберите продукт ниже.",
    },
    browseCategories: { fa: "دسته‌بندی‌ها", en: "Categories", ru: "Категории" },
    inCategory: { fa: "دسته", en: "Category", ru: "Категория" },
  },
  insights: {
    title: { fa: "مقالات", en: "Insights", ru: "Статьи" },
    intro: {
      fa: "نکته‌های کوتاه و راهنماهای انتخاب نهاده.",
      en: "Short notes and ingredient selection guides.",
      ru: "Короткие заметки и руководства по выбору ингредиентов.",
    },
    read: { fa: "خواندن", en: "Read", ru: "Читать" },
    published: { fa: "انتشار", en: "Published", ru: "Опубликовано" },
    updated: { fa: "به‌روزرسانی", en: "Updated", ru: "Обновлено" },
  },
  about: {
    title: { fa: "درباره ما", en: "About Us", ru: "О компании" },
    intro: {
      fa: "معرفی رسمی شرکت پس از اعلام مالک در این صفحه قرار می‌گیرد؛ آنچه می‌بینید متن نمونه است.",
      en: "The official company introduction appears here once the owner provides it; the current text is a placeholder.",
      ru: "Официальное представление компании появится здесь после утверждения владельцем; текущий текст — образец.",
    },
    heroSubtitle: {
      fa: "شرکتی بازرگانی در حوزه نهاده‌های دامی، غلات و دانه‌های روغنی؛ با معرفی شفاف کالا و ارتباطی ساده.",
      en: "A trading company in feed ingredients, cereals and oilseeds — transparent product presentation, simple communication.",
      ru: "Торговая компания в сфере кормовых ингредиентов, зерновых и масличных культур — прозрачное представление продукции и простая связь.",
    },
    pointsTitle: { fa: "تأکیدهای ما", en: "Our focus", ru: "Наши приоритеты" },
    missionTitle: { fa: "ماموریت ما", en: "Our mission", ru: "Наша миссия" },
    missionBody: {
      fa: "تأمین شفاف و قابل اتکای نهاده‌های دامی، غلات و دانه‌های روغنی؛ همراه با معرفی دقیق کالا، اسناد فنی و ارتباطی ساده.",
      en: "Transparent, dependable supply of feed ingredients, cereals and oilseeds — backed by precise product introductions, technical documents and simple communication.",
      ru: "Прозрачные и надёжные поставки кормовых ингредиентов, зерновых и масличных культур — с точным описанием товара, техническими документами и простой связью.",
    },
    visionTitle: { fa: "چشم‌انداز ما", en: "Our vision", ru: "Наше видение" },
    visionBody: {
      fa: "تبدیل شدن به مرجع قابل اعتماد معرفی و تأمین نهاده‌های دامی در منطقه، با شفافیت در هر مرحله از تجارت.",
      en: "To become the region's trusted reference for presenting and supplying feed ingredients, with transparency at every step of trade.",
      ru: "Стать надёжным ориентиром региона в представлении и поставке кормовых ингредиентов — с прозрачностью на каждом этапе сделки.",
    },
    valuesEyebrow: { fa: "ارزش‌های ما", en: "Our values", ru: "Наши ценности" },
    valuesTitleLead: { fa: "آنچه ما را", en: "What makes us", ru: "Что нас" },
    valuesTitleHighlight: { fa: "متمایز می‌کند", en: "different", ru: "отличает" },
    values: {
      fa: [
        { t: "تعهد به کیفیت", d: "کیفیت، در تمام مراحل تجارت با ما همراه است." },
        { t: "نوآوری", d: "همواره به دنبال راهکارهای جدید و کارآمد هستیم." },
        { t: "همکاری بلندمدت", d: "ما به رشد پایدار با شرکای خود باور داریم." },
        { t: "صداقت و شفافیت", d: "اعتماد، پایه‌ی همه همکاری‌های ماست." },
      ],
      en: [
        { t: "Commitment to quality", d: "Quality accompanies us at every stage of trade." },
        { t: "Innovation", d: "We constantly look for new and efficient solutions." },
        { t: "Long-term partnership", d: "We believe in sustainable growth with our partners." },
        { t: "Honesty & transparency", d: "Trust is the foundation of all our collaborations." },
      ],
      ru: [
        { t: "Приверженность качеству", d: "Качество сопровождает нас на каждом этапе торговли." },
        { t: "Инновации", d: "Мы постоянно ищем новые и эффективные решения." },
        { t: "Долгосрочное сотрудничество", d: "Мы верим в устойчивый рост вместе с нашими партнёрами." },
        { t: "Честность и прозрачность", d: "Доверие — основа любого нашего сотрудничества." },
      ],
    },
    categoriesEyebrow: { fa: "محصولات ما", en: "Our products", ru: "Наша продукция" },
    categoriesTitle: { fa: "دسته‌بندی محصولات", en: "Product categories", ru: "Категории продукции" },
    cowCaption: {
      fa: "نهاده‌های دامی؛ از تأمین تا تحویل",
      en: "Feed ingredients, from supply to delivery",
      ru: "Кормовые ингредиенты — от поставки до доставки",
    },
  },
  contact: {
    title: { fa: "تماس با ما", en: "Contact Us", ru: "Контакты" },
    intro: {
      fa: "برای هر پرسشی در دسترسیم؛ پاسخ‌گویی در ساعات کاری.",
      en: "We are reachable for any question; replies during office hours.",
      ru: "Мы на связи по любым вопросам; ответим в рабочие часы.",
    },
    phone: { fa: "تلفن", en: "Phone", ru: "Телефон" },
    email: { fa: "ایمیل", en: "Email", ru: "Эл. почта" },
    address: { fa: "نشانی", en: "Address", ru: "Адрес" },
    hours: { fa: "ساعات کاری", en: "Office hours", ru: "Часы работы" },
    hoursValue: { fa: "شنبه تا پنجشنبه، ۹ تا ۱۷", en: "Saturday–Thursday, 9–17", ru: "Суббота–четверг, 9:00–17:00" },
    messengers: { fa: "پیام‌رسان‌ها", en: "Messaging", ru: "Мессенджеры" },
    messengersSoon: {
      fa: "کانال‌های پیام‌رسان پس از تأیید مالک فعال می‌شود.",
      en: "Messaging channels activate after owner approval.",
      ru: "Каналы мессенджеров активируются после утверждения владельцем.",
    },
    demoContact: {
      fa: "اطلاعات تماس نمونه است و پس از تأیید مالک جایگزین می‌شود.",
      en: "Contact details are placeholders until the owner approves them.",
      ru: "Контактные данные — образцы и будут заменены после утверждения владельцем.",
    },
    formTitle: { fa: "پیام مستقیم", en: "Direct message", ru: "Прямое сообщение" },
    name: { fa: "نام", en: "Name", ru: "Имя" },
    emailField: { fa: "ایمیل", en: "Email", ru: "Эл. почта" },
    phoneField: { fa: "تلفن (اختیاری)", en: "Phone (optional)", ru: "Телефон (необязательно)" },
    message: { fa: "پیام", en: "Message", ru: "Сообщение" },
    consent: { fa: "با سیاست حریم خصوصی موافقم.", en: "I agree to the Privacy Policy.", ru: "Я согласен с Политикой конфиденциальности." },
    submit: { fa: "ارسال پیام", en: "Send message", ru: "Отправить сообщение" },
    sending: { fa: "در حال ارسال…", en: "Sending…", ru: "Отправка…" },
    success: {
      fa: "پیام شما ثبت شد؛ در ساعات کاری پاسخ می‌دهیم.",
      en: "Your message is received; we reply during office hours.",
      ru: "Ваше сообщение получено; ответим в рабочие часы.",
    },
    error: { fa: "ارسال ناموفق بود. دوباره تلاش کنید.", en: "Sending failed. Please try again.", ru: "Не удалось отправить. Попробуйте ещё раз." },
  },
  footer: {
    legal: { fa: "حقوقی", en: "Legal", ru: "Правовая информация" },
    demoContact: {
      fa: "اطلاعات تماس پس از تأیید مالک در این بخش قرار می‌گیرد (DEMO).",
      en: "Contact details will appear here after owner approval (DEMO).",
      ru: "Контактные данные появятся здесь после утверждения владельцем (DEMO).",
    },
  },
  notFound: {
    title: { fa: "صفحه پیدا نشد", en: "Page not found", ru: "Страница не найдена" },
    body: {
      fa: "آدرس مورد نظر وجود ندارد یا تغییر کرده است.",
      en: "The address you requested does not exist or has moved.",
      ru: "Запрошенный адрес не существует или был перемещён.",
    },
    home: { fa: "بازگشت به خانه", en: "Back to home", ru: "Вернуться на главную" },
  },
} as const;

export type UIStrings = typeof ui;

export function t(locale: Locale, section: keyof UIStrings, key: string): string {
  const entry = (ui[section] as Record<string, Record<Locale, string>>)[key];
  return entry?.[locale] ?? entry?.[defaultLocale] ?? key;
}

// Persian digits rule: only the Persian site renders Persian digits (۰-۹).
const faDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"] as const;
export function toFaDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => faDigits[Number(d)]);
}

// Price display: locale-aware grouping/digits (fa uses Persian digits + ٬).
export function formatPrice(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(
    locale === "fa" ? "fa-IR" : locale === "ru" ? "ru-RU" : "en-US",
  ).format(amount);
}

// Date display: fa = Jalali with Persian digits; ru = DD.MM.YYYY (Russian standard); en = ISO.
export function formatDate(date: Date, locale: Locale): string {
  if (locale === "fa") {
    // lightweight Jalali conversion (accurate for 1970–2100)
    const gy = date.getFullYear();
    const gm = date.getMonth() + 1;
    const gd = date.getDate();
    const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    let jy = gy <= 1600 ? 0 : 979;
    const gy2 = gy <= 1600 ? gy - 621 : gy - 1600;
    const gy3 = gm > 2 ? gy2 + 1 : gy2;
    let days =
      365 * gy2 +
      Math.floor((gy3 + 3) / 4) -
      Math.floor((gy3 + 99) / 100) +
      Math.floor((gy3 + 399) / 400) -
      80 +
      gd +
      g_d_m[gm - 1];
    jy += 33 * Math.floor(days / 12053);
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
      jy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }
    const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
    const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
    return toFaDigits(`${jy}/${String(jm).padStart(2, "0")}/${String(jd).padStart(2, "0")}`);
  }
  if (locale === "ru") {
    const d = String(date.getDate()).padStart(2, "0");
    const m = String(date.getMonth() + 1).padStart(2, "0");
    return `${d}.${m}.${date.getFullYear()}`;
  }
  return date.toISOString().slice(0, 10);
}
