// update-claims.js — fill CL-005/CL-006 with the owner-provided company facts,
// retire CL-003/CL-004 (RFQ flow removed from UI — D-016)
const fs = require("fs");
const FILE = "C:/Users/ups/Desktop/WEB/agrifeed-platform/docs/content/claims-register.md";
let lines = fs.readFileSync(FILE, "utf8").split("\n");

const findRow = (id) => lines.findIndex((l) => l.includes(`| ${id} `));

let idx = findRow("CL-005");
if (idx >= 0)
  lines[idx] =
    "| CL-005 | خانه (ما که هستیم؟) + درباره ما | «ما یک شرکت بازرگانی در حوزه نهاده‌های دامی، غلات و دانه‌های روغنی هستیم.» | \"We are a trading company specialising in animal feed ingredients, cereals and oilseeds.\" | سابقه / نوع فعالیت | اظهار صریح مالک در گفتگو (2026-11-22) | Verified | Approved | Ready | 2026-11-22 | Orchestrator | نخستین ادعای واقعی مالک؛ به‌صورت سه‌خط در خانه و درباره ما |";
idx = findRow("CL-006");
if (idx >= 0)
  lines[idx] =
    "| CL-006 | خانه + درباره ما | «فعالیت ما بر تأمین و معرفی شفاف این محصولات و کالاهای مرتبط استوار است.» | \"Our work is built on the transparent supply and presentation of these products and related goods.\" | تعهّد فرایندی | اظهار مالک + قواعد پلتفرم (شفافیت داده §۹) | Verified | Approved | Ready | 2026-11-22 | Orchestrator | قابل راستی‌آزمایی با رفتار واقعی سایت (عدم درج داده بی‌مدرک) |";
idx = findRow("CL-003");
if (idx >= 0)
  lines[idx] =
    "| CL-003 | /fa/rfq و /en/rfq (Retired) | «پس از ثبت درخواست استعلام، شماره پیگیری دریافت می‌کنید و می‌توانید وضعیت آن را پیگیری کنید.» | \"After submitting your request, you receive a tracking number and can follow its status.\" | قابلیت پلتفرم | آزمون E2E واقعی (track-code در پایگاه داده) | Verified | Retired | Removed | 2026-11-22 | Orchestrator | چرخش نمایشگاهی D-016: جریان RFQ از UI حذف شد؛ مدل داده برای فعال‌سازی آینده محفوظ است |";
idx = findRow("CL-004");
if (idx >= 0)
  lines[idx] =
    "| CL-004 | جدول مشخصات (Retired → نوع نمایش جدید) | «هر ردیف مشخصه وضعیت خود را نشان می‌دهد (Verified / Pending / Unknown).» | \"Each specification row shows its status (Verified / Pending / Unknown).\" | قابلیت پلتفرم | آزمون QA روی مشخصات کالا (§۹) | Verified | Retired | Removed | 2026-11-22 | Orchestrator | در نمایشگاه: پارامترها به‌صورت chips با «در تماس اعلام می‌شود» — ارزش ادعا در UI جدید حفظ شد |";

fs.writeFileSync(FILE, lines.join("\n"), "utf8");
console.log("claims register updated: CL-003..CL-006");
