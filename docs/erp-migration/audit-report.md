# گزارش ممیزی فاز اول — یکپارچه‌سازی ERP اختصاصی هوشمند آذین

**تاریخ:** 2026-12-08
**فاز:** ۱ (Audit و تحلیل) — فقط بررسی، بدون تغییر کد
**مبنای بررسی:** HEAD فعلی هر دو ریپازیتوری (هوشمند آذین: commit `710b26d` روی `main`؛ iTrip: محل‌های محلی در `Desktop/WEB/`)
**وضعیت Git هوشمند آذین:** `main`، تمیز (هیچ تغییر commit‌نشده‌ای وجود ندارد)

---

## ۰. خلاصه اجرایی (TL;DR)

برخلاف فرض اولیهٔ مأموریت («استخراج پنل از iTrip و پیاده‌سازی در مقصد که پنل ندارد»)، **هوشمند آذین یک پنل مدیریت کامل، امن و DB-backed از قبل دارد** — با ورود MFA، داشبورد، ویرایشگر محتوا (متن + تصویر، سه‌زبان)، ویرایشگر محصولات، ویرایشگر مقالات، فهرست پیام‌های تماس، آپلود تصاویر و Audit Log. بنابراین فازهای ۳ تا ۶ در بیشتر موارد «توسعه/تکمیل پنل موجود» هستند، **نه** «بازسازی از صفر از iTrip».

iTrip تنها در **سطح الگو** قابل استفاده است: داده‌گِرید قابل‌ستون (ERPDataGrid)، هدر صفحهٔ موحّد (ErpPageHeader)، ساختار منوی RBAC در Sidebar و الگوی «وضعیت‌های Inquiry + یادداشت داخلی». ماژول‌های گردشگری/مالی/ذخیره‌ساز/بلیت/کیف‌پول iTrip طبق اصل §۴ و §۱۳ **مستقیماً منتقل نمی‌شوند**.

**مهم‌ترین خلأها** (کارهای سبز/نویسی که در مقصد وجود ندارند):
- **مدیریت قیمت** (بخش §۶ مأموریت): هیچ فیلد قیمت، واحد قیمت یا «استعلام قیمت» در دیتابیس، پنل یا سایت وجود ندارد. نیازمند مدل‌سازی جدید.
- **مدیریت اسلایدر/تعداد کارت/ترتیب/منتخب** (بخش §۷): ویو‌شوی کامل‌تر وجود دارد ولی تنظیمات ریز (تعداد کارت دسکتاپ/موبایل، خودکار، سرعت، ترتیب، «منتخب») قابل‌ویرایش از پنل نیستند.
- **پنل کاربران و نقش‌ها** (بخش §۱۱): مدل `User`/`Role` در Prisma هست ولی **هیچ رابط پنل برای مدیریت کاربران/نقش** وجود ندارد؛ احراز هویت فعلی token+cookie است نه NextAuth/DB-user.
- **درخواست‌های مشتریان (Inquiry)**: مدل `Inquiry`/`InquiryItem`/`InquiryNote`/`Buyer` موجود است ولی **UI آن در پنل نیست** و فرم تماس فعلی فقط `ContactMessage` ساده می‌سازد.

---

## ۱. وضعیت فعلی هوشمند آذین (مقصد)

### ۱.۱ ساختار کلی
- **Monorepo** با `apps/web` (Next.js App Router، ریشه‌ی واقعی)؛ `packages/*` فقط کتابخانه‌های ابزار (ui-utils، ui-styles).
- **DB:** Prisma + **SQLite** محلی (`prisma/dev.db`)، schema در `apps/web/prisma/schema.prisma` — آگاهِ portability به PostgreSQL (کاراکتر-بر-JSON، بدون enum native).
- **زبان‌ها:** fa (RTL) / en / ru (LTR) — سه‌زبانه؛ محتوا و ترجمه‌ها در DB (جدول `*Translation`).
- **اسلایدر/کاروسل:** کتابخانهٔ `swiper` **دارد** (طبق §۷، از همین باید استفاده شود؛ کتابخانهٔ جدید نصب نکنیم).
- **تم/رنگ:** ۴ پالت (`green`, `grayscale`, `slate`, `bronze`) از طریق `data-theme` روی `<html>` + متغیرهای CSS `--c-*` در `globals.css`؛ سوییچر کاربر `ThemeSwitcher` (کلیک، نه از پنل).

### ۱.۲ پنل مدیریت موجود (ریشه‌های `/admin`)
| صفحه | فایل | وضعیت فعلی |
|---|---|---|
| ورود | `admin/login` | رمز + کد MFA (`ADMIN_MFA_PIN`)، token در `ADMIN_COOKIE` (HttpOnly) |
| داشبورد | `admin/page.tsx` | شمارنده‌های product/message/article + میان‌برهای سریع |
| محتوا/تصویر | `admin/content/ContentEditor.tsx` | تب fa/en/ru؛ کارت‌های هیرو/معرفی/تماس/تصاویر؛ **۱۲ جایگاه تصویر** با آپلود مستقیم + پیش‌نمایش + بازگردانی پیش‌فرض |
| محصولات | `admin/products/ProductAdmin.tsx` | جستجوی زنده + ردیف‌های گروه‌بندی‌شدهٔ سه‌زبانه (نام/معرفی/وضعیت) |
| مقالات | `admin/articles/ArticleAdmin.tsx` | جستجو + ستون‌های سه‌زبانه (عنوان/خلاصه/متن/وضعیت) |
| پیام‌ها | `admin/messages/page.tsx` | **فهرست‌خوانِ فقط** `ContactMessage` (100 جدید) + لینک mailto/tel |

- **شِل:** `AdminChrome.tsx` — Sidebar سبز برند با نشانگر طلایی، موبایل نوار اسکرول‌شو.
- **APIها:** ۶ روت — `login`, `logout`, `content`, `products`, `articles`, `upload`.

### ۱.۳ احراز هویت و امنیت
- **نه NextAuth، نه DB-user.** احراز هویت فعلی **کاملاً سفارشی و تک-مدیر** است: در `lib/auth.ts`، `checkPassword()` **مقایسۀ متن-سادهٔ `ADMIN_PASSWORD` (env)** با ورودی است — **نه hash، نه salt** (پیش‌فرضِ dev `admin1234`)؛ MFA = **یک PIN ۶رقمیِ ثابت از env** (`ADMIN_MFA_PIN`، **نه TOTP**)؛ token = JWT (HS256, 8h) در کوکی `agrifeed_admin` (HttpOnly, SameSite=Lax, Secure در prod)؛ **نقشِ single "admin" hard-coded در payload** است.
- گارد: `requireAdmin()` در هر صفحه/API + `middleware.ts` برای `/admin/*` (با normalize trailing-slash).
- **RBAC/نقش/کاربران در UI نیست**؛ مدل‌های `User`/`Role`/`Inquiry*`/`Supplier`/`Buyer`/`Media`/`SEORecord`/`Redirect` در schema تعریف‌شده‌اند ولی **هیچ مسیرِ کد از آن‌ها استفاده نمی‌کند** (dead models، آماده برای فاز ۴/۶/۱۱).
- **AuditLog:** همهٔ mutationها (content، product، article، contact، login) ردیف ثبت می‌کنند — یعنی زیرساختِ audit **موجود و فعال** است (خبر خوب برای §۱۱).
- **محدودیت‌های امنیتی (فاز ۷):** بدون rate-limit/CAPTCHA روی ورودِ رمزِ ثابت = قابلِ brute-force؛ `checkPassword` متن-ساده است؛ بدون CSP/HSTS در پنل؛ **اعتبارنامه‌های dev (رمز `Ui0g1f6cl_1Oi1ME` و PIN `765545`) در `PROJECT_STATUS.md` گزارش #۲۷ به‌صورتِ صریح ثبت‌شده‌اند** (in a committed doc — نشتِ secret در تاریخچهٔ Git؛ قبل از هر انتشار باید چرخش شود).
- **نتیجه:** احراز هویت فعلی **به‌عنوانِ لایهٔ پایه حفظ می‌شود** (طبق §۱۱) ولی **آزاد-برای_ ارتقا به DB-user + hash + MFA واقعی + RBAC** است — فیلدهای `User.passwordHash`/`mfaSecret`/`twoFactorEnabled` از قبل در schema موجودند.

### ۱.۴ دیتابیس — مدل‌های مرتبط با ERP
- **محصولات:** `Product` (slug, categoryId, status, isDemo, originCountry, grade, packaging, moq, …) + `ProductTranslation` (name, shortIntro, description, usage, seo) + `ProductCategory`/`ProductCategoryTranslation` + `ProductSpecification` (محدودیت‌های تغذیه‌ای) + `ProductDocument` (COA/SDS/…).
- **صفحات/مقالات:** `Page`/`PageTranslation` (JSON blocks)، `Article`/`ArticleTranslation`.
- **درخواست‌ها:** `ContactMessage` (نام/ایمیل/تلفن/پیام/وضعیت New|Read|Replied|Archived) و `Inquiry` (غنی: شرکت، کشور، تعداد، واحد، incoterm، packaging، وضعیت ۷مرحله، Buyer، InquiryNote داخلی، InquiryItem) — **Inquiry فعلاً غیرفعال (D-016 Showcase pivot)؛ فقط ContactMessage فعال است.**
- **سیستم:** `User`, `Role` (permissions JSON: editContent, approvePublish, viewInquiries, changeInquiryStatus, manageUsers, exportData), `AuditLog`, `Media`, `SEORecord`, `Setting` (key/value JSON — همین جایی است که content/images ذخیره می‌شوند: `site.content.{locale}`, `site.images`).
- **ساختار صفحهٔ اصلی/ویو‌شوی:** یک `Page` با slug `home` + `PageTranslation.blocks` (JSON آرایشی)؛ بلوک `productShowcase` (title, subtitle, **maxItems**)؛ بلوک‌های `hero`(image, ctaText, ctaHref, badgeText, showProducts) و `featuredCategories`.
- **یافتهٔ دقیق ویو‌شوی (حالا):** `page.tsx` (خانه) محصولات را با `db.product.findMany({orderBy:{slug:"asc"}})` می‌گیرد و **`products.slice(0, 4)`** یعنی «اولین ۴ محصول به‌ترتیب حروف‌رقمی slug» را در `ProductSwiper.tsx` (کاروسل ۳B Shazam-style) رندر می‌کند. **نه «منتخب» و نه «ترتیب نمایش» و نه فیلد تعداد-کارتِ دسکتاپ/موبایل وجود ندارد** — یعنی §۷ مأموریت (انتخاب/ترتیب/تعداد-کارت/خودکار/سرعت) کاملاً سبز است. تصویرِ هر اسلاید هم از `category-images.ts` (`CATEGORY_IMAGES` → `public/images/cat-*.webp`) می‌آید، نه از فیلد تصویر محصول.
- **فیلدی برای تعداد کارت دسکتاپ/موبایل، خودکار/سرعت اسلایدر، یا «منتخب/ترتیب» ندارد.**

### ۱.۵ مدیریت تصاویر
- مدل `Media` (fileName, url, mimeType, sizeBytes, altTextFa/En, license) + API `upload` + **۱۲ اسلات تصویر** قابل‌ویرایش از پنل (`hero`, `productsBanner`, `categories[slug]`, `aboutHero`, `aboutPhoto`, `contactBanner`, `ogImage`)؛ `DEFAULT_IMAGES` به‌عنوان fallback؛ ذخیره در `Setting.site.images`.
- **محدودیت‌ها:** بدون اعتبارسنجی نوع/حجم (محتوا `application/octet-stream` قبول می‌شود)، بدون پردازش/resize/وبپ‌، بدون مدیریت گالری چندتصویرِ محصول، بدون حذف. (برای فاز ۴ باید تکمیل شود.)

### ۱.۶ فرم‌های درخواست مشتری
- **فقط یک فرم تماس ساده** (`(site)/[locale]/contact/ContactForm.tsx`) → `POST /api/contact` → `ContactMessage` (نام، ایمیل، تلفن اختیاری، پیام، رضایت). **هیچ فرم استعلام/RFQ فعالی نیست** (مسیرهای `/rfq`, `/faq`, `/suppliers`, `/track` همه redirect به `/contact`).
- **پنل:** فقط `admin/messages` — فهرستِ فقط‌خوان. **بدون:** تغییر وضعیت، یادداشت داخلی، جستجو/فیلتر، جزئیات، «آخرین پیگیری»، نمایش `Inquiry` غنی. (برای فاز ۶ باید تکمیل شود.)

### ۱.۷ ابزارسازی/تست
- Next 15، React 19، Prisma 6.19، Tailwind 4، TS 5.9، `swiper` (کاروسل)، `jose` (JWT) — بدون UI-kit، بدون zود/form-lib، بدون chart-lib، بدون table-lib، بدون next-intl (i18n دست‌ساز در `lib/i18n.ts`).
- **تست:** `check-*.mjs` (اسکریپت‌های smoke/E2E در `scripts/`) — **چارچوب رسمی تست (Jest/Vitest/Playwright) وجود ندارد.** **CI/CD ندارد.**
- **نکتهٔ مهم:** اسکریپتِ `build` **hermetic نیست** — `prisma db push` + اجرای سه seed script را قبل از `next build` می‌زند؛ یعنی هر build دیتابیسِ dev را re-seed می‌کند. برای افزودن داده‌های واقعی/قیمت/کاربران باید seed و migration با دقت مدیریت شوند (وگرنه داده‌ها با هر build پاک/بازتولید می‌شوند).

---

## ۲. وضعیت فعلی iTrip (مبدأ) — آنچه قابل استخراج است

### ۲.۱ شِل و Sidebar
- `AdminShell.tsx` (~20KB) + `erp-ui.tsx`: Sidebar موبایل/دسکتاپ با **گروه‌بندی (sections)** + **آیکون‌ها + `perm` (دسترسی‌سنجی در منو)** + نشانگر آیتم فعال + دکمهٔ خارج/مشاهدهٔ سایت.
- **الگوی RBAC در منو** (`perm: 'booking:view:all'`) قابل بازاستفاده برای نقش‌های مقصد است (البته دامنه‌ی `booking` عوض می‌شود).

### ۲.۲ داده‌گِرید و الگوهای عمومی (در `src/components/admin/erp-ui.tsx` + `ERPDataGrid.tsx`)
- **`erp-ui.tsx` (۵۲۹ خط، یک فایل = «سیستم طراحی پنل»)**: `ErpPageHeader`, `ErpStatCard`, `ErpSectionCard`, `ErpBadge`, `ErpEmptyState`, `ErpAlert`, **`ErpModal`** (دسترس‌پذیر، RTL-aware، ESC/backdrop، موبایل bottom-sheet), `ErpTabs`, `ErpHint` (گلازاسر اصطلاحات), `ErpSkeleton` + کلاس‌های موحّد (`erpFieldCls`, `erpLabelCls`, `erpPrimaryBtnCls`, `erpGhostBtnCls`, `erpDangerBtnCls`). **کاملاً presentation، بدون وابستگی به دامنهٔ تر — قابل کپیِ سبز.**
- **`ERPDataGrid.tsx`** — داده‌گِریدِ کاملاً عمومی (هیچ import تر ندارد): `ColumnDef<T>` (قابل‌ستون/فیلتر/CSV)، نوار فیلتر (متن + dropdown)، sort، صفحه‌بندی، **خروج CSV، نمای ذخیره‌شده (localStorage)، Empty/Loading**. **قوی‌ترین جزءِ قابل‌استخراج.**
- **`AdminGlobalSearch.tsx`** — command-palette جستجوی سراسری (pattern عمومی، entity types دامنه‌ای).
- **`AdminIdleLock.tsx`** — خروجِ خودکار از جلسهٔ بیکار (۳۰/۶۰ دقیقه، از env) — ارزان و سبز.
- **`OpsRetryButton.tsx`** — الگوی «دکمه → `startTransition` → server action → `revalidate` → `router.refresh` + بازخورد inline». الگوی موحّدِ action-widget.
- **نکته:** iTrip از `sonner` (Toaster) + shadcn/`@base-ui` در `components/ui/*` استفاده می‌کند؛ **مقصد هیچ‌کدام را ندارد** — پس الگوها را **بازنویسی/تطبیق** با استایل فعلی مقصد (Tailwind ساده، بدون UI-kit) می‌کنیم، نه drop-in.

### ۲.۳ احراز هویت و RBAC (مبدأ) — چهار لایه
- **NextAuth v5** + زنجیرهٔ `User→UserRole→ Role→ RolePermission→ Permission` (relational، **fail-closed**) + `getTenantAuthContext`/`assertTenantAccess` (ضد IDOR/tenant) + `requirePermission` در هر action + **Audit middleware (IP hash, SHA-256, CSRF, rate-limit)** + **IdleLock** + `AuditLog` غنی (oldData/newData/reason/correlationId).
- **نتیجه:** مقصد **احراز هویت خود را حفظ می‌کند** (طبق §۱۱)؛ از iTrip فقط **الگوهای** چهار-لایهٔ guard (middleware→layout gate→per-action `requirePermission`→tenant-scoper)، `AuditLog` غنی، `IdleLock` و **rate-limit/CAPTCHA** برداشته می‌شود — نه جایگزینیِ NextAuth یا سیستم token/cookie فعلی مقصد.

### ۲.۴ CMS و تنظیمات (مبدأ)
- **`SiteContentService.ts`** — CMSِ key/value با **زود-سکیما برای هر کلید** + **fallback به پیش‌فرضِ shipped** (حذف ردیف → بازگشت به محتوای بیلد). الگوی «override روی default» دقیقاً همانی است که مقصد در `lib/content.ts` (deepMerge روی i18n default) **خودش قوی‌تر دارد** — پس انتقال CMS لازم **نست**.
- **`settings.ts` → `site_theme` (JSON: primaryColor, accentColor, darkMode, fontSize, borderRadius, spacing)** + `SiteThemePreview`/`SiteThemeApplyButton` — **الگوی «تم از یک منبع و اعمال روی CSS variable» قابل استخراج**؛ همان چیزی که §۸ می‌خواهد (رنگ/پس‌زمینه از `Setting` خوانده و به `--c-*` اعمال شود، نه سیستم تکراریِ صفحه‌به‌صفحه).
- **`CmsPublishingService.ts`** — ماشینِ حالتِ انتشار (draft→in_review→published→archived) با `CmsAuditTransition` + scheduling + بازگردانی نسخه — logicِ خالص، قابل انتقال اگر بخواهیم «وضعیتِ انتشار/بازبینی» را برای محتوا قوی کنیم.

### ۲.۵ تصویر/فایل (مبدأ)
- **یافتهٔ دقیق‌تر:** CMS تصاویرِ iTrip **URL ساده** است (`z.string().url()`)؛ خط‌لولهٔ واقعیِ آپلود فقط `receipt-upload` است — ولی **`src/lib/security/file-upload-validator.ts`** یک **دایرهٔ اعتبارسنجیِ قوی و سبز** است: سقف ۵MB، whitelist MIME، **تشخیص magic-byte**، blocklist پسوند خطرناک، sanitize نام‌فایل. **همین ماژول + الگوی receipt-upload** مرجعِ تکمیل اعتبارسنجی/حذف_امن در مقصد (فاز ۴) است (نه یک S3-pipeline کامل).

### ۲.۶ چیزهایی که **منتقل نمی‌شوند** (طبق §۴/§۱۳)
رزرو پرواز/هتل، جستجوی پرواز، بلیت، کیف‌پول، حسابداری/دفترکل، تسویه/پرداخت، مدیریت تور/سفر/مسافرت، ماژول‌های مالی/عملیاتی نامرتبط، `grain`, `inventory`, `bookings`, `leads`, `finance/*`, `suppliers`, `organizations`, `referrals`, `travel-files`, `PriceSnapshotViewer`, `RefundButton`, `OpsRetryButton`, `SloTelemetryDashboard`, `AdminPaymentModeToggle` و مدل‌های Prisma مختص گردشگری.

---

## ۳. جدول تطبیق (قابلیت‌ها)

| قابلیت | در iTrip | در هوشمند آذین (فعلی) | اقدام پیشنهادی |
|---|---|---|---|
| **شِل/سایدار** | هست (دو-نمای موبایل/دسکتاپ، `perm` در منو) | هست (`AdminChrome`، موبایل اسکرول‌شو) | **توسعهٔ مقصد**؛ الگوی `perm`-در-منو از iTrip گرفته شود |
| **داشبورد** | هست | هست (شمارنده‌ها + میان‌بر) | حفظ/توسعه (کارت آمار غنیت‌ر) |
| **فرم/جدول/فیلتر** | `ERPDataGrid` قوی | ردیف‌های ساده‌ی دست‌ساز (بدون جدول/فیلتر/جستجوی پیشرفته) | **استخراج `ERPDataGrid` + `ErpPageHeader`** و بازنویسی سبک |
| **احراز هویت/ورود** | NextAuth v5 + MFA(env) + IdleLock | token+cookie + MFA(env)، **بدون IdleLock/Rate-limit/CAPTCHA** | **حفظ سیستم مقصد**؛ فقط الگوی IdleLock + rate-limit + Audit غنی اضافه شود |
| **RBAC/کاربران/نقش** | جدول‌های role/permission + matrix | `User`/`Role`/`AuditLog` در schema **ولی UI ندارد** (single-admin) | **تکمیل:** پنل کاربران/نقش‌ها + اعمال permissions در API |
| **CMS/محتوا** | drizzle + JSON-blocks + revalidate | **الگوی مقصد قوی‌تر است** (`Setting`+Prisma+`force-dynamic`) | **حفظ سیستم مقصد** (انتقال لازم نیست) |
| **مدیریت تصویر** | S3 + MIME/size validation + dedup + thumbnail + license + soft-delete | `Media`+`upload` **بدون validation/resize/گالری/حذف** | **تکمیل با الگوی iTrip** (فاز ۴) |
| **مدیریت محصول** | — (دامنه‌ی تر) | `Product`+`ProductTranslation`، **فقط نام/معرفی/وضعیت قابل ویرایش**؛ **بدون CRUD کامل، بدون گالری، بدون «منتخب/ترتیب» در UI** | **توسعهٔ فوری** (فاز ۴) |
| **مدیریت قیمت** | `PriceSnapshotViewer` (دامنه‌ی تر، انتقال نمی‌شود) | **هیچ** — نه در DB، نه در پنل، نه در سایت | **نویسی از صفر:** فیلد قیمت/واحد/وضعیت-قیمت در `Product` + UI + نمایش داینامیک (فاز ۴) |
| **Hero/صفحه اصلی** | — | `Page.blocks.productShowcase`(maxItems), `hero` بلوک، **بدون تنظیمات اسلایدر/کارت/ترتیب/منتخب** | **توسعه:** تنظیمات اسلایدر (Swiper موجود) + «منتخب/ترتیب» + CTA/تعداد کارت (فاز ۵) |
| **تنظیمات ظاهری/رنگ** | `site_theme` (JSON: primaryColor, accentColor, darkMode, fontSize, …) + `SiteThemeApplyButton` | **۴ پالت ثابت** (`data-theme`) + `ThemeSwitcher`؛ **بدون ویرایش رنگ/پس‌زمینه از پنل** | **توسعه:** UI رنگ/پس‌زمینه/بنر در پنل → اعمال روی `--c-*` از `Setting` (فاز ۵) |
| **درخواست‌های مشتری** | `leads` (دامنه‌ی تر) | `ContactMessage` (فعال) + `Inquiry` غنی (**غیرفعال**)؛ پنل **فهرستِ فقط‌خوان** | **توسعه:** تغییر وضعیت + یادداشت داخلی + جستجو/فیلتر + tel: + جزئیات؛ تصمیم دربارهٔ فعال‌شدن `Inquiry` (فاز ۶) |
| **درباره ما/تماس** | `site_content` | `Setting.site.content` (hero, intro, contact) + ۱۲ اسلات تصویر — **قابل ویرایش از پنل** | حفظ/توسعه (فاز ۶) |

---

## ۴. ساختار پیشنهادی ERP نهایی (منوی پنل)

```
پنل مدیریت هوشمند آذین
│
├── داشبورد                       (موجود — کارت آمار غنیت‌ر + وضعیت‌ها)
│
├── مدیریت محصولات                (توسعه از موجود)
│   ├── لیست محصولات             (ERPDataGrid: جستجو، فیلتر، وضعیت، گالری)
│   ├── افزودن/ویرایش محصول      (CRUD کامل + دسته + مشخصات + گالری تصاویر + تصویر اصلی)
│   ├── دسته‌بندی محصولات       (مدیریت ProductCategory)
│   └── قیمت‌گذاری               (نویسی: قیمت/واحد/وضعیت-قیمت «مشخص|استعلام|مخفی»)
│
├── مدیریت صفحه اصلی            (توسعه از موجود)
│   ├── تنظیمات Hero             (متن، CTA، تصویر — موجود؛ CTA/ترتیب)
│   ├── محصولات منتخب/اسلایدر    (نویسی: انتخاب، ترتیب، تعداد دسکتاپ/موبایل، خودکار، سرعت، فلش/pagination)
│   └── بنرها و تصاویر          (موجود — ۱۲ اسلات)
│
├── مدیریت محتوا                  (موجود — حفظ)
│   ├── درباره ما                (متن/تصویر — موجود)
│   ├── تماس با ما               (موجود)
│   └── مقالات                   (موجود — جستجو/سه‌زبان)
│
├── تنظیمات ظاهری                 (توسعه: رنگ/پس‌زمینه/فونت → اعمال روی --c-* از Setting)
│
├── درخواست‌های مشتریان          (توسعه: وضعیت + یادداشت + جستجو/فیلتر + tel: + جزئیات)
│
└── مدیریت کاربران و نقش‌ها       (نویسی: بر مبنای User/Role موجود + permissions matrix + Audit Log)
```

**اصل:** نسخهٔ موازی ساخته **نمی‌شود**؛ هر بخش روی ماژول/ریشه/مدل موجود سوار می‌شود.

---

## ۵. وابستگی‌ها و ریسک‌های فنی

| # | موضوع | جزئیات | سطح |
|---|---|---|---|
| R-1 | **مدیریت قیمت سبز** | هیچ فیلد/دومین قیمت در مقصد نیست؛ افزودن `price`/`priceUnit`/`priceMode` به `Product` یک **migration** و تغییر `ProductAdmin` + رندر سایت است. اطلاعات قیمت **تأیید-نشده از نظر کسب‌وکار** است (طبق §۶) — به‌عنوان دادهٔ اجباری ثبت **نمی‌شود**. | بالا |
| R-2 | **تنظیمات اسلایدر** | `swiper` موجود است؛ اما بلوک `productShowcase` فیلدِ `desktopCards/mobileCards/autoplay/interval/loop` ندارد. افزودن فیلد → تغییر `blocks` + منطق `ProductShowcase` + تنظیمات پنل لازم است؛ **نباید کتابخانهٔ جدید نصب شود.** | متوسط |
| R-3 | **تنظیمات ظاهری از پنل** | مقصد ۴ پالتِ ثابت دارد. «رنگ دلخواه/پس‌زمینه دلخواه» نیازمند **سیستم design-token از `Setting`** است که `globals.css`/`data-theme` را به‌صورت داینامیک پر کند — بدون ایجاد سیستم تکراریِ صفحه‌به‌صفحه (اصل §۸). ریسک: کنتراست WCAG باید برای رنگ دلخواه بازسنجی شود. | متوسط |
| R-4 | **کاربران/نقش** | مدل‌های `User`/`Role`/`InquiryNote`/`Supplier`/`Buyer`/`Media`/`SEORecord`/`Redirect` **در schema موجودند ولی dead هستند** (هیچ کدی از آن‌ها نمی‌خواند؛ احراز فعلی env-pass+PIN است). فعال‌کردن RBAC واقعی = seed نقش‌ها + پنل مدیریت + اعمال `permissions` matrix در APIها؛ فیلدهای `User.passwordHash`/`mfaSecret`/`twoFactorEnabled` از قبل برای ارتقاِ MFA/حشِ‌رمز آماده‌اند. **دو سیستم احراز هویت نسازیم** — ارتقا روی همان token/cookie سیستم فعلی است. | بالا |
| R-5 | **امنیت پنل** | `checkPassword` **متن-ساده** است (نه hash)؛ ورودِ رمزِ ثابت بدون rate-limit/CAPTCHA؛ بدون CSP/HSTS؛ بدون IdleLock. **نشتِ secret:** اعتبارنامه‌های dev (رمز + PIN) در `PROJECT_STATUS.md` #۲۷ **در تاریخچهٔ Git ثبت‌شده‌اند** — قبل از هر انتشار باید چرخش شوند. قبل از فاز ۷ همهٔ این‌ها رفع شود. | بالا |
| R-6 | **انتقال `ERPDataGrid`** | این جزء به `next-intl`/`@/lib/lt`/`@/i18n` وابسته است که در مقصد **وجود ندارند** (مقصد از `@/lib/i18n` استفاده می‌کند). **باید بازنویسی/تطبیق شود**، نه کپی مستقیم؛ وابستگی‌های مختصِ تر حذف. | متوسط |
| R-7 | **Inquiry غیرفعال** | فعال‌کردن فرم RFQ/استعلام تصمیمِ مالک است؛ مدل آماده است. بدون تصمیم، فاز ۶ روی `ContactMessage` + افزودن قابلیت «وضعیت/یادداشت» متمرکز می‌شود. | متوسط |
| R-8 | **تصویر/آپلود** | مقصد اعتبارسنجی MIME/size، resize/وبپ‌، گالری چندتصویر و حذف_امن ندارد. **مرجعِ واقعیِ قابل‌انتقال از iTrip، ماژولِ سبزِ `lib/security/file-upload-validator.ts` است** (سقف ۵MB + whitelist MIME + **تشخیص magic-byte** + blocklist پسوند + sanitize)؛ نه یک S3-pipeline کامل (CMS تصویرِ iTrip خود URL ساده است). با storage فعلی مقصد (filesystem + مدل `Media`) تطبیق می‌یابد. | متوسط |
| R-10 | **ناهماهنگیِ وابستگی‌ها** | iTrip روی `zod v4` + `next-auth v5` + `next-intl` + shadcn/`@base-ui` + `sonner` است؛ **مقصد هیچ‌کدام را ندارد** (زود ندارد، UI-kit ندارد، `@/lib/lt`/`@/i18n` ندارد). بنابراین **هیچ جزء را drop-in نمی‌کنیم** — همهٔ اجزای قابل‌استخراج **باید بازنویسی/تطبیق با stack مقصد (Tailwind ساده، `@/lib/i18n`، Prisma 6) شوند**. نصبِ zود/shadcn/next-intl/sonner فقط اگر ضرورتِ واقعیِ مالک تأیید شود (قانون §۱۳: قبل از هر نصب، بررسی تکراری‌بودن). | بالا |
| R-9 | **کاستومِ کد + Git** | کل توسعه در `feature/custom-erp-integration` (از `main`@`710b26d`)؛ هیچ تغییر مستقیم روی `main`/انتشار. قبل از هر تغییر امنیتی، تاریخچهٔ Git و فایل‌های محیطی از نظر secret بررسی شود. | بالا |

---

## ۶. نتیجه و گام بعدی

- **فاز ۱ (این گزارش) کامل شد.** کدی تغییر نیافته است.
- **فاز ۲ (طراحی معماری و برنامهٔ انتقال)** منتظر تأیید مالک است — خروجی: `docs/erp-migration/implementation-plan.md`.
- **نکتهٔ راهبردی:** چون مقصد **پنل + احراز هویت + DB + content-layerِ قوی‌تر از iTrip** دارد، استراتژی «استخراجِ بزرگ‌نما» از iTTrip **درست نیست**؛ استراتژی درست **توسعه/تکمیلِ پنل موجود + استخراجِ چند الگوی عمومی (داده‌گِرید، هدر موحّد، theme-JSON، validationِ تصویر، RBAC/Audit)** و **نویسی از صفرِ سه بلوکِ سبز (قیمت، تنظیمات اسلایدر، پنل کاربران/نقش)** است.

**برای شروع فاز ۲ تأییدِ مالک لازم است.**
