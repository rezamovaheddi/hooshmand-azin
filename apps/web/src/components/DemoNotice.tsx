import { ui, type Locale } from "@/lib/i18n";

// DEMO notice bar (§9.4) — thin single-line notice per page top.
export default function DemoNotice({ locale }: { locale: Locale }) {
  const l = locale;
  return (
    <p className="rounded-lg border border-line bg-page px-4 py-2 text-sm text-muted">
      <span aria-hidden="true">⚠ </span>
      {ui.demoNotice[l]}
    </p>
  );
}
