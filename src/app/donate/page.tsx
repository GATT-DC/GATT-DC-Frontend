import type { Metadata } from "next";
import type { ReactNode } from "react";
import Footer from "@/components/layout/Footer";
import MemberHeader from "@/components/member/MemberHeader";
import { formatMoney } from "@/lib/format";
import { getLandingContent } from "@/lib/landing";
import { getMyProfile, getSessionUser } from "@/lib/session";
import { CONTACT_EMAIL, SPONSOR_TIERS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Donate — GATT DC",
  description: "Support GATT DC's educational, networking and career programs for LGBTQ+ and allied professionals in international trade.",
};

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

// Pagina de donaciones (publica). Solo GoFundMe: el link de la campaña del
// año lo cambia un admin en Landing content. Las donaciones no se registran
// solas: el equipo las agrega al perfil del miembro.
export default async function DonatePage() {
  const user = await getSessionUser();
  const [profile, content] = await Promise.all([
    user ? getMyProfile().catch(() => null) : null,
    getLandingContent().catch(() => null),
  ]);
  const name = user ? (profile ? `${profile.firstName} ${profile.lastName}` : user.name) : null;
  const progress = Math.min(100, Math.max(0, content?.fundraiser.progress ?? 50));
  const gofundmeUrl = content?.fundraiser.url ?? null;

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
            <p className="font-ui text-[16px] font-light text-verde">Recommended</p>
            <h2 className="font-heading mt-1 text-[clamp(26px,8cqw,40px)] font-normal leading-none text-texto">
              Donate on
              <span className="font-script block text-[1.1em] leading-[1.15]">GoFundMe</span>
            </h2>
            <p className="mt-3 font-serif text-[16px] font-light leading-snug text-texto/85">
              Our main fundraiser. Every contribution helps us reach our next funding milestone.
            </p>
            {gofundmeUrl ? (
              <a
                href={gofundmeUrl}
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

        {/* Patrocinio. */}
        <section aria-labelledby="tiers-title" className="mt-16 border-t border-texto/15 pt-14">
          <h2 id="tiers-title" className="font-heading text-[24px] font-normal text-texto lg:text-[26px]">
            GATT DC welcomes interest in sponsoring our organization.
          </h2>
          <p className="mt-2 font-serif text-[17px] font-light leading-[1.4] text-texto">
            Donations to GATT DC go toward supporting our mission of providing educational, networking, and career advancement
            opportunities to LGBTQ+ and allied professionals in international trade and development.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SPONSOR_TIERS.map((tier) => (
              <li key={tier.name} className="flex items-center gap-3 rounded-md bg-superficie px-4 py-4">
                <span className="font-heading shrink-0 text-[20px]" style={{ color: tier.color }}>
                  {tier.name}
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="font-heading block text-[17px] text-texto">{formatMoney(tier.amount).replace(".00", "")}</span>
                  <span className="block font-serif text-[16px] font-light text-texto">Annual Contribution</span>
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
            <p>All donations to GATT DC are tax-deductible.</p>
          </div>
        </section>

        <div className="mt-12 space-y-2 border-t border-texto/15 pt-8 font-serif font-light text-[16px] leading-relaxed text-texto/65">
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
