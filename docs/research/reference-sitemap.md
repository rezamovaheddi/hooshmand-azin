# نقشه سایت مشاهده‌شده مرجع (Alltech.com)

**تاریخ:** ۲۰۲۶-۱۱-۲۱ | **محدوده:** فقط صفحات عمومی alltech.com بازدیدشده با ابزارهای غیرتهاجمی. صفحات بازدیدنشده با `Unknown` مشخص شده‌اند — حدس درباره ساختار آن‌ها ممنوع.

## معماری کلی (Verified از ناوبری و پیمایش)

```
alltech.com (EN، میزبان جهانی؛ سایت‌های کشوری جداگانه از طریق Global)
├── / (خانه: Hero اسلایدر ۳ اسلایدی + Companies + Locations + Solutions + Featured + Careers)
├── Who We Are (dropdown)
│   └── /who-we-are (هویت، رهبری، شرکت‌ها، تاریخ، بنیاد)
├── What We Do (dropdown)
│   └── /what-we-do (علم، مقیاس، خدمات) ← [Unknown: صفحات فرعی منو بازدید نشد]
├── Our Solutions (dropdown: mega menu)
│   ├── /our-solutions (هاب)
│   ├── /our-solutions/animal-nutrition/{dairy-cow, beef-cattle, poultry, pork, aquaculture, small-ruminant}
│   ├── /our-solutions/lifestyle/{backyard-animals, equine, pet, show-animals}
│   └── /our-solutions/crop-science/{soil, nutrition, performance, protection}
│       [Unknown: صفحات برگ بازدید نشد — ساختار دقیق‌تر آن‌ها ثبت نشده]
├── Our Impact (dropdown)
│   └── /our-impact (پایداری، گزارش‌ها، مسئولیت شرکتی)
├── Newsroom (dropdown)
│   ├── /news (هاب اخبار: Latest news + Press Releases + Events + featured)
│   ├── /press-release/{slug} [نمونه: 2026-alltech-agri-food-outlook-...] [Unknown: جزئیات]
│   └── /search?filter_content={Press release|Event|Video|Blog} (فیلتر نوع محتوا)
├── Careers → /careers (برند استخدامی) → جاب‌پورتال ثالث
├── Contact → /contact-us
├── /our-locations ، /our-companies ، /subscribe [Unknown]
├── حقوقی: /privacy-policy ، /cookie-policy ، /terms-of-use ، /do-not-sell-or-share-my-personal-information
├── جست‌وجو: /search (Algolia، فیلتر نوع محتوا)
└── زیرساخت: /sitemap.xml (index با ۱۴ sitemap منطقه‌ای)
```

## قواعد مشاهده‌شده

- عمق محتوای اصلی: ۲ کلیک از خانه (هاب → برگ) — با mega menu حتی ۱ کلیک.
- منوی اصلی: ۵ آیتم dropdown + CTA ثابت «Contact Us» + جست‌وجو + Global/Careers در نوار بالایی.
-taxonomy راهکار: **گونه‌محور** (Dairy Cow، Poultry و…) و **موضوع‌محور** (Soil، Nutrition) — نه کالامحور.
- «Featured content» خانه به `/search?filter_content=...` می‌رود (لیستینگ‌ها روی مسیر جست‌وجو).
- چندمنطقه‌ای: پنل Global (آکاردئون ۶ منطقه) → دامنه‌های کشوری؛ نسخه زبانی داخل alltech.com دیده نشد و hreflang در صفحات بررسی‌شده خالی بود (EV-022).
- سئو: canonical خودارجاع در همه؛ sitemap-per-locale؛ JSON-LD مشاهده نشد.

## محدودیت ثبت

- صفحات برگ Solutions، صفحات فرعی منوها، /subscribe و صفحات «Featured» به‌طور کامل بازدید نشدند و در `page-inventory.csv` با وضعیت مناسب ثبت نشده‌اند — در ادامه فاز در صورت نیاز مالک تکمیل می‌شود.
