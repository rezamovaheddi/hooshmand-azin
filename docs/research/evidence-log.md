# Evidence Log — دفتر شواهد فاز ۱

**ابزارهای اصلی:** مرورگر IAB (رندر کامل، اسکرین‌شات)، web-reader (استخراج متن/metadata)، node fetch (بررسی redirect/JSON-LD).
**نرخ درخواست:** ترتیبی و پایین؛ فقط صفحات عمومی؛ رعایت robots.txt (EV-001). تاریخ همه بازدیدها: **۲۰۲۶-۱۱-۲۱**.

| شناسه | URL | یافته | برچسب | مدرک | ابزار | یادداشت |
| --- | --- | --- | --- | --- | --- | --- |
| EV-001 | https://www.alltech.com/robots.txt | robots.txt استاندارد Drupal؛ Disallow فقط: `/admin/`، `/search/`، `/user/*`، `/core/`، `/profiles/` و فایل‌های سیستمی؛ صفحات عمومی آزاد | Verified | robots.txt ذخیره‌شده در همین گزارش | web-reader | پایه پروتکل غیرتهاجمی |
| EV-002 | https://www.alltech.com/ | صفحه اصلی: هدر سفید با ۵ منوی dropdown (Who We Are، What We Do، Our Solutions، Our Impact، Newsroom) + CTA «Contact Us» + جست‌وجو؛ courtesy nav (Careers، Global)؛ Hero اسلایدر ۳ اسلاید با H1 مستقل هر اسلاید و نوار پیشرفت | Verified | 20261121_home_desktop_clean.png | IAB | دیالوگ OneTrust در بار اول |
| EV-003 | https://www.alltech.com/ | موبایل: هامبرگر منو + جست‌وجو؛ Hero تمام‌صفحه؛ متن خوانا | Verified | 20261121_home_mobile.png | IAB 390×844 | — |
| EV-004 | صفحه اصلی | منوی «Our Solutions»: سلسله‌مراتب ۳گانه — Animal Nutrition (۶ گونه)، Lifestyle (۴)، Crop Science (۴)؛ لینک‌ها به `/our-solutions/{group}/{leaf}` + anchor `#animal-nutrition` | Verified | snapshot + EV-008 | IAB | الگوی mega-menu ستونی |
| EV-005 | /who-we-are | H1 «Working Together for a Planet of Plenty™»؛ بخش‌ها: Uniting the agri-food community، expertise from the ground up، Our companies، Leadership، Sustainability، Careers؛ CTAها: View all leaders، See our history، ACE Foundation | Verified | — | IAB | title مستقل؛ canonical صحیح |
| EV-006 | /what-we-do | H1 «Smarter, more sustainable solutions for agriculture»؛ بخش‌ها: Harnessing the power of science، Locally focused، Our services؛ CTA: Research & Innovation، View all of our services | Verified | — | IAB | — |
| EV-007 | /our-solutions | H1 «Our Solutions»؛ سه گروه با ۱۴ برگ به تفکیک گونه حیوانی/موضوع؛ انکر anchor-based | Verified | 20261121_our-solutions_desktop.png | IAB | **دسته‌بندی بر پایه گونه/موضوع، نه کالا** |
| EV-008 | /our-solutions | موبایل: Hero فشرده؛ عنوان بخش‌ها خوانا | Verified | 20261121_our-solutions_mobile.png | IAB 390×844 | — |
| EV-009 | /our-impact | H1 «Our Impact»؛ گزارش پایداری (نسخه EN/ES)، مسئولیت شرکتی، «A comprehensive snapshot of global feed production» | Verified | — | IAB | روایت پایداری-محور |
| EV-010 | /newsroom | **صفحه ۴۰۴-مانند**: title «Alltech®»، بدون H1، canonical → `/`، CTA «Go to Homepage» | Verified | — | IAB | منوی اصلی به dropdown اشاره دارد نه این URL |
| EV-011 | /news | صفحه Newsroom واقعی: H1 «Latest news»؛ ۱۷ article؛ بخش‌های Press Releases و Events | Verified | — | IAB | URL رسمی بخش اخبار `/news` است |
| EV-012 | /careers | H1 «Culture and careers»؛ ارزش‌ها، یادگیری، تنوع؛ CTA به جاب‌پورتال خارجی | Verified | — | IAB | لینک job در دامنه ثالث |
| EV-013 | /contact-us | H1 «Contact Us»؛ «Choose how you'd like to reach us»؛ **فرم در DOM اصلی دیده نشد** (احتمال iframe HubSpot)؛ بدون لینک tel/mailto در main | Verified (مشاهده) | 20261121_contact-us_mobile.png | IAB | Unknown: جزئیات فرم در iframe |
| EV-014 | /our-locations | H1 «Our Locations»؛ ۶ فرم که همگی hidden با نام‌های ردیابی (fbp، external_id و…) هستند؛ ویجت انتخاب کشور | Verified | — | IAB | فرم کاربر واقعی دیده نشد |
| EV-015 | /our-companies | H1 «Our Companies»؛ ۱۴ کارت شرکت زیرمجموعه | Verified | — | IAB | — |
| EV-016 | /privacy-policy | متن حقوقی ~۳۷هزار نویسه؛ «Last updated: November 17, 2026» | Verified | — | IAB | الگوی «تاریخ به‌روزرسانی» قابل اقتباس |
| EV-017 | /this-page-should-not-exist-2026 | 404 سفارشی: بدون H1، CTA «Go to Homepage»؛ title عمومی | Verified | — | IAB | ۴۰۴ ضعیف از نظر پیام‌رسانی |
| EV-018 | /search?q=zzzzqqqq | نتایج خالی: «No results found»؛ title «Explore Alltech® \| Advanced Site Search» | Verified | — | IAB | جست‌وجو Algolia (پیش‌اتصال algolia.net) |
| EV-019 | https://www.alltech.com/ (Global) | پنل انتخاب کشور: آکاردئون ۶ منطقه (Corporate، Africa/Middle East، Asia Pacific، Europe، Latin America، North America) → سایت‌های کشوری جداگانه | Verified | 20261121_global-selector_desktop.png | IAB | چندزبانگی از طریق دامنه‌های کشوری، نه نسخه زبانی همان دامنه |
| EV-020 | /sitemap.xml | Sitemap index با ۱۴ نقشه منطقه‌ای (en، en-US، en-GB، en-CA، en-IN، es-MX، es-ES، es-CL، es-PE، pt-BR، pt-PT، fr-CA، no-NO، th-TH) | Verified | فهرست کامل ذخیره شد | web-reader | الگوی sitemap-per-locale |
| EV-021 | http://alltech.com → https://alltech.com → https://www.alltech.com | 308 سپس 307؛ مسیرهای www با 200 | Verified | خروجی node fetch | Bash/node | میزبان نهایی: www |
| EV-022 | ۹ صفحه بررسی‌شده | canonical self-referencing در همه؛ `lang="en"`؛ **hreflang خالی در همه صفحات بررسی‌شده** | Verified | خروجی‌های استخراج DOM | IAB | نسخه‌های زبانی hreflang ندارند |
| EV-023 | صفحه اصلی، /who-we-are، /our-solutions | **بدون JSON-LD** (بررسی مستقیم HTML) | Verified | خروجی node fetch | Bash/node | شکاف سئوی مرجع |
| EV-024 | صفحه اصلی (منابع) | Stack قابل مشاهده: Next.js (`/_next/`)، تصاویر Contentful، Algolia، HubSpot forms، OneTrust، GTM، فونت‌های self-hosted (`/_next/static/media/*.ttf`) | Verified | منابع preconnect/preload | web-reader | فونت روی همان دامنه |
| EV-025 | ۸ سایت بنچمارک (dsm-firmenich، cargill، ofi/olamagri، bunge، kemin، ingredientsonline، kimiyazar، iranslal) | مقایسه ساختار منو/کاتالوگ/RFQ/دوزبانگی/اعتماد + scorecard ۹ بعدی؛ الگوی برتر کاتالوگ: ingredientsonline؛ الگوی برتر چندزبانه: olamagri (۱۷ locale hreflang)؛ الگوی ایرانی: kimiyazar (قیمت روز، استعلام پیامکی، Enamad) | Verified/Inferred | benchmark-matrix.md (۲۴ رکورد شاهد) | web-reader/WebFetch/WebSearch | Unknownها صریح در سند؛ escodam.ir timeout؛ کاتالوگ kemin 404 |

## Unknownهای فاز ۱

- عملکرد واقعی (LCP/INP/CLS) و Core Web Vitals — ابزار Lighthouse نصب نیست؛ داده میدانی در دسترس نیست
- جزئیات فرم تماس (داخل iframe HubSpot) و حالت‌های خطای آن
- رفتار کامل focus/hover و ناوبری صفحه‌کلید عمیق (فقط سطح بالا مشاهده شد)
- آزمون screen reader
- ساختار داخلی سایت‌های کشوری مرجع (خارج از دامنه ممیزی: alltech.com)
- برخی پارامترهای تکنیکال زیر لایه JS که با ابزار عمومی قابل مشاهده نیست
