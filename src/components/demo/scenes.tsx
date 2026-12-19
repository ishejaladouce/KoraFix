"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  BadgeCheck,
  Check,
  CreditCard,
  Hammer,
  HardHat,
  MapPin,
  Package,
  Star,
  Store,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useT } from "@/i18n/client";
import { formatRwf } from "@/lib/format";

/*
  Small drawings of the real screens, for /demo. They are made with HTML and CSS,
  and the people, numbers and codes in them are invented.
*/

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/** One part of a screen. Parts come in one after the other. */
function In({ at = 0, className = "", children }: { at?: number; className?: string; children?: ReactNode }) {
  return (
    <div className={`demo-in ${className}`} style={delay(at * 220 + 150)}>
      {children}
    </div>
  );
}

const card = "rounded-2xl border border-fg/12 bg-surface p-3.5";
const small = "text-xs leading-snug text-fg/65";

const Title = ({ children }: { children: ReactNode }) => (
  <In className="font-heading text-xl leading-tight font-medium tracking-tight">{children}</In>
);

const Press = ({ children }: { children: ReactNode }) => (
  <div className="demo-tap flex min-h-10 items-center justify-center rounded-full bg-fg px-4 py-2 text-center text-[13px] leading-tight font-medium text-bg">
    {children}
  </div>
);

const Input = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <p className="mb-1.5 text-xs font-medium">{label}</p>
    <div className="flex min-h-10 items-center rounded-xl border border-fg/15 bg-surface px-3 text-[13px]">{children}</div>
  </div>
);

const Chip = ({ on = false, children }: { on?: boolean; children: ReactNode }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs ${on ? "border-fg bg-fg text-bg" : "border-fg/15"}`}
  >
    {on && <Check className="h-3 w-3" strokeWidth={2.5} />}
    {children}
  </span>
);

const Code = ({ value }: { value: string }) => (
  <div className="flex justify-center gap-1.5">
    {[...value].map((digit, index) => (
      <span
        key={index}
        className="demo-in flex h-11 max-w-9 min-w-0 flex-1 items-center justify-center rounded-xl border border-fg/25 bg-surface font-heading text-xl font-semibold tabular-nums"
        style={delay(700 + index * 180)}
      >
        {digit}
      </span>
    ))}
  </div>
);

type RowProps = { icon: LucideIcon; title: ReactNode; note?: ReactNode; end?: ReactNode };

const Row = ({ icon: Icon, title, note, end }: RowProps) => (
  <div className="flex items-center gap-3">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-fg/20">
      <Icon className="h-4 w-4" strokeWidth={1.75} />
    </span>
    <div className="min-w-0 flex-1">
      <p className="text-[13px] leading-snug font-medium">{title}</p>
      {note && <p className={small}>{note}</p>}
    </div>
    {end && <div className="shrink-0 text-right text-xs font-medium">{end}</div>}
  </div>
);

type SuccessProps = { icon?: LucideIcon; title: string; text: string; children: ReactNode };

/** A big tick with one message: "approved", "paid" */
const Success = ({ icon: Icon = Check, title, text, children }: SuccessProps) => (
  <div className="flex h-full flex-col items-center justify-center text-center">
    <In className="flex h-20 w-20 items-center justify-center rounded-full bg-fg text-bg">
      <Icon className="h-9 w-9" strokeWidth={1.75} />
    </In>
    <In at={1} className="mt-5 font-heading text-xl leading-tight font-medium tracking-tight">
      {title}
    </In>
    <In at={2} className="mt-2 max-w-56 text-[13px] leading-relaxed text-fg/70">
      {text}
    </In>
    <In at={3} className="mt-6 w-full">
      {children}
    </In>
  </div>
);

function Steps({ items, done }: { items: string[]; done: number }) {
  return (
    <ol>
      {items.map((item, index) => (
        <li key={item} className="demo-in relative flex gap-3 pb-4 last:pb-0" style={delay(400 + index * 500)}>
          {index < items.length - 1 && <span className="absolute top-6 bottom-0 left-[11px] w-px bg-fg/20" />}
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${index < done ? "bg-fg text-bg" : "border border-fg/30"}`}
          >
            {index < done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
          </span>
          <span className={`pt-0.5 text-[13px] leading-snug ${index < done ? "font-medium" : "text-fg/65"}`}>{item}</span>
        </li>
      ))}
    </ol>
  );
}

// ---------- Customer ----------

export function SignUpScene() {
  const t = useT();
  return (
    <div className="grid gap-4">
      <Title>{t("Create your account")}</Title>
      <In at={1}>
        <Input label={t("Full name")}>Aline Uwase</Input>
      </In>
      <In at={2}>
        <Input label={t("Phone number")}>
          <span className="mr-2 border-r border-fg/15 pr-2 text-fg/65">+250</span>788 000 000
        </Input>
      </In>
      <In at={3}>
        <p className="mb-2 text-xs font-medium">{t("6-digit code")}</p>
        <Code value="482915" />
      </In>
      <In at={6}>
        <Press>{t("Create account")}</Press>
      </In>
    </div>
  );
}

export function BookScene() {
  const t = useT();
  return (
    <div className="grid gap-3.5">
      <Title>{t("What needs fixing?")}</Title>
      <In at={1} className={card}>
        <Row icon={Wrench} title={t("Fix a leaking tap")} note={t("About 1 hour")} end={formatRwf(8000)} />
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          <Chip on>{t("Morning")}</Chip>
          <Chip>{t("Afternoon")}</Chip>
          <Chip>{t("Evening")}</Chip>
        </div>
        <div className="mt-3.5">
          <Press>{t("Book this fix")}</Press>
        </div>
      </In>
      <In at={4} className={card}>
        <Row icon={Hammer} title={t("Is your job bigger?")} />
        <div className="mt-3.5 flex min-h-10 items-center justify-center rounded-full border border-fg/25 px-3 text-center text-[13px] font-medium">
          {t("Get a free quote")}
        </div>
      </In>
    </div>
  );
}

export function PayScene() {
  const t = useT();
  return (
    <div className="grid gap-3.5">
      <Title>{t("Quotes")}</Title>
      <In at={1} className={card}>
        <Row icon={HardHat} title="Jean B." note="★ 4.9" end={formatRwf(45000)} />
        <div className="mt-3">
          <Press>{t("Accept this quote")}</Press>
        </div>
      </In>
      <In at={2} className={`${card} opacity-70`}>
        <Row icon={HardHat} title="Eric N." note="★ 4.6" end={formatRwf(52000)} />
      </In>
      <In at={5} className="rounded-2xl bg-fg p-4 text-bg">
        <p className="text-xs opacity-75">MTN MoMo</p>
        <p className="mt-1 font-heading text-2xl font-medium tracking-tight">{formatRwf(45000)}</p>
        <p className="mt-2 flex gap-1.5 text-xs leading-snug">
          <BadgeCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          {t("Your money is safe with KoFi until the job is done.")}
        </p>
      </In>
    </div>
  );
}

export function CodeScene() {
  const t = useT();
  return (
    <div className="grid gap-5">
      <Title>{t("Your completion code")}</Title>
      <In at={1} className={`${card} py-5`}>
        <Code value="7294" />
        <p className={`${small} mt-4 text-center`}>{t("Share it only when you are happy with the work.")}</p>
      </In>
      <Steps items={[t("Fundi confirmed"), t("In progress"), t("Completed")]} done={3} />
    </div>
  );
}

export function RateScene() {
  const t = useT();
  return (
    <div className="grid gap-5 text-center">
      <Title>{t("How did it go?")}</Title>
      <div className="flex justify-center gap-1.5">
        {[0, 1, 2, 3, 4].map((star) => (
          <span key={star} className="demo-in" style={delay(500 + star * 220)}>
            <Star className="h-8 w-8 fill-current" strokeWidth={1.5} />
          </span>
        ))}
      </div>
      <In at={6} className={`${card} min-h-24 text-left text-[13px] leading-relaxed`}>
        {t("On time, clean work and a fair price. Thank you!")}
      </In>
      <In at={7}>
        <Press>{t("Send review")}</Press>
      </In>
    </div>
  );
}

export function MaterialsScene() {
  const t = useT();
  return (
    <div className="grid gap-4">
      <Title>{t("Track your order")}</Title>
      <In at={1} className={`${card} grid gap-3`}>
        <Row icon={Package} title={t("Interior wall paint")} note={t("20 L bucket")} end="× 2" />
        <Row icon={Package} title={t("PVC water pipe")} note={t("4 lengths")} end="× 1" />
      </In>
      <In at={2} className={card}>
        <Steps items={[t("Order placed"), t("Shop confirmed"), t("On the way"), t("Delivered")]} done={3} />
      </In>
    </div>
  );
}

// ---------- Fundi ----------

export function FundiApplyScene() {
  const t = useT();
  return (
    <div className="grid gap-4">
      <Title>{t("Join as a fundi")}</Title>
      <In at={1}>
        <Input label={t("Full name")}>Jean Bosco</Input>
      </In>
      <In at={2}>
        <p className="mb-2 text-xs font-medium">{t("Your skills")}</p>
        <div className="flex flex-wrap gap-1.5">
          <Chip on>{t("Plumbing")}</Chip>
          <Chip on>{t("Tiling")}</Chip>
          <Chip>{t("Painting")}</Chip>
          <Chip>{t("Electrical")}</Chip>
        </div>
      </In>
      <In at={3}>
        <p className="mb-2 text-xs font-medium">{t("Where you work")}</p>
        <div className="flex flex-wrap gap-1.5">
          <Chip on>Kimironko</Chip>
          <Chip on>Remera</Chip>
          <Chip>Kicukiro</Chip>
        </div>
      </In>
      <In at={4}>
        <Press>{t("Send application")}</Press>
      </In>
    </div>
  );
}

export function FundiApprovedScene() {
  const t = useT();
  return (
    <Success
      icon={BadgeCheck}
      title={t("You are approved!")}
      text={t("Log in with the same phone number to see your job offers.")}
    >
      <div className={`${card} grid gap-2.5 text-left`}>
        {[t("ID checked"), t("Skills checked")].map((item) => (
          <p key={item} className="flex items-center gap-2.5 text-[13px] font-medium">
            <Check className="h-4 w-4" strokeWidth={2} />
            {item}
          </p>
        ))}
      </div>
    </Success>
  );
}

export function OffersScene() {
  const t = useT();
  return (
    <div className="grid gap-3.5">
      <Title>{t("Job offers")}</Title>
      <In at={1} className={card}>
        <Row icon={Wrench} title={t("Fix a leaking tap")} note={`Remera · ${t("Morning")}`} end={formatRwf(8000)} />
        <div className="mt-3">
          <Press>{t("Accept job")}</Press>
        </div>
      </In>
      <In at={3} className={card}>
        <Row icon={Wrench} title={t("New pipes for a bathroom")} note={`Kimironko · ${t("Afternoon")}`} />
        <p className={`${small} mt-3`}>{t("The customer wants a quote")}</p>
      </In>
    </div>
  );
}

export function SendQuoteScene() {
  const t = useT();
  return (
    <div className="grid gap-4">
      <Title>{t("New pipes for a bathroom")}</Title>
      <In at={1}>
        <Input label={t("Your price for the work (RWF)")}>45,000</Input>
      </In>
      <In at={2}>
        <Input label={t("Days needed")}>2</Input>
      </In>
      <In at={3}>
        <Input label={t("Message to the customer")}>
          <span className="py-2 leading-snug">{t("I will replace all the pipes and test for leaks.")}</span>
        </Input>
      </In>
      <In at={4}>
        <Press>{t("Send quote")}</Press>
      </In>
    </div>
  );
}

export function FinishScene() {
  const t = useT();
  return (
    <div className="grid gap-5">
      <Title>{t("Type the customer's 4-digit code")}</Title>
      <In at={1} className={card}>
        <Row icon={Wrench} title={t("New pipes for a bathroom")} note="Kimironko" />
      </In>
      <Code value="7294" />
      <In at={6}>
        <Press>{t("Finish job")}</Press>
      </In>
    </div>
  );
}

export function PaidScene() {
  const t = useT();
  return (
    <Success title={t("The money is on its way to you")} text={t("KoFi pays you after every finished job.")}>
      <div className="rounded-2xl bg-fg p-4 text-left text-bg">
        <p className="text-xs opacity-75">{t("You receive")}</p>
        <p className="mt-1 font-heading text-2xl font-medium tracking-tight">{formatRwf(45000)}</p>
        <p className="mt-1 text-xs opacity-75">MTN MoMo</p>
      </div>
    </Success>
  );
}

// ---------- Shop ----------

export function ShopApplyScene() {
  const t = useT();
  return (
    <div className="grid gap-4">
      <Title>{t("Become a partner")}</Title>
      <In at={1}>
        <Input label={t("Shop name")}>Kigali Hardware</Input>
      </In>
      <In at={2}>
        <Input label={t("Street address")}>
          <MapPin className="mr-2 h-4 w-4 shrink-0" strokeWidth={1.75} />
          KG 11 Ave
        </Input>
      </In>
      <In at={3}>
        <p className="mb-2 text-xs font-medium">{t("Where you deliver")}</p>
        <div className="flex flex-wrap gap-1.5">
          <Chip on>Remera</Chip>
          <Chip on>Gikondo</Chip>
          <Chip on>Kacyiru</Chip>
        </div>
      </In>
      <In at={4}>
        <Press>{t("Send application")}</Press>
      </In>
    </div>
  );
}

export function ShopApprovedScene() {
  const t = useT();
  return (
    <Success
      icon={Store}
      title={t("Your shop is approved!")}
      text={t("Log in with the same phone number to add your products.")}
    >
      <Press>{t("Add my first product")}</Press>
    </Success>
  );
}

export function ProductsScene() {
  const t = useT();
  return (
    <div className="grid gap-3">
      <Title>{t("My products")}</Title>
      <In at={1} className={card}>
        <Row icon={Package} title={t("Cement")} note={t("50 kg bag")} end={formatRwf(14500)} />
      </In>
      <In at={2} className={card}>
        <Row icon={Package} title={t("Interior wall paint")} note={t("20 L bucket")} end={formatRwf(38000)} />
      </In>
      <In at={3} className={card}>
        <Row icon={Package} title={t("PVC water pipe")} note={t("4 lengths")} end={formatRwf(12000)} />
      </In>
      <In at={4}>
        <Press>{t("Add a product")}</Press>
      </In>
    </div>
  );
}

export function ConfirmOrderScene() {
  const t = useT();
  return (
    <div className="grid gap-3.5">
      <Title>{t("New order")}</Title>
      <In at={1} className={`${card} grid gap-3`}>
        <Row icon={Package} title={t("Cement")} note={t("50 kg bag")} end="× 4" />
        <Row icon={MapPin} title="Remera" note={t("Morning")} />
        <p className="flex justify-between gap-3 border-t border-fg/10 pt-3 text-[13px] font-medium">
          {t("Total")}
          <span>{formatRwf(60000)}</span>
        </p>
      </In>
      <In at={2} className="flex items-center gap-2 text-xs leading-snug text-fg/70">
        <BadgeCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} />
        {t("Paid. KoFi holds the money for you.")}
      </In>
      <In at={4}>
        <Press>{t("Confirm order")}</Press>
      </In>
    </div>
  );
}

export function DeliverScene() {
  const t = useT();
  return (
    <div className="grid gap-5">
      <Title>{t("Type the customer's 4-digit code")}</Title>
      <In at={1} className={card}>
        <Row icon={Truck} title={t("Out for delivery")} note="Remera" end={formatRwf(60000)} />
      </In>
      <Code value="3158" />
      <In at={6} className="rounded-2xl bg-fg p-4 text-center text-[13px] leading-snug font-medium text-bg">
        {t("Delivered! The order is complete.")}
      </In>
    </div>
  );
}

// ---------- Admin ----------

const SmallButton = ({ children, tap = false }: { children: ReactNode; tap?: boolean }) => (
  <span
    className={`inline-flex min-h-8 items-center rounded-full bg-fg px-3 text-xs font-medium text-bg ${tap ? "demo-tap" : ""}`}
  >
    {children}
  </span>
);

export function ApproveScene() {
  const t = useT();
  return (
    <div className="grid gap-3">
      <Title>{t("Waiting for you")}</Title>
      <In at={1} className={card}>
        <Row icon={HardHat} title="Jean Bosco" note={t("Plumbing")} end={<SmallButton tap>{t("Approve")}</SmallButton>} />
      </In>
      <In at={2} className={card}>
        <Row icon={Store} title="Kigali Hardware" note="Remera" end={<SmallButton>{t("Approve")}</SmallButton>} />
      </In>
      <In at={3} className={card}>
        <Row icon={HardHat} title="Claudine M." note={t("Painting")} end={<SmallButton>{t("Approve")}</SmallButton>} />
      </In>
    </div>
  );
}

export function ServicesScene() {
  const t = useT();
  return (
    <div className="grid gap-3">
      <Title>{t("Services")}</Title>
      <In at={1} className={card}>
        <Row icon={Wrench} title={t("Fix a leaking tap")} note={t("Plumbing")} end={formatRwf(8000)} />
      </In>
      <In at={2} className={card}>
        <Row icon={Hammer} title={t("Repaint the living room")} note={t("Painting")} end={formatRwf(60000)} />
      </In>
      <In at={4} className="pt-2">
        <Press>{t("Add a service")}</Press>
      </In>
    </div>
  );
}

export function WatchScene() {
  const t = useT();
  return (
    <div className="grid gap-4">
      <Title>{t("Overview")}</Title>
      <div className="grid grid-cols-3 gap-2">
        {[
          [t("Jobs"), "24"],
          [t("Orders"), "11"],
          [t("Payments"), "31"],
        ].map(([label, value], index) => (
          <In
            key={label}
            at={index + 1}
            className={`rounded-2xl p-3 ${index === 0 ? "bg-fg text-bg" : "border border-fg/12 bg-surface"}`}
          >
            <p className="truncate text-[11px] opacity-75">{label}</p>
            <p className="mt-3 font-heading text-xl font-medium">{value}</p>
          </In>
        ))}
      </div>
      <In at={4} className={card}>
        <div className="flex h-28 items-end gap-2">
          {[35, 50, 42, 64, 58, 80, 100].map((height, index) => (
            <span
              key={index}
              className="demo-in flex-1 rounded-t bg-fg/80"
              style={{ height: `${height}%`, ...delay(1000 + index * 120) }}
            />
          ))}
        </div>
      </In>
    </div>
  );
}

export function ReleaseScene() {
  const t = useT();
  return (
    <div className="grid gap-3">
      <Title>{t("Payments")}</Title>
      <In at={1} className={card}>
        <Row
          icon={CreditCard}
          title={formatRwf(45000)}
          note={t("Jean B. · code confirmed")}
          end={<SmallButton tap>{t("Send payout")}</SmallButton>}
        />
      </In>
      <In at={2} className={card}>
        <Row icon={CreditCard} title={formatRwf(60000)} note="Kigali Hardware" end={t("Paid out")} />
      </In>
      <In at={3} className={card}>
        <Row icon={CreditCard} title={formatRwf(8000)} note="Eric N." end={t("Held by KoFi")} />
      </In>
    </div>
  );
}
