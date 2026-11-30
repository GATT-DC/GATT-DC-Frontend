import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import Footer from "@/components/layout/Footer";
import MemberHeader from "@/components/member/MemberHeader";
import { formatMoney } from "@/lib/format";
import { getLandingContent } from "@/lib/landing";
import { getMyProfile, getSessionUser } from "@/lib/session";
import { CONTACT_EMAIL, GOFUNDME_URL, SPONSOR_TIERS, STRIPE_DONATION_URL, paypalDonateUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Donate — GATT DC",
  description: "Support GATT DC's educational, networking and career programs for LGBTQ+ and allied professionals in international trade.",
};

// Logos de "Ways to make a Donation" (public/images/donate). Van en gris,
// como en el diseño; en modo oscuro se aclaran.
const PAYMENT_LOGOS = [
  { file: "gofundme.png", name: "GoFundMe", width: 467 },
  { file: "paypal-wordmark.png", name: "PayPal", width: 596 },
  { file: "mastercard.png", name: "Mastercard", width: 261 },
  { file: "visa.png", name: "Visa", width: 497 },
  { file: "apple-pay.png", name: "Apple Pay", width: 391 },
  { file: "amex.png", name: "American Express", width: 584 },
];

// Geometria del anillo de GoFundMe (unidades del viewBox).
const SIZE = 400;
const CENTER = SIZE / 2;
const RADIUS = 168;
const STROKE = 34;

// Anillo con el avance de la recaudacion (el mismo de la landing) y, en el
// centro, la invitacion a donar en GoFundMe.
function FundraiserRing({ progress, children }: { progress: number; children: ReactNode }) {
  return (
    <div className="@container relative mx-auto aspect-square w-full max-w-[460px]">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 h-full w-full" role="img" aria-label={`Fundraising progress: ${progress}% of the goal`}>
        <defs>
          <linearGradient id="donate-fill" gradientUnits="userSpaceOnUse" x1={CENTER + RADIUS} y1={CENTER} x2={CENTER - RADIUS} y2={CENTER}>
            <stop offset="0%" stopColor="#bbff00" />
            <stop offset="100%" stopColor="#4fd400" />
          </linearGradient>
          <filter id="donate-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="9" floodOpacity="0.18" />
          </filter>
        </defs>
        <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="var(--color-superficie)" strokeWidth={STROKE} />
        <circle cx={CENTER} cy={CENTER} r={RADIUS - STROKE / 2} fill="var(--color-fondo)" filter="url(#donate-shadow)" />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="url(#donate-fill)"
          strokeWidth={STROKE}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${progress} 100`}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-[18%] text-center">{children}</div>
    </div>
  );
}

function Soon() {
  return <p className="mt-2 text-center font-ui text-[16px] text-texto/55">Link coming soon</p>;
}

// Boton de pago: enlace si ya hay link; si no, el mismo boton apagado.
function PayButton({ href, className, children }: { href: string | null; className: string; children: ReactNode }) {
  const base = `flex w-full items-center justify-center gap-2 rounded-full py-2.5 font-ui text-[16px] font-medium ${className}`;
  if (!href) {
    return (
      <>
        <span aria-disabled="true" className={`${base} cursor-not-allowed opacity-50`}>
          {children}
        </span>
        <Soon />
      </>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${base} transition-[filter] hover:brightness-95`}>
      {children}
    </a>
  );
}

function CardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" aria-hidden="true">
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3 10h18" />
    </svg>
  );
}

// Pagina de donaciones (publica). GoFundMe es la principal; PayPal y la
// tarjeta (Stripe) son alternativas. Por ahora las donaciones no se
// registran solas: el equipo las agrega al perfil del miembro.
export default async function DonatePage() {
  const user = await getSessionUser();
  const [profile, content] = await Promise.all([
    user ? getMyProfile().catch(() => null) : null,
    getLandingContent().catch(() => null),
  ]);
  const name = user ? (profile ? `${profile.firstName} ${profile.lastName}` : user.name) : null;
  const progress = Math.min(100, Math.max(0, content?.fundraiser.progress ?? 50));

  return (
    <div className="min-h-svh bg-fondo">
      <MemberHeader name={name} signInNext="/donate">
        <div className="h-10 sm:h-14" />
      </MemberHeader>

      <main className="member-area mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        {/* Titulo y GoFundMe. */}
        <section className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h1 className="font-heading text-[44px] font-normal leading-none text-texto sm:text-[60px]">
              Donate to Our
              <span className="font-script block text-[1.25em] leading-[1.1]">Community</span>
            </h1>
            <p className="mt-6 max-w-[520px] font-serif text-[17px] font-light leading-[1.4] text-texto lg:text-[18px]">
              Donations to GATT DC go toward supporting our mission of providing educational, networking, and career advancement
              opportunities to LGBTQ+ and allied professionals in international trade and development.
            </p>
          </div>

          <FundraiserRing progress={progress}>
            <p className="font-ui text-[16px] text-verde">Recommended</p>
            <h2 className="font-heading mt-1 text-[clamp(26px,8cqw,40px)] font-normal leading-none text-texto">
              Donate On
              <span className="font-script block text-[1.1em] leading-[1.15]">Go fund me</span>
            </h2>
            <p className="mt-3 font-serif text-[16px] font-light leading-snug text-texto/85">
              Our main fundraiser. Every contribution helps us reach our next funding milestone.
            </p>
            {GOFUNDME_URL ? (
              <a
                href={GOFUNDME_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 rounded-full bg-gradient-to-b from-[#bbff00] to-[#4fd400] px-6 py-2 font-ui text-[16px] font-medium text-[#102000] transition-[filter] hover:brightness-110"
              >
                Donate Now
              </a>
            ) : (
              <span className="mt-4 cursor-not-allowed rounded-full bg-gradient-to-b from-[#bbff00] to-[#4fd400] px-6 py-2 font-ui text-[16px] font-medium text-[#102000] opacity-50" title="The link will be added soon">
                Donate Now
              </span>
            )}
          </FundraiserRing>
        </section>

        {/* Medios de pago. */}
        <section aria-labelledby="ways-title" className="mt-16 text-center">
          <h2 id="ways-title" className="font-ui text-[16px] text-texto/80">
            Ways to make a Donation
          </h2>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            {PAYMENT_LOGOS.map((logo) => (
              <li key={logo.file}>
                <Image
                  src={`/images/donate/${logo.file}`}
                  alt={logo.name}
                  width={logo.width}
                  height={160}
                  className="h-6 w-auto opacity-60 grayscale dark:opacity-75 dark:invert"
                />
              </li>
            ))}
          </ul>
        </section>

        {/* Alternativas a GoFundMe. */}
        <section aria-labelledby="other-title" className="mt-14 grid items-center gap-6 border-t border-texto/15 pt-14 lg:grid-cols-[minmax(0,0.8fr)_1fr_1fr]">
          <h2 id="other-title" className="font-heading text-[28px] font-normal text-texto">
            Other ways to <span className="font-script text-[1.25em]">Donate</span>
          </h2>

          <div className="rounded-[18px] bg-superficie p-5">
            <div className="flex items-center gap-4">
              <Image src="/images/donate/paypal-mark.png" alt="" width={135} height={160} className="h-10 w-auto shrink-0" />
              <div>
                <h3 className="font-heading text-[20px] font-normal leading-tight text-texto">Donation with Paypal</h3>
                <p className="font-serif text-[16px] font-light text-texto/75">Choose your donation amount on PayPal.</p>
              </div>
            </div>
            <div className="mt-4">
              <PayButton href={paypalDonateUrl()} className="bg-[#ffc439]">
                <Image src="/images/donate/paypal-wordmark.png" alt="PayPal" width={596} height={160} className="h-[18px] w-auto" />
              </PayButton>
            </div>
          </div>

          <div className="rounded-[18px] bg-superficie p-5">
            <div className="flex items-center gap-4">
              <span className="flex w-12 shrink-0 flex-col items-center gap-1">
                <Image src="/images/donate/mastercard.png" alt="Mastercard" width={261} height={160} className="h-6 w-auto" />
                <Image src="/images/donate/visa.png" alt="Visa" width={497} height={160} className="h-3.5 w-auto dark:brightness-[1.8]" />
              </span>
              <div>
                <h3 className="font-heading text-[20px] font-normal leading-tight text-texto">Credit or Debit Card</h3>
                <p className="font-serif text-[16px] font-light text-texto/75">Apple Pay and Google Pay also accepted.</p>
              </div>
            </div>
            <div className="mt-4">
              <PayButton href={STRIPE_DONATION_URL} className="bg-[#2b2b2b] text-white dark:bg-white dark:text-[#141414]">
                Donation Credit or Debit Card
                <CardIcon />
              </PayButton>
            </div>
          </div>
        </section>

        {/* Patrocinio. */}
        <section aria-labelledby="tiers-title" className="mt-16">
          <h2 id="tiers-title" className="font-heading text-[24px] font-normal text-texto lg:text-[26px]">
            GATT DC Welcomes interest in sponsoring our organization.
          </h2>
          <p className="mt-2 font-serif text-[17px] font-light leading-[1.4] text-texto">
            Donations to GATT DC go toward supporting our mission of providing educational, networking, and career advancement
            opportunities to LGBTQ+ and allied professionals in international trade and development.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SPONSOR_TIERS.map((tier) => (
              <li key={tier.name} className="flex items-center gap-4 rounded-md bg-superficie px-5 py-4">
                <span className="font-heading min-w-[5.5rem] shrink-0 text-[20px]" style={{ color: tier.color }}>
                  {tier.name}
                </span>
                <span className="leading-tight">
                  <span className="font-heading block text-[17px] text-texto">{formatMoney(tier.amount).replace(".00", "")}</span>
                  <span className="block whitespace-nowrap font-serif text-[16px] font-light text-texto">Annual Contribution</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-10 space-y-5 font-serif text-[17px] font-light leading-[1.4] text-texto">
            <p>
              All sponsors will be recognized on the GATT DC website, in all email correspondence, and in certain social media (e.g.,
              Facebook, LinkedIn) communications. All sponsors will also obtain access to certain GATT DC programs (both in-person and
              virtual) and receive a gift from GATT DC in recognition of the donation.
            </p>
            <p>All donations to GATT DC are tax deductible.</p>
          </div>
        </section>

        <div className="mt-12 space-y-2 border-t border-texto/15 pt-8 font-serif text-[16px] leading-relaxed text-texto/65">
          <p>
            {user
              ? "Use the same email as your GATT DC account when you donate, so we can add the donation to your member profile."
              : "If you're a member, use the same email as your GATT DC account when you donate, so we can add the donation to your profile."}{" "}
            Donations are recorded by our team, so they may take a few days to show up.
          </p>
          <p>
            Questions about donations or sponsorship? Write to{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2 hover:text-texto">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
