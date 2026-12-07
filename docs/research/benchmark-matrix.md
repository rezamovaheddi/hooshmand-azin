# benchmark-matrix.md — مقایسه بنچمارک با سایر سایت‌های معتبر (بخش ۴.۴ و ۴.۵)

**پروژه:** agrifeed-platform | **مالک سند:** Agent 2 (Research) | **تاریخ بررسی:** ۲۰۲۶-۱۱-۲۱
**مرجع مأموریت:** `MASTER_PROMPT.md` بخش ۴.۴ (مقایسه با ۴ تا ۶ سایت معتبر) و ۴.۵ (Scorecard ۹ بعدی)
**برچسب‌های اعتماد (طبق بخش ۴.۶):** `Verified` (مشاهده مستقیم با مدرک) | `Inferred` (برداشت منطقی با ذکر مبنا) | `Unknown` (داده در دسترس نیست) | `Recommendation` (پیشنهاد تیم)

---

## ۰. روش‌شناسی و محدودیت‌ها

- **ابزارها:** `mcp__web_reader__webReader` (بازگشت metadata و ساختار صفحه) و `WebFetch` (خلاصه‌سازی ساختاری) و `WebSearch` (یافتن سایت‌های فارسی).
- **پروتکل غیرتهاجمی:** برای هر سایت ابتدا `robots.txt` خوانده شد؛ سپس حداکثر ۳ تا ۵ صفحه عمومی، به‌صورت ترتیبی و بدون خزش انبوه. برای سایت‌هایی که `Crawl-delay` داشتند (bunge.com: 10 ثانیه) درخواست‌ها با فاصله ارسال شد.
- **فقط مشاهده:** هیچ متنی/تصویری کپی نشده است؛ دارایی‌ها فقط از نظر الگوی ساختاری توصیف شده‌اند.
- **محدودیت‌های ابزاری (مهم):**
  1. در این نشست امکان گرفتن اسکرین‌شات دسکتاپ/موبایل و اجرای Lighthouse وجود نداشت؛ بنابراین **تجربه موبایل و عملکرد به‌صورت مستقیم آزموده نشد** و امتیازهای مرتبط `Inferred` (بر مبنای viewport، PWA، فونت preload، سنگینی Stack شخص ثالث) یا `Unknown` هستند.
  2. چند صفحه با خطای ۴۰۴ یا رندر سمت کلاینت (JS-only) قابل مشاهده نبود؛ این موارد صراحتاً در بخش «موارد Unknown» آمده است.
- **تاریخ همه مشاهدات:** ۲۰۲۶-۱۱-۲۱ مگر اینکه خلاف آن در شواهد ذکر شود.

---

## ۱. جدول مقایسه کلی (بخش ۴.۴)

| # | سایت | حوزه | ساختار منو | کیفیت کاتالوگ | مسیر RFQ/استعلام | دوزبانگی | اعتمادسازی | نقاط قوت | نقاط ضعف | وضعیت دسترسی |
|---|------|------|-----------|---------------|------------------|----------|------------|----------|----------|--------------|
| ۱ | dsm-firmenich.com | تولیدکننده بین‌المللی وییتامین/پرمیکس و افزودنی‌های تغذیه دام (واحد Animal Nutrition & Health) | منوی شرکتی + در بخش ANH: Species / Challenges / Products & Services / Sustainability / News (Verified) | کاتالوگ مبتنی بر «خانواده محصول» (Vitamins، Premixes، Enzymes، Mycotoxin Deactivators و…) + ابزارهای فنی مانند Mycotoxin Contamination و Vitamin Academy (Verified) | فرم «Contact a specialist» + ورود به Customer Portal؛ بدون RFQ عمومی و بدون قیمت (Verified) | سایت شرکتی ۸ زبان (EN/DE/FR/NL/ES/PT-BR/JA/KO) + نسخه‌های ANH (EN Global/EN NA/PT/ES/DE) با hreflang و canonical صحیح (Verified) | ۱۵۰ سال سابقه، EPD، گزارش پایداری، آمار مالی رسمی (Verified) | Taxonomy سه‌گانه گونه/چالش/محصول که برای کاربر فنی عالی است؛ ابزارهای تعاملی به‌عنوان Lead Magnet؛ سئوی چندزبانه تمیز | مسیر تماس طولانی (فرم Marketo و پرتال مشتری)؛ کاتالوگ برای «کالای فله» (ذرت/کنجاله) نیست؛ پیچیدگی شرکتی زیاد | Verified |
| ۲ | cargill.com (بخش Animal Nutrition) | تاجر/فرآور جهانی غلات و ارائه‌دهنده خوراک دام از طریق برندها | منوی بخشی (Industry Divisions)؛ بخش AN با ساختار گونه‌ها + برندها (Cargill, Delacon, Diamond V, EWOS, Nutrena, Provimi, Purina) (Verified) | کاتالوگ عمومی ضعیف؛ معرفی برند و «حل» به‌جای مشخصات فنی (Verified) | بدون RFQ؛ تماس از طریق صفحه Contact عمومی و سایت‌های کشوری (Verified) | سایت اصلی فقط انگلیسی؛ پوشش از طریق سایت‌های کشوری مستقل با عمق ناهمگون (Verified برای ساختار، Inferred برای عمق) | گزارش Annual/Impact، آمار جهانی (۷۰ کشور، ۱۵۵ هزار کارمند) (Verified) | وضوح برندها و تفکیک بازارها؛ اعتماد نهادی قوی | عمق فنی کم در سطح وب؛ تجربه چندزبانه پراکنده؛ مسیر تماس نامشخص برای خریدار عمده | Verified |
| ۳ | ofi.com (+ خواهر شرکت olamagri.com) | Ingredients غذایی (کاکائو/قهوه/لبنیات/آجیل/ادویه)؛ غلات و نهاده دامی در Olam Agri | منوی Ingredient-led: Food & Beverage Solutions / Ingredients / Sustainability / Private Label (Verified) | در ofi: صفحات Ingredient با محور نوآوری؛ در Olam Agri: ۹ Tile محصول شامل Grains & Oilseeds و Animal Feed & Protein (Verified) | تماس منطقه‌ای (Contact us)؛ در Olam Agri فقط «Talk to Us» عمومی؛ بدون RFQ (Verified) | ofi با ۱۷ locale و hreflang کامل (شامل tr-tr، zh-cn، hi-in) (Verified)؛ Olam Agri: انتخابگر زبان مشاهده نشد (Unknown) | AtSource، ردیابی زنجیره تأمین، شراکت‌های پایداری با Nestlé (Verified) | معماری Ingredient-first با hreflang ۱۷ زبانه — الگوی برتر دوزبانگی | برای دامنه ما (نهاده فله) ofi.com مرتبط نیست؛ کاتالوگ فنی فله ندارد؛ رفتار URL ناهمگون (products.html به صفحه زیربرند Märschimport هدایت شد) | Verified |
| ۴ | bunge.com | پردازش‌کننده/تاجر دانه‌های روغنی و غلات | منوی شرکتی: We Are Bunge / Agriculture / Food & Ingredients / Markets We Serve / Sustainability / Innovation + انتخابگر ~۲۰ کشور (Verified) | کاتالوگ عمومی وجود ندارد؛ Key Commodities به‌صورت نثر (سویا، کلزا، آفتابگردان، گندم، ذرت) توصیف شده؛ بدون Spec Sheet (Verified) | فقط صفحه Contact عمومی؛ بدون RFQ (Verified) | EN جهانی + سایت‌های کشوری (Argentina، Brazil، Türkiye و…)؛ عمق ناهمگون (Verified ساختار، Inferred عمق) | آمار عملیاتی (۵۰۰+ تأسیسات، ۵۰+ کشور)، گزارش‌های پایداری (Verified) | ساختار Markets We Serve (شامل Animal Feed & Pet Food) به‌عنوان دسته‌بندی کاربرد-محور | بدون کاتالوگ عمومی و بدون مسیر استعلام؛ عمق فنی تقریباً صفر در سطح وب عمومی | Verified |
| ۵ | kemin.com | افزودنی‌ها و راهکارهای تخصصی صنعت دام/غذا (۷ سگمنت بازار) | منوی Products (۷ سگمنت + Featured Products) / Services / About / Product Catalog / Contact + انتخابگر ۱۰ منطقه (Verified) | صفحات کاتالوگ عمیق در این بررسی باز نشد (حدس URL → 404)؛ فقط Featured Products مشاهده شد (Partial) | Contact Us + فرم‌های Typeform و چت HubSpot (زیرساخت فرم Verified از Cookie Declaration)؛ بدون RFQ باز | انتخابگر منطقه‌ای (۱۰ منطقه) با اعلان زبان هنگام جابجایی (Verified)؛ عمق هر منطقه Unknown | آمار (۱۵+ کارخانه، ۹۰+ کشور، ۵۰۰+ Ingredient) (Verified) | تفکیک سگمنتی بازار (Animal Nutrition & Health جدا از Pet Food و…) | Stack بسیار سنگین ردیابی/مارکتینگ (HubSpot، Yandex، Typeform، Adobe، Coveo)؛ ساختار URL ناپایدار برای حدس بیرونی | Partially Verified |
| ۶ | ingredientsonline.com | مارکت‌پلیس B2B عمده‌فروشی Ingredients (تمرکز Nutraceutical/خوراکی؛ الگوی کاتالوگ فنی) | Taxonomy سلسله‌مراتبی ۴ سطحی (Catalog → Dietary Supplements → Amino Acids → Non-Essential Amino Acids) (Verified) | **قوی‌ترین کاتالوگ فنی بین نمونه‌ها:** SKU، CAS، فرمول مولکولی، Shelf life، Seller ID و بسته ۱۰ سند (Spec Sheet، SDS، Stability Report، Allergen Statement، Factory Certifications و…) (Verified) | جریان «Start Sourcing / Get Quote» مبتنی بر سبد و ورود؛ دکمه Quote در خروجی رندر نشد → Inferred | فقط انگلیسی (Verified) | اسناد انطباق هر محصول، شناسه فروشنده، FDA Disclaimer، Factory Certifications (Verified) | الگوی «صفحه محصول با بسته اسناد» و Taxonomy عمیق — دقیقاً مرجع کاتالوگ فنی ما | محتوای صفحات کلاینت‌رندر است (برای سئو ریسک)؛ حوزه آن مکمل غذایی است نه نهاده دامی؛ دوزبانگی ندارد | Verified |
| ۷ | kimiyazar.com (فارسی) | تجارت عمده نهاده‌های دامی و غلات در ایران + خدمات واردات | منوی فارسی: محصولات (غلات، نهاده دام/طیور/آبزیان)، خدمات (واردات/صادرات/ترخیص)، فرایند سفارش، اخبار، تماس (Verified) | قیمت‌گذاری عمده به‌ازای هر کالا با تاریخ به‌روزرسانی (ذرت برزیل بندر امام، کنجاله سویا آرژانتین/روسیه، جو استونی، لیزین و…)؛ بدون جدول مشخصات فنی (Verified) | سبد خرید + ثبت‌نام/ورود + صفحه «فرایند سفارش» + استعلام قیمت پیامکی + تلفن و پیام‌رسان‌های ایرانی (Verified) | فقط فارسی (Verified برای این مطالعه؛ نسخه EN مشاهده نشد) | نشان اعتماد Enamad، اطلاعات تماس چندکاناله، بلاگ تحلیل بازار (Verified) | نزدیک‌ترین الگو به «انتظارات خریدار ایرانی»: قیمت شفاف، تاریخ به‌روزرسانی، پیام‌رسان محلی، اپ اندروید/PWA | عمق فنی (Spec/COA) ندارد؛ مبنای قیمت‌ها و اصالت داده قابل راستی‌آزمایی از سایت نیست (نیاز به برچسب) | Verified |
| ۸ | iranslal.com (فارسی — شرکت پشتیبانی امور دام کشور) | نهاد نیمه‌دولتی مدیریت بازار نهاده‌های دامی | منوی: درباره شرکت، اخبار (مرکزی/استانی)، استان‌ها (۳۱ دفتر)، اطلاعیه‌ها و مناقصه/مزایده، دستورالعمل‌ها (Verified) | کاتالوگ ندارد؛ «دستورالعمل‌های نهاده» و اطلاعیه مناقصه جایگزین کاتالوگ است (Verified) | بدون RFQ آنلاین؛ انتشار مناقصه/مزایده و سامانه شکایات قدیمی (Verified) | فقط فارسی RTL (Verified) | اعتبار نهادی، انتشار مناقصه‌ها و دستورالعمل‌ها، فهرست ۳۱ دفتر استانی (Verified) | ویجت دسترس‌پذیری (اندازه فونت، فاصله، کنتراست بالا)؛ الگوی انتشار اسناد رسمی | سایت اطلاع‌رسانی است نه تجاری؛ تجربه تعاملی و سئو ضعیف؛ محتوای خبری سنگین | Verified |
| ۹ | escodam.ir (فارسی) | شرکت پشتیبانی امور دام (دامنه مرتبط) | — | — | — | — | — | — | اتصال از ابزار ما Timeout شد | Unknown |

**یادداشت مربوط به ofi.com:** دامنه اصلی ofi.com پوشش‌دهنده غلات/نهاده دامی نیست؛ این حوزه در گروه Olam در `olamagri.com` است (Grains & Oilseeds، Animal Feed & Protein). صفحه olamagri.com فقط یک‌بار (صفحه اصلی) و با WebFetch بررسی شد؛ robots.txt آن خوانده نشد (شواهد محدودتر از بقیه — در Scorecard با برچسب مشخص آمده است).

---

## ۲. Scorecard — امتیاز ۱ تا ۵ در ۹ بعد (بخش ۴.۵)

> هر امتیاز با یک جمله دلیل و برچسب `Verified`/`Inferred`/`Unknown` همراه است. امتیازها برداشت تحلیلی‌اند، نه اندازه‌گیری ابزاری.

### ۲.۱ dsm-firmenich.com (بخش Animal Nutrition & Health)

| بعد | امتیاز | برچسب | دلیل (یک جمله) |
|---|---|---|---|
| وضوح ارزش پیشنهادی | ۴ | Verified | صفحه ANH صراحتاً می‌گوید «global leaders in animal nutrition…» و پنج خط کسب‌وکار را نام می‌برد، هرچند صفحه اصلی شرکتی روی «nutrition, health, beauty» کلی‌تر است. |
| معماری اطلاعات | ۵ | Verified | منوی ANH سه محور گونه (Species) / چالش (Challenges) / محصول‌وخدمت (Products & Services) دارد که کشف محتوا را برای کاربر فنی آسان می‌کند. |
| عمق محتوای فنی | ۴ | Verified (ساختار) | خانواده‌های محصول، خدمات آنالیز SciTell و ابزارهای فنی (Mycotoxin Contamination، Vitamin Academy، YolkFan) مشاهده شد؛ جزئیات Spec هر محصول مستقیم باز نشد (Inferred برای عمق تک‌محصول). |
| مسیر تبدیل | ۳ | Verified | مسیر تبدیل به «Contact a specialist» و پرتال مشتری ختم می‌شود؛ فرم Marketo و بدون RFQ باز یا قیمت. |
| اعتمادسازی | ۵ | Verified | EPDها، شش چالش پایداری، ۱۵۰ سال میراث و آمار مالی رسمی در همان صفحات عمومی مستند شده‌اند. |
| تجربه موبایل | ۳ | Inferred | فقط viewport با `maximum-scale=5.0` و قالب ریسپانسیو AEM مشاهده شد؛ تست دستگاهی انجام نشد. |
| دسترس‌پذیری | ۳ | Verified/Inferred | لینک «Skip to main content» در خروجی HTML دیده شد (Verified)؛ بقیه معیارها آزموده نشد (Inferred). |
| عملکرد | ۳ | Inferred | حضور Boomerang/mpulse و پیکسل‌های ردیابی متعدد (Twitter/Bing) نشانه سنگینی متوسط است؛ اندازه‌گیری نشد. |
| دوزبانگی | ۵ | Verified | ۸ sitemap زبانی در robots.txt + hreflang ۸ زبانه و canonical صحیح در متادیتا؛ هر نسخه زبانی sitemap مستقل دارد. |

### ۲.۲ cargill.com (Animal Nutrition)

| بعد | امتیاز | برچسب | دلیل (یک جمله) |
|---|---|---|---|
| وضوح ارزش پیشنهادی | ۴ | Verified | تگ‌لاین «better nutrition for better lives» و هدف تغذیه جمعیت ۲۰۵۰ در همان لندینگ AN واضح است. |
| معماری اطلاعات | ۳ | Verified | ناوبری بر پایه Divisions صنعتی است و بخش AN بر گونه + برند سازمان یافته؛ اما از «برند» به «محصول» مسیر مشخصی در سطح وب نیست. |
| عمق محتوای فنی | ۲ | Verified | صفحات مشاهده‌شده فقط معرفی برند/سرویس‌اند؛ هیچ Spec Sheet یا جدول فنی دیده نشد. |
| مسیر تبدیل | ۳ | Verified | تماس از طریق صفحه Contact عمومی و سایت‌های کشوری است؛ فرم استعلام تخصصی دیده نشد (URL حدسی /contact → 404). |
| اعتمادسازی | ۴ | Verified | Annual Report ۲۰۲۶ و Impact Report ۲۰۲۵ در صفحه اصلی و آمار ۱۵۵ هزار کارمند/۷۰ کشور مستند است. |
| تجربه موبایل | ۳ | Inferred | فقط `viewport width=device-width` و CSS ریسپانسیو؛ تست دستگاهی انجام نشد. |
| دسترس‌پذیری | ۳ | Verified/Inferred | لینک «skip to main content» در صفحه ۴۰۴ دیده شد (Verified)؛ کنتراست/کیبورد آزموده نشد. |
| عملکرد | ۳ | Inferred | فونت از fonts.net و Stack قدیمی CSS با چند override؛ بار صفحه سنگین به نظر می‌رسد اما اندازه‌گیری نشد. |
| دوزبانگی | ۲ | Verified | سایت اصلی فقط انگلیسی است و پوشش زبان‌ها به سایت‌های کشوری مستقل واگذار شده (Worldwide list در منو). |

### ۲.۳ ofi.com (+ olamagri.com)

| بعد | امتیاز | برچسب | دلیل (یک جمله) |
|---|---|---|---|
| وضوح ارزش پیشنهادی | ۴ | Verified | تگ‌لاین «naturally good food & beverage ingredients» و پنج دسته Ingredient بلافاصله روشن است؛ برای نهاده دامی نیست (این محدودیت صریح است). |
| معماری اطلاعات | ۴ | Verified | Mega menu با محور Ingredient و Solution و زیرشاخه‌های Innovation برای هر Ingredient ساختار منسجمی دارد؛ رفتار هدایت products.html به زیربرند Märschimport ناهمگونی جزئی است (Verified). |
| عمق محتوای فنی | ۳ | Inferred | صفحات Ingredient محور نوآوری و مرکز نوآوری (۱۹ مرکز) دارند اما در صفحات مشاهده‌شده Spec فنی فله دیده نشد. |
| مسیر تبدیل | ۳ | Verified | تماس منطقه‌ای Contact us و در Olam Agri فقط «Talk to Us» عمومی؛ بدون RFQ (Verified). |
| اعتمادسازی | ۴ | Verified | شراکت Nestlé، ابزار ردیابی درآمد کشاورز (TRACT)، AtSource و آمار تسهیات مستند است. |
| تجربه موبایل | ۳ | Inferred | فقط viewport و قالب Next.js ریسپانسیو؛ تست دستگاهی نشد. |
| دسترس‌پذیری | ۳ | Inferred | no strong signal در محتوای رندرشده؛ Cookiebot رعایت رضایت — سایر معیارها نامشخص. |
| عملکرد | ۳ | Inferred | میزبانی Vercel/Next.js با preload فونت Gilroy؛ اسکریپت‌های GTM و Cookiebot — بدون اندازه‌گیری. |
| دوزبانگی | ۵ | Verified | hreflang با ۱۷ locale (از tr-tr و zh-cn تا hi-in و nl-nl) در متادیتا با canonical صحیح — کامل‌ترین پیاده‌سازی چندزبانه بین نمونه‌ها. |

برای olamagri.com جداگانه: ارزش ۴ (Tiles شامل Animal Feed & Protein — Verified)، IA ۳ (Verified)، عمق فنی ۲ (Verified)، تبدیل ۲ (فقط Contact عمومی — Verified)، اعتماد ۴ (آمار ۷۰ کارخانه/۳۰+ کشور — Verified)، موبایل/دسترس‌پذیری/عملکرد ۳ (Inferred)، دوزبانگی Unknown (انتخابگر زبان مشاهده نشد).

### ۲.۴ bunge.com

| بعد | امتیاز | برچسب | دلیل (یک جمله) |
|---|---|---|---|
| وضوح ارزش پیشنهادی | ۳ | Verified | تگ‌لاین «connecting farmers to consumers… food, feed and fuel» واضح اما برند-محور است نه محصول‌محور. |
| معماری اطلاعات | ۳ | Verified | منوی پنج‌بخشی با Markets We Serve خوب است اما Key Commodities فقط نثر است و مسیر به کاتالوگ وجود ندارد. |
| عمق محتوای فنی | ۲ | Verified | در صفحه Agriculture هیچ Spec، Table یا سند فنی نیست؛ فقط توصیف زنجیره و درصد ظرفیت منطقه‌ای. |
| مسیر تبدیل | ۲ | Verified | تنها مسیر Contact عمومی است؛ هیچ فرم استعلام تجاری عمومی مشاهده نشد. |
| اعتمادسازی | ۴ | Verified | آمار (۳۴ هزار کارمند، ۵۰۰+ تأسیسات)، گزارش پایداری ۲۰۲۶ و رویدادهای بورس مستندند. |
| تجربه موبایل | ۳ | Inferred | قالب Sitecore با viewport مناسب؛ منوی موبایل و حالت‌های Back دیده شد (Verified ساختاری) اما تست واقعی نشد. |
| دسترس‌پذیری | ۳ | Verified/Inferred | دکمه‌های اسلایدر با aria-label («Go to slide 1») و Pause/Play مشخص‌اند (Verified)؛ بقیه Unknown. |
| عملکرد | ۳ | Inferred | Drupal با Crawl-delay 10 و تحویل تصاویر .ashx؛ اندازه‌گیری نشد. |
| دوزبانگی | ۳ | Verified/Inferred | انتخابگر EN + فهرست ~۲۰ کشور در همان منو Verified است؛ عمق محتوای هر کشور نامشخص (Inferred). |

### ۲.۵ kemin.com

| بعد | امتیاز | برچسب | دلیل (یک جمله) |
|---|---|---|---|
| وضوح ارزش پیشنهادی | ۳ | Verified | Hero با «Explore Ingredient Solutions» و ۷ کارت سگمنت واضح است؛ تگ‌لاین Ingredient-محور. |
| معماری اطلاعات | ۳ | Verified/Inferred | تفکیک سگمنت + Product Catalog + Services Verified است؛ اما عمق صفحات داخلی در این بررسی باز نشد (URL حدسی → 404). |
| عمق محتوای فنی | ۲ | Inferred | فقط Featured Products (FloraGLO، KemTRACE، KEMZYME و…) مشاهده شد؛ Spec واقعی دیده نشد → Unknown برای صفحات محصول. |
| مسیر تبدیل | ۳ | Verified/Inferred | Contact Us در هدر/بدنه/فوتر + زیرساخت فرم Typeform و چت HubSpot از Cookie Declaration Verified؛ کیفیت فرم نامشخص. |
| اعتمادسازی | ۳ | Verified | آمار «۱۵+ کارخانه، ۹۰+ کشور، ۵۰۰+ Ingredient» و Animal Welfare Statement در فوتر دیده شد. |
| تجربه موبایل | ۳ | Inferred | Bootstrap-core در CSS مشخص است؛ تست دستگاهی نشد. |
| دسترس‌پذیری | ۲ | Inferred | هیچ سیگنال a11y روشنی در محتوای رندرشده نبود و غلبه Modalهای کوکی/منطقه مسیر کاربر را سنگین می‌کند. |
| عملکرد | ۲ | Inferred | Stack شخص ثالث بسیار سنگین (HubSpot، Yandex Metrika، Typeform، Coveo، Adobe، YouTube، RudderStack) از Cookie Declaration — ریسک بار بالا، بدون اندازه‌گیری. |
| دوزبانگی | ۴ | Verified/Inferred | مودال منطقه‌ای با ۱۰ منطقه و اعلان زبان Verified؛ کیفیت نسخه‌های زبانی Unknown. |

### ۲.۶ ingredientsonline.com

| بعد | امتیاز | برچسب | دلیل (یک جمله) |
|---|---|---|---|
| وضوح ارزش پیشنهادی | ۵ | Verified | تگ‌لاین «B2B marketplace… bulk wholesale ingredients… factory direct» با بخش By the Numbers در همان صفحه اصلی. |
| معماری اطلاعات | ۴ | Verified | Taxonomy ۴ سطحی با Breadcrumb (Catalog → Dietary Supplements → Amino Acids → Non-Essential) و لینک Browse Catalog در صفحه محصول. |
| عمق محتوای فنی | ۵ | Verified | صفحه محصول شامل SKU، CAS، فرمول مولکولی، Shelf life و ۱۰ سند (Spec Sheet، SDS، Stability Report، Allergen، Factory Certifications و…) — دقیقاً الگوی مورد نیاز کاتالوگ فنی ما. |
| مسیر تبدیل | ۳ | Inferred | Home با «Start Sourcing Today» و سبد/ورود، اما دکمه Quote در خروجی رندر صفحه محصول دیده نشد (JS-render) — جریان استعلام احتمالاً پشت ورود است. |
| اعتمادسازی | ۴ | Verified | بسته اسناد انطباق برای هر محصول، شناسه Seller، Factory Certifications و FDA Disclaimer. |
| تجربه موبایل | ۳ | Inferred | PWA manifest و splash screens متعدد موبایل + viewport — سیگنال موبایل‌محوری، بدون تست. |
| دسترس‌پذیری | ۲ | Inferred | هیچ سیگنال a11y مشخصی در محتوای قابل استخراج نبود. |
| عملکرد | ۳ | Inferred | Next.js با preload chunks و فونت Lato محلی؛ اما صفحات اصلی JS-render هستند. |
| دوزبانگی | ۱ | Verified | سایت تک‌زبانه انگلیسی است. |

### ۲.۷ kimiyazar.com (فارسی)

| بعد | امتیاز | برچسب | دلیل (یک جمله) |
|---|---|---|---|
| وضوح ارزش پیشنهادی | ۴ | Verified | صفحه اصلی مستقیماً «خرید و فروش عمده ذرت، جو، سویا و نهاده‌های دامی با قیمت روز» را نشان می‌دهد. |
| معماری اطلاعات | ۴ | Verified | دسته‌بندی کاربردی (نهاده دام/طیور/آبزیان: کنجاله، سبوس، علوفه، روغن، مکمل، چربی دامی) + فرایند سفارش مستقل. |
| عمق محتوای فنی | ۲ | Verified | فقط قیمت و توصیف کالا؛ جدول مشخصات، COA یا روش آزمون دیده نشد. |
| مسیر تبدیل | ۴ | Verified | سبد خرید + ثبت‌نام + فرایند سفارش + استعلام پیامکی + تلفن + پیام‌رسان‌های ایرانی (Telegram/Bale/Rubika) — کوتاه‌ترین مسیر تماس بین همه نمونه‌ها. |
| اعتمادسازی | ۳ | Verified | نشان Enamad و اطلاعات تماس و بلاگ بازار؛ اما مبنای قیمت‌ها مستند نیست (نقطه ضعف مشترک بازار). |
| تجربه موبایل | ۴ | Inferred | اپ اندروید در Cafe Bazaar/Myket/Sibche + PWA — سیگنال قوی موبایل‌محوری بازار ایران، بدون تست مستقیم. |
| دسترس‌پذیری | ۲ | Inferred | هیچ سیگنال a11y در خلاصه ساختاری دیده نشد. |
| عملکرد | ۳ | Inferred | بدون اندازه‌گیری؛ Stack ناشناخته. |
| دوزبانگی | ۱ | Verified | در بررسی فعلی فقط فارسی مشاهده شد. |

### ۲.۸ iranslal.com (فارسی — نهاد نیمه‌دولتی)

| بعد | امتیاز | برچسب | دلیل (یک جمله) |
|---|---|---|---|
| وضوح ارزش پیشنهادی | ۳ | Verified | نقش نهاد (مدیریت بازار نهاده دامی و ذخایر راهبردی) از همان صفحه اصلی روشن است اما «ارزش برای خریدار» ندارد. |
| معماری اطلاعات | ۳ | Verified | ساختار سازمانی (اخبار/استان‌ها/اطلاعیه/دستورالعمل) منسجم ولی خبر-محور است نه محصول-محور. |
| عمق محتوای فنی | ۲ | Verified | دستورالعمل‌های نهاده و محصولات پروتئینی موجودند اما کاتالوگ فنی/Spec نیست. |
| مسیر تبدیل | ۲ | Verified | هیچ RFQ آنلاین نیست؛ تعامل از طریق مناقصه/مزایده و سامانه شکایات قدیمی. |
| اعتمادسازی | ۴ | Verified | اعتبار نهادی، انتشار مناقصه‌ها، فهرست ۳۱ دفتر استانی و پیوندهای رسمی. |
| تجربه موبایل | ۳ | Inferred | بدون تست؛ ساختار خبری معمول. |
| دسترس‌پذیری | ۴ | Verified | ویجت دسترس‌پذیری (اندازه فونت، فاصله خط/کلمه، کنتراست بالا) روی سایت فعال است. |
| عملکرد | ۳ | Inferred | بدون اندازه‌گیری. |
| دوزبانگی | ۱ | Verified | فقط فارسی RTL. |

### ۲.۹ escodam.ir

| بعد | امتیاز | برچسب | دلیل |
|---|---|---|---|
| همه ابعاد | — | Unknown | اتصال از ابزار ما با Timeout (۴۴۳) ناموفق بود؛ هیچ مشاهده‌ای ثبت نشد. |

---

## ۳. الگوهای قابل تعمیم و ممنوعات

### ۳.۱ الگوهای قابل تعمیم (فقط مفهومی — نه کپی دارایی/متن)

| شناسه | الگو | منبع مشاهده | نحوه تعمیم برای agrifeed | برچسب |
|---|---|---|---|---|
| P-01 | Taxonomy سه‌گانه «گونه دامی / چالش / خانواده محصول» در کنار هم | dsm-firmenich ANH | دسته‌بندی کاتالوگ ما (بخش ۸.۳) را با یک محور «کاربرد» (دام، طیور، آبزیان) و محور «چالش» (مایکوتوکسین، انرژی جیره) هم‌عرض کنیم | Verified |
| P-02 | «بسته اسناد فنی» برای هر محصول: Spec Sheet، SDS، COA/Analysis، Allergen، Factory Certifications با نام فایل شفاف | ingredientsonline.com | در صفحه محصول ما، بخش «اسناد فنی» با وضعیت تأیید و تاریخ بازبینی هر سند (مطابق بخش ۹ سند مأموریت) | Verified |
| P-03 | نمایش شناسه‌های فنی در صفحه محصول: SKU، CAS، Shelf life، بسته‌بندی | ingredientsonline.com | فیلدهای پایه بخش ۹.۱ ما؛ برای کالای فله: گرید، مبدأ (با مدرک)، بسته‌بندی، MOQ | Verified |
| P-04 | hreflang و canonical درست + sitemap مستقل هر زبان | dsm-firmenich (۸ زبان)، ofi (۱۷ locale) | پیاده‌سازی دقیقاً طبق بخش ۱۲ سند مأموریت (/fa/ و /en/) | Verified |
| P-05 | ابزار تعاملی به‌عنوان Lead Magnet (مثل محاسبه‌گر وییتامین، ردیاب مایکوتوکسین) | dsm-firmenich ANH Tools | ایده راهنمای انتخاب محصول/مقایسه‌گر سه‌محصولی ما؛ فاز بعد MVP | Verified (مفهوم) |
| P-06 | CTA ثابت «تماس با کارشناس» + پرتال مشتری جدا از سایت عمومی | dsm-firmenich | دکمه ثابت «درخواست استعلام» در هدر (بخش ۸.۷) + پنل RFQ | Verified |
| P-07 | چندکاناله بودن تماس با کانال‌های واقعی بازار: تلفن، پیام‌رسان محلی، استعلام پیامکی، اپ/PWA | kimiyazar.com | در نسخه فارسی، علاوه بر فرم RFQ، کانال‌های مرسوم ایران (با تأیید مالک) ارائه شود | Verified |
| P-08 | نمایش «تاریخ آخرین به‌روزرسانی» روی داده‌های متغیر (قیمت/وضعیت) | kimiyazar.com (تاریخ روی قیمت‌ها) | روی صفحات کالا و تحلیل بازار تاریخ به‌روزرسانی شمسی/میلادی نمایش داده شود | Verified |
| P-09 | ویجت دسترس‌پذیری (فونت/کنتراست) | iranslal.com | گزینه «دسترس‌پذیری» در نسخه فارسی به‌عنوان تمایز مثبت | Verified |
| P-10 | انتخابگر منطقه/زبان بدون اجبار IP | kemin (مودال منطقه)، ofi | تغییر زبان به صفحه معادل با انتخاب دستی (مطابق ۱۲.۲-۱۴ سند) | Verified |
| P-11 | رعایت شفافیت حقوقی: FDA Disclaimer / ملاحظات منطقه‌ای در کاتالوگ | ingredientsonline، kemin (Copyright trademark note) | در صفحات ما هشدار «مرجع نهایی، سند هر محموله است» (بخش ۹.۳) | Verified |
| P-12 | انتشار اسناد رسمی و اطلاعیه‌ها به‌عنوان سیگنال اعتماد نهادی | iranslal.com | صفحه «اسناد و مدارک» و «پرسش‌های متداول تجاری» ما با سند واقعی | Verified |

### ۳.۲ ممنوعات (چه چیزی نباید تقلید/کپی شود)

| شناسه | ممنوعه | مبنا |
|---|---|---|
| X-01 | کپی لوگو، تصاویر، رنگ‌بندی دقیق، تایپوگرافی یا هویت بصری هر یک از سایت‌های بررسی‌شده | مالکیت فکری؛ بخش ۱.۴ سند مأموریت |
| X-02 | بازتولید متن‌ها (تگ‌لاین‌ها، توصیف محصولات، مطالب بلاگ) حتی با تغییر جزئی | بخش ۱.۴ و RK-07 |
| X-03 | الگوی «برند-محور بدون کاتالوگ» Cargill/Bunge: معرفی برند به‌جای داده فنی | نیاز خریدار عمده ایرانی: جدول مشخصات، MOQ، شرایط تحویل |
| X-04 | Stack ردیابی سنگین شخص ثالث (HubSpot/Yandex/Typeform/Adobe و…) | RK-05 (دسترس‌پذیری از شبکه ایران) و بخش ۱۳.۲: وابستگی بیرونی حداقل شود |
| X-05 | فرم‌هایی که به سرویس‌های غیرقابل‌دسترس در ایران وابسته‌اند (reCAPTCHA، Marketo CDN، Typeform) | بخش ۱۱.۳ سند مأموریت (ضداسپم خودمیزبان) |
| X-06 | قیمت‌گذاری بدون مبنای منتشرشده یا «قیمت روز» بدون تاریخ/منبع | بخش ۱.۴-۳ (ادعای بی‌مدرک ممنوع) |
| X-07 | Rendر کامل سمت کلاینت برای صفحات کاتالوگ (الگوی JS-only ingredientsonline) | ریسک سئو؛ SSR طبق بخش ۱۳ |
| X-08 | ساختار URL ناپایدار/حدس‌ناپذیر (تجربه ۴۰۴ مکرر در kemin و bunge) | بخش ۱۲.۲-۲ (URL پایدار و قابل خزش) |
| X-09 | پرتال مشتری بدون تفکیک شفاف از سایت عمومی (dsm) — نیازی فعلی ما نیست | Scope بخش ۲.۶؛ پرتال خارج از محدوده فعلی |

---

## ۴. جمع‌بندی راهبردی (پاسخ به پرسش‌های بخش ۴.۶ برای حوزه بنچمارک)

### ۴.۱ چه الگوهایی برای خریدار عمده ایرانی مفید است؟ `Recommendation`

1. **قیمت/شرایط با تاریخ به‌روزرسانی و مسیر تماس کوتاه** — الگوی kimiyazar.com نشان می‌دهد خریدار ایرانی انتظار «قیمت روز + استعلام سریع (تلفن/پیام‌رسان/فرم کوتاه)» دارد. برای ما: فرم RFQ مبتنی بر محصول با فیلدهای مقدار/واحد/بندر (بخش ۱۱.۲) به‌عنوان مسیر اصلی، و کانال‌های تماس مرسوم به‌عنوان مسیر مکمل.
2. **بسته اسناد فنی هر کالا** — الگوی ingredientsonline.com (Spec Sheet/SDS/گواهی‌ها) مستقیماً به دغدغه «کارشناس تغذیه» و «مدیر خرید» پرسونای ما پاسخ می‌دهد؛ این بزرگ‌ترین شکاف سایت‌های تجاری جهانی (Cargill/Bunge که کاتالوگ فنی ندارند) است و فرصت تمایز ماست.
3. **سه محور کشف کالا (گونه/چالش/خانواده محصول)** — الگوی dsm-firmenich؛ برای خریداری که با «مایکوتوکسین گندم» یا «کنجاله گرم‌سیری» جست‌وجو می‌کند، محور «چالش» مسیر رسیدن به RFQ را کوتاه می‌کند.
4. **دوزبانگی واقعی با hreflang/canonical درست** — الگوی ofi/dsm؛ نسخه فارسی مستقل (نه ترجمه ماشینی) و نسخه انگلیسی تجاری برای خریدار بین‌المللی.
5. **اعتماد نهادی با سند، نه شعار** — انتشار دستورالعمل/گواهی/فرایند (الگوی iranslal در انتشار اسناد رسمی) و آمار عملیاتی مستند (الگوی Bunge/Cargill) با اتصال هر ادعا به مدرک.

### ۴.۲ کدام الگوها مخصوص شرکت‌های تحقیق‌محور بزرگ است و قابل تقلید نیست؟ `Recommendation`

1. **خدمات پژوهشی/تحلیلی حرفه‌ای** (SciTell آنالیز مایکوتوکسین و میکروبیوم dsm؛ Customer Laboratory Services kemin) — نیاز به زیرساخت آزمایشگاهی دارد؛ ما فقط می‌توانیم «روش آزمون» را در Spec مستند کنیم.
2. **ابزارهای داده/پایداری سازمانی** (Sustell/Verax dsm، AtSource ofi، گزارش‌های EPD) — برای تأمین‌کننده فله ایرانی بی‌ربط و هزینه‌بر است.
3. **معماری چندبرندی** (Purina/Provimi/Nutrena در Cargill) — مالکیت برند متفاوت ماست؛ الگوی «معرفی برند به‌جای کاتالوگ» اصلاً نباید تقلید شود (X-03).
4. **پرتال مشتری و Zoneهای منطقه‌ای متعدد** — خارج از Scope فعلی (بخش ۲.۶) و نگهداری آن سنگین است.
5. **روایت‌سازی کلان** («feeding the planet»، آمار بورسی، Annual Report) — اعتبار این ادعاها به مقیاس واقعی شرکت گره خورده؛ برای ما معادل کوچک و صادقش «شفافیت فرایند تأمین و کنترل کیفیت با سند» است.

### ۴.۳ شکاف‌های قابل بهره‌برداری در بنچمارک‌ها

- هیچ‌یک از شرکت‌های بزرگ جهانی بررسی‌شده (Cargill، Bunge، Olam Agri، Kemin) **RFQ باز یا کاتالوگ فنی فله** در وب عمومی ندارند؛ دسم‌فیرمنیش هم فقط فرم تماس دارد → فرصت تمایز اصلی ما: «کاتالوگ فنی قابل استناد + RFQ ساختاریافته».
- کاتالوگ خوب بررسی‌شده (ingredientsonline) حوزه‌اش مکمل غذایی است و دوزبانگی ندارد → الگویش را می‌توان با دامنه نهاده دامی و دوزبانگی fa/en ترکیب کرد.

### ۴.۴ الزامات سازگاری با بازار ایران (برداشت از سایت‌های فارسی) `Inferred` (مبنا: مشاهده kimiyazar و iranslal)

- تاریخ شمسی روی داده‌های متغیر؛ اعداد و واحدهای رایج بازار (تن/کیلو)؛ RTL کامل.
- کانال‌های تماس محلی (پیام‌رسان‌های داخلی در صورت تأیید مالک؛ استعلام پیامکی به‌عنوان کانال کم‌اصطکاک).
- نشان‌های اعتماد محلی (Enamad فقط در صورت فعالیت فروش آنلاین واقعی؛ تصمیم با مالک) و فونت فارسی میزبانی محلی (بخش ۶.۱ سند).
- پرهیز از وابستگی به CDN/CAPTCHAهایی که از شبکه ایران نامطمئن‌اند (X-05).

### ۴.۵ چه چیزی نباید دقیقاً تقلید شود؟

مطابق جدول ممنوعات ۳.۲: دارایی‌های برند و بصری، متن‌ها، الگوی برند-محور بدون داده فنی، Stack ردیابی سنگین، قیمت بدون مبنای منتشرشده، و رندر کلاینت‌-محور برای کاتالوگ.

---

## ۵. شواهد (Evidence) — همه با URL + تاریخ + ابزار + برچسب

| شناسه | تاریخ | URL | یافته | برچسب | ابزار | یادداشت |
|---|---|---|---|---|---|---|
| BM-EV-01 | ۲۰۲۶-۱۱-۲۱ | https://www.dsm-firmenich.com/robots.txt | مجوز خزش عمومی با چند Disallow جزئی + ۱۲ sitemap زبانی (۸ شرکتی + ۴ ANH) | Verified | webReader | — |
| BM-EV-02 | ۲۰۲۶-۱۱-۲۱ | https://www.dsm-firmenich.com/en/home.html | منوی شرکتی ۴ واحد کسب‌وکار + انتخابگر ۸ زبان + hreflang/canonical در متادیتا + پرتال مشتری | Verified | webReader | — |
| BM-EV-03 | ۲۰۲۶-۱۱-۲۱ | https://www.dsm-firmenich.com/anh/en_US/home.html | منوی Species/Challenges/Products & Services/Sustainability/News؛ خطوط محصول؛ ابزارها؛ Contact a specialist | Verified | webReader | — |
| BM-EV-04 | ۲۰۲۶-۱۱-۲۱ | https://www.dsm-firmenich.com/anh/en_US/contact-us.html | ۴۰۴ با صفحه پشتیبان طراحی‌شده (جست‌وجو + مقالات + CTA) | Verified | webReader | حالت لبه |
| BM-EV-05 | ۲۰۲۶-۱۱-۲۱ | https://www.cargill.com/robots.txt | Disallow حداقلی + sitemap_index | Verified | webReader | — |
| BM-EV-06 | ۲۰۲۶-۱۱-۲۱ | https://www.cargill.com/animal-nutrition | لندینگ AN با برندها (Cargill/Delacon/Diamond V/EWOS/Nutrena/Provimi/Purina) و ساختار گونه‌ها | Verified | webReader | — |
| BM-EV-07 | ۲۰۲۶-۱۱-۲۱ | https://www.cargill.com/home و https://www.cargill.com/products | صفحه اصلی شرکتی + صفحه Divisions (۱۳ صنعت شامل Animal Nutrition) | Verified | webReader | — |
| BM-EV-08 | ۲۰۲۶-۱۱-۲۱ | https://www.cargill.com/contact | ۴۰۴ که ساختار کامل منو + Worldwide + skip link را نشان داد | Verified | webReader | حالت لبه |
| BM-EV-09 | ۲۰۲۶-۱۱-۲۱ | https://www.ofi.com/robots.txt | Allow: / کامل + sitemap | Verified | webReader | — |
| BM-EV-10 | ۲۰۲۶-۱۱-۲۱ | https://www.ofi.com/ و https://www.ofi.com/products.html | صفحه اصلی Ingredient-led؛ products.html به صفحه زیربرند Märschimport (canonical en-us) هدایت شد؛ hreflang با ۱۷ locale | Verified | webReader | رفتار URL ناهمگون ثبت شد |
| BM-EV-11 | ۲۰۲۶-۱۱-۲۱ | https://www.olamagri.com/ | ۹ Tile شامل Grains & Oilseeds و Animal Feed & Protein؛ Talk to Us عمومی؛ انتخابگر زبان دیده نشد | Verified | WebFetch | robots.txt خوانده نشد |
| BM-EV-12 | ۲۰۲۶-۱۱-۲۱ | https://www.bunge.com/robots.txt | Drupal استاندارد با Crawl-delay: 10 | Verified | webReader | نرخ درخواست رعایت شد |
| BM-EV-13 | ۲۰۲۶-۱۱-۲۱ | https://www.bunge.com/ و https://www.bunge.com/agriculture | منوی ۶بخشی + Markets We Serve (شامل Animal Feed & Pet Food)؛ Key Commodities نثر؛ بدون کاتالوگ/RFQ | Verified | webReader + WebFetch | — |
| BM-EV-14 | ۲۰۲۶-۱۱-۲۱ | https://www.kemin.com/robots.txt | باز کامل + sitemap | Verified | webReader | — |
| BM-EV-15 | ۲۰۲۶-۱۱-۲۱ | https://www.kemin.com/ | ۷ سگمنت + Product Catalog + مودال ۱۰ منطقه + آمار؛ بدون RFQ باز | Verified | WebFetch | — |
| BM-EV-16 | ۲۰۲۶-۱۱-۲۱ | https://www.kemin.com/en/asia-pacific/home و https://www.kemin.com/en-us | هر دو ۴۰۴ با خروجی Cookiebot؛ زیرساخت HubSpot/Typeform/Coveo/Yandex در Cookie Declaration دیده شد | Verified | webReader | صفحه محصول باز نشد → Unknown |
| BM-EV-17 | ۲۰۲۶-۱۱-۲۱ | https://www.ingredientsonline.com/robots.txt | Magento؛ مسیرهای /catalog/ و /checkout/ ممنوع؛ sitemap اعلام شده | Verified | WebFetch | — |
| BM-EV-18 | ۲۰۲۶-۱۱-۲۱ | https://www.ingredientsonline.com/ | Home JS-render (فقط «By the Numbers» استخراج شد)؛ positioning «bulk wholesale ingredients / factory direct» | Verified (متادیتا) | webReader + WebFetch | محتوای کامل رندر نشد |
| BM-EV-19 | ۲۰۲۶-۱۱-۲۱ | https://www.ingredientsonline.com/products/dietary-supplements/amino-acids/non-essential-amino-acids | Taxonomy ۴ سطحی + Breadcrumb؛ گرید محصول JS-render | Verified (ساختار) | WebFetch + WebSearch | — |
| BM-EV-20 | ۲۰۲۶-۱۱-۲۱ | https://www.ingredientsonline.com/ingredients/gaba-sunheat | SKU، CAS، Shelf life، Seller ID و ۱۰ سند (Spec/SDS/Stability/Allergen/Factory Certifications…)؛ دکمه Quote در خروجی دیده نشد | Verified | WebFetch | دکمه Quote = Inferred |
| BM-EV-21 | ۲۰۲۶-۱۱-۲۱ | https://kimiyazar.com/ | کاتالوگ قیمت نهاده با تاریخ؛ سبد/ثبت‌نام/فرایند سفارش/استعلام پیامکی؛ Enamad؛ کانال‌های Telegram/Bale/Rubika؛ اپ/PWA | Verified | WebFetch | — |
| BM-EV-22 | ۲۰۲۶-۱۱-۲۱ | https://www.iranslal.com/ | سایت نهاد نیمه‌دولتی؛ اطلاعیه/مناقصه/دستورالعمل؛ ۳۱ دفتر استانی؛ ویجت دسترس‌پذیری | Verified | WebFetch | — |
| BM-EV-23 | ۲۰۲۶-۱۱-۲۱ | https://escodam.ir | اتصال Timeout (۴۴۳) | Unknown | WebFetch | یک بار تلاش؛ دوباره تلاش نشد تا فشار نیاید |
| BM-EV-24 | ۲۰۲۶-۱۱-۲۱ | WebSearch («شرکت نهاده‌های دامی…») | شناسایی کاندیداهای فارسی (escodam.ir، iranslal.com، kimiyazar.com) | Verified (روش) | WebSearch | منبع انتخاب سایت‌های فارسی |

---

## ۶. موارد Unknown (صریح)

1. **escodam.ir:** از ابزارهای این نشست باز نشد (Timeout ۴۴۳ — BM-EV-23). هر ادعایی درباره ساختار آن ثبت نشده است.
2. **صفحات کاتالوگ kemin.com:** حدس URLهای سگمنت/کاتالوگ به ۴۰۴ رسید؛ عمق واقعی صفحات محصول و کیفیت Specهای آن Unknown است (فقط صفحه اصلی و زیرساخت Verified).
3. **robots.txt و صفحات دیگر olamagri.com:** فقط صفحه اصلی با WebFetch بررسی شد؛ robots و sitemap آن خوانده نشد.
4. **تجربه موبایل واقعی همه سایت‌ها:** بدون اسکرین‌شات/دستگاه — همه امتیازهای موبایل `Inferred` از سیگنال‌های ساختاری (viewport، PWA، اپ اندروید kimiyazar).
5. **عملکرد (Core Web Vitals) همه سایت‌ها:** اندازه‌گیری نشد؛ امتیازها فقط `Inferred` از سنگینی Stack/CDN هستند و نباید به‌عنوان داده عملکرد استناد شوند.
6. **دکمه «Get a Quote» در ingredientsonline.com:** در خروجی رندر مشاهده نشد؛ وجود جریان استعلام از positioning صفحه اصلی `Inferred` است.
7. **عمق نسخه‌های زبانی کشورهای مختلف Cargill/Bunge/ofi:** فقط ساختار انتخابگر Verified شد؛ کیفیت محتوای هر کشور Unknown.
8. **نسخه انگلیسی kimiyazar.com:** مشاهده نشد؛ تک‌زبانه بودن بر اساس بررسی صفحه اصلی `Verified` برای این نشست است، اما وجود زیرصفحات EN در سراسر سایت رد نشده است.
9. **دوزبانگی olamagri.com:** انتخابگر زبان در صفحه اصلی دیده نشد — Unknown.

---

*پایان سند — مالک: Agent 2 (Research) | برای بازبینی توسط Orchestrator و گذر به Gate 1 آماده است.*
