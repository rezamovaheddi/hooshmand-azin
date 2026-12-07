# AGENT_TASKS — تقسیم کار و وضعیت وظایف

**نسخه:** ۱.۰ | **تاریخ:** ۲۰۲۶-۱۱-۲۱ | وضعیت‌های مجاز: `Todo` / `In Progress` / `Blocked` / `Review` / `Done`

## ۱. ترکیب تیم و حالت اجرا

۱۰ نقش بخش ۵ سند مأموریت. **حالت اجرا (Verified):** ایجنت فرعی general-purpose با بریف نقش (آزمون موفق) — فایل‌های تعریف نقش در `WEB/.zcode/agents/` برای نشست‌های آتی ذخیره شد. داخل هر فاز، نقش‌ها به‌ترتیب وابستگی اجرا می‌شوند؛ وظایف وابسته به خروجی نقش دیگر تا تأیید آن خروجی `Blocked` می‌مانند (قفل وابستگی).

| نقش | Agent | مالکیت فایل |
| --- | --- | --- |
| Orchestrator (مدیر کل) | نشست اصلی | ریشه مخزن، `docs/project/` |
| Web Research | agrifeed-research | `docs/research/` |
| Business Analyst | agrifeed-business | `docs/business/` |
| UX/UI | agrifeed-ux | `docs/design/` |
| SEO | agrifeed-seo | `docs/seo/` |
| Content | agrifeed-content | `content/fa|en/`، `docs/content/` |
| Frontend | agrifeed-frontend | `apps/web/`، `packages/` (از فاز ۵) |
| Backend | agrifeed-backend | `backend/`، `database/` (از فاز ۵) |
| QA | agrifeed-qa | `docs/qa/` |
| Legal | agrifeed-legal | `docs/legal/` |
| DevOps | agrifeed-devops | `docs/operations/` |

## ۲. جدول وظایف

### فاز ۱ — ممیزی مرجع و بنچمارک (پس از Gate 0)

| شناسه | وظیفه | مسئول | وابسته به | وضعیت | مدرک | مانع |
| --- | --- | --- | --- | --- | --- | --- |
| R-01 | ثبت robots.txt و شرایط استفاده مرجع، تعریف پروتکل نرخ و مسیرها | Research | Gate 0 (D-009) | **Done** | evidence-log.md (EV-001) | — |
| R-02 | ممیزی صفحه اصلی + ناوبری (دسکتاپ ۱۴۴۰ و موبایل ۳۹۰) | Research | R-01 | **Done** | page-inventory.csv، اسکرین‌شات‌ها | — |
| R-03 | پیمایش صفحات کلیدی: درباره، راهکارها، محصولات، صنایع، تحقیق، خدمات، اخبار، تماس، careers | Research | R-02 | **Done** | page-inventory.csv (۱۳ مسیر) | — |
| R-04 | اسکرین‌شات استاندارد از هر صفحه کلیدی در دو اندازه | Research | R-02 | **Done** | ۸ اسکرین‌شات در screenshots/ | — |
| R-05 | تحلیل UX و مسیرهای تبدیل (ux-analysis.md) | Research | R-03 | **Done** | ux-analysis.md | — |
| R-06 | تحلیل بصری بدون بازتولید (visual-design-analysis.md) | Research | R-03 | **Done** | visual-design-analysis.md | — |
| R-07 | بررسی فنی/SEO مشاهده‌محور (technical-seo-audit.md) | Research | R-03 | **Done** | technical-seo-audit.md | ایجنت فرعی سئو به‌دلیل محدودیت هم‌زمانی متوقف شد؛ کار توسط Orchestrator انجام شد |
| R-08 | بنچمارک ۴–۶ سایت (D-007) + scorecard | Research | R-02 | **Done** | benchmark-matrix.md (۸ سایت) | — |
| R-09 | الگوهای قابل اقتباس + ممنوعات (adaptable-patterns.md) | Research | R-05…R-08 | **Done** | adaptable-patterns.md | — |
| R-10 | reference-audit.md + reference-sitemap.md + evidence-log.md | Research | R-03 | **Done** | سه سند | — |
| R-11 | پاسخ پرسش‌های راهبردی بخش ۴.۱۰ و گزارش Gate 1 | Orchestrator | R-09, R-10 | **Done** | reference-audit.md §۳ + گزارش گفتگویی | Gate 1 با واگذاری گذشت (D-010) |

### فاز ۲ — استراتژی کسب‌وکار (پس از Gate 1)

| شناسه | وظیفه | مسئول | وابسته به | وضعیت | مدرک | مانع |
| --- | --- | --- | --- | --- | --- | --- |
| B-01 | کارت‌های پرسونا (۶ پرسونا بخش ۲.۳) | Business | Gate 1 | **Done** | personas.md (۲۱.۸KB) | — |
| B-02 | سفر مشتری خریدار و تأمین‌کننده | Business | B-01 | **Done** | customer-journeys.md (۳ سفر) | — |
| B-03 | ارزش پیشنهادی و برنامه سیگنال‌های اعتماد | Business | B-02 | **Done** | value-proposition.md، trust-signals-plan.md | — |
| B-04 | پیشنهاد دسته‌بندی کاتالوگ (مبنا: بخش ۸.۳) | Business | Gate 1 | **Done** | product-taxonomy-proposal.md (۶ دسته، ۲۹ کالا) | — |
| B-05 | تحلیل بازار با برچسب اعتماد، بدون آمار بی‌منبع | Business | Gate 1 | **Done** | market-analysis.md | — |

### فاز ۳ — IA، SEO و تصمیم فناوری (پس از Gate 2)

| شناسه | وظیفه | مسئول | وابسته به | وضعیت | مدرک | مانع |
| --- | --- | --- | --- | --- | --- | --- |
| UX-01 | Sitemap نهایی دو زبان + قواعد ناوبری بخش ۸.۷ | UX | Gate 2 | **Done** (توسط Orchestrator در سنتز فاز ۳؛ بازبینی UX در فاز ۴) | docs/architecture/ia-sitemap.md | — |
| SEO-01 | URL map دو زبان + تصمیم slug فارسی/لاتین | SEO | UX-01 | **Done** (slug لاتین توصیه شد — D-013) | docs/architecture/url-map.csv (۱۰۲ ردیف) | — |
| SEO-02 | نقشه کلیدواژه fa/en (هر کلیدواژه → یک صفحه) | SEO | UX-01 | **Done** (۶۵+ کلیدواژه، تفکیک قصد، بدون ادعای حجم) | keyword-map-fa.md، keyword-map-en.md | — |
| SEO-03 | استاندارد فنی سئو: canonical، hreflang، sitemap، robots، schema | SEO | SEO-01 | **Done** | technical-seo-spec.md، internal-linking-plan.md، pre-launch-checklist.md | — |
| ARCH-01 | مقایسه دو گزینه فناوری + انتخاب | Orchestrator | Gate 2 | **Review** (توصیه ثبت شد — D-013؛ نهایی با مالک) | tech-stack-evaluation.md | — |

### فاز ۴ — UX/UI (پس از Gate 3)

| شناسه | وظیفه | مسئول | وابسته به | وضعیت | مدرک | مانع |
| --- | --- | --- | --- | --- | --- | --- |
| UX-02 | Design System: توکن، تایپ fa/en، رنگ با کنتراست اندازه‌گیری‌شده | UX | Gate 3 | Todo | design-system.md، tokens.json | — |
| UX-03 | فهرست کامپوننت‌ها با وضعیت‌ها و RTL/LTR | UX | UX-02 | Todo | component-inventory.md | — |
| UX-04 | طرح صفحات کلیدی (۸ صفحه × دو زبان × دو اندازه) | UX | UX-03 | Todo | page-specifications.md | — |
| UX-05 | راهنمای دسترس‌پذیری | UX | UX-02 | Todo | accessibility-guidelines.md | — |

### فاز ۵ — پیاده‌سازی (پس از Gate 4)

| شناسه | وظیفه | مسئول | وابسته به | وضعیت | مدرک | مانع |
| --- | --- | --- | --- | --- | --- | --- |
| DEV-01 | اسکلت پروژه + محیط‌ها + پیکربندی ابزارها | Frontend/DevOps | Gate 4 | **Done** (اسکلت دستی apps/web؛ Next 15.5.29+TS+Tailwind 4+Prisma 6؛ D-015) | apps/web | — |
| DEV-02 | مدل داده، migrations، seed نمونه `DEMO` | Backend | Gate 4 | **Done** (۲۰ مدل §۱۳.۳؛ SQLite-dev/PostgreSQL-prod؛ seed: ۶ دسته، ۲۹ کالا، ۱۳۵ مشخصه همه Unknown) | prisma/schema.prisma، seed.mjs | — |
| DEV-03 | CMS + نقش‌ها + گردش کار انتشار | Backend | DEV-02 | **In Progress** (پنل سبک سفارشی به‌جای CMS سنگین — D-015؛ placeholder آماده) | src/app/(admin) | — |
| DEV-04 | API استعلام RFQ + اعتبارسنجی سرور + ضداسپم خودمیزبان | Backend | DEV-02 | **Done** (zod + هانی‌پات + rate-limit خودمیزبان + tracking code + audit log — آزمون واقعی موفق) | src/lib/rfq.ts، api/rfq/route.ts | پیوست فایل در RFQ به گام بعد |
| DEV-05 | رابط دوزبانه RTL/LTR + صفحات کلیدی | Frontend | DEV-03 | **Done** (خانه/هاب/دسته/کالا/RFQ/صفحات شرکتی/404/robots/sitemap؛ فونت self-hosted Vazirmatn+Inter OFL؛ تست مرورگری موفق) | src/app/(site) | — |
| DEV-06 | پنل مدیریت درخواست‌ها | Backend/Frontend | DEV-04 | **Todo** (گام بعدی فاز ۵) | کد | — |

### فاز ۶ — محتوا و SEO (هم‌زمان با فاز ۵)

| شناسه | وظیفه | مسئول | وابسته به | وضعیت | مدرک | مانع |
| --- | --- | --- | --- | --- | --- | --- |
| C-01 | راهنمای تحریریه + واژه‌نامه fa-en | Content | Gate 4 (قالب‌ها) | **In Progress** (پیش‌دسته: مستقل از قالب‌ها) | editorial-guidelines.md، glossary-fa-en.md | — |
| C-02 | محتوای صفحات دوزبانه + claims-register | Content | C-01 + ورودی‌های مالک | Todo | content/fa|en | ورودی بحرانی ۵/۶ — با `Needs Evidence` ادامه کار ممکن است |
| SEO-04 | متادیتای مستقل هر صفحه/زبان + schema | SEO | C-02 | Todo | url-map.csv تکمیل | — |

### فاز ۷ — QA (پس از Gate 5 و 6)

| شناسه | وظیفه | مسئول | وابسته به | وضعیت | مدرک | مانع |
| --- | --- | --- | --- | --- | --- | --- |
| QA-01 | طرح تست + E2E مسیر RFQ از مرورگر تا پنل | QA | DEV-06 | Todo | test-plan.md | Backend |
| QA-02 | RTL/LTR، ریسپانسیو، دسترس‌پذیری | QA | DEV-05 | Todo | accessibility-report.md | — |
| QA-03 | اعتبارسنجی سئو + امنیت پایه + عملکرد با ثبت ابزار/تاریخ | QA | DEV-05 | Todo | سه گزارش | — |

### فاز ۸ — انتشار (پس از Gate 7)

| شناسه | وظیفه | مسئول | وابسته به | وضعیت | مدرک | مانع |
| --- | --- | --- | --- | --- | --- | --- |
| OPS-01 | بررسی دسترس‌پذیری از شبکه‌های ایران، پشتیبان، پایش | DevOps | Gate 7 | Todo | docs/operations/ | تصمیم میزبانی مالک |
| OPS-02 | استقرار Production + آموزش مدیر محتوا | DevOps/Orchestrator | Gate 7 + تأیید مالک | Todo | deployment-guide | تأیید نهایی مالک |

## ۳. پروتکل‌های جاری

- **بازبینی متقابل:** محتوا ← SEO و Legal؛ طراحی ← Frontend و QA؛ API ← Frontend و QA.
- **قفل وابستگی و مالکیت فایل** مطابق بخش ۵.۱؛ تغییر قراردادهای مشترک فقط با ثبت در DECISION_LOG.
