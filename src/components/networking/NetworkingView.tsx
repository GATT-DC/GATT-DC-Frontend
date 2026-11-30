"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import MemberProfilePanel from "@/components/networking/MemberProfilePanel";
import MemberAvatar from "@/components/networking/MemberAvatar";
import type { NetworkMember } from "@/lib/api";

type Filter = "new" | "reconnect" | "field";

// Las tres tarjetas de arriba: cada una filtra el directorio.
const FILTERS: {
  id: Filter;
  title: ReactNode;
  description: string;
  color: string;
  matches: (member: NetworkMember) => boolean;
}[] = [
  {
    id: "new",
    title: (
      <>
        Meet New <span className="font-script text-[1.25em]">People</span>
      </>
    ),
    description: "Connect with members who recently joined GATT DC.",
    color: "var(--color-rojo)",
    matches: (m) => m.isNew,
  },
  {
    id: "reconnect",
    title: (
      <>
        Reconnect After an <span className="font-script text-[1.25em]">Event</span>
      </>
    ),
    description: "Find people you met at an event and keep the conversation going.",
    color: "var(--color-verde)",
    matches: (m) => m.sharedEvents > 0,
  },
  {
    id: "field",
    title: (
      <>
        Find People in Your <span className="font-script text-[1.25em]">Field</span>
      </>
    ),
    description: "Members who share your areas of expertise.",
    color: "var(--color-naranja)",
    matches: (m) => m.sharedAreas.length > 0,
  },
];

// Texto comparable: sin mayusculas ni tildes.
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

function searchText(m: NetworkMember) {
  return plain([m.firstName, m.lastName, m.organization, m.position, m.location ?? "", ...m.expertiseAreas].join(" "));
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function FilterCard({
  filter,
  members,
  active,
  onToggle,
  tilt,
}: {
  filter: (typeof FILTERS)[number];
  members: NetworkMember[];
  active: boolean;
  onToggle: () => void;
  tilt: string;
}) {
  const preview = members.slice(0, 3);
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={`group flex w-full flex-col rounded-[14px] bg-white p-2.5 text-left shadow-[0_6px_18px_rgba(0,0,0,0.18)] transition-transform duration-300 hover:-translate-y-1 hover:rotate-0 dark:bg-superficie ${tilt} ${
        active ? "ring-[3px] ring-primario" : "ring-1 ring-black/5 dark:ring-white/10"
      }`}
    >
      <span className="flex h-[88px] items-center justify-center rounded-[9px] bg-texto/[0.08]">
        <span className="flex -space-x-2.5">
          {preview.length > 0
            ? preview.map((m) => (
                <MemberAvatar key={m.id} member={m} size="sm" ring color={filter.color} />
              ))
            : [0, 1, 2].map((i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="h-10 w-10 rounded-full border-2 border-white opacity-50 dark:border-superficie"
                  style={{ background: filter.color }}
                />
              ))}
        </span>
      </span>
      <span className="font-heading mt-3 block px-1 text-[17px] leading-tight text-texto">{filter.title}</span>
      <span className="mt-1.5 block px-1 pb-1 font-serif text-[16px] font-light leading-snug text-texto/75">
        {filter.description}
      </span>
      <span className="mt-auto block px-1 pb-1 pt-2 font-ui text-[16px] text-texto/55">
        {members.length === 1 ? "1 member" : `${members.length} members`}
      </span>
    </button>
  );
}

// Directorio de Networking: busqueda por nombre, organizacion o area de
// experiencia, filtros rapidos y el perfil de cada miembro en un panel.
export default function NetworkingView({ members, myAreas }: { members: NetworkMember[]; myAreas: string[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter | null>(null);
  const [selected, setSelected] = useState<NetworkMember | null>(null);

  const indexed = useMemo(() => members.map((m) => ({ member: m, text: searchText(m) })), [members]);
  const byFilter = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f.id, members.filter(f.matches)])) as Record<Filter, NetworkMember[]>,
    [members],
  );

  const words = plain(query).split(/\s+/).filter(Boolean);
  const active = FILTERS.find((f) => f.id === filter);
  const results = indexed
    .filter(({ member, text }) => (!active || active.matches(member)) && words.every((w) => text.includes(w)))
    .map(({ member }) => member);

  let empty: ReactNode = "No members match your search.";
  if (members.length === 0) empty = "No members have joined the directory yet.";
  else if (filter === "field" && myAreas.length === 0)
    empty = (
      <>
        Add your areas of expertise in{" "}
        <Link href="/profile#expertise" className="text-primario hover:underline">
          My profile
        </Link>{" "}
        to find people in your field.
      </>
    );
  else if (filter === "reconnect" && !words.length) empty = "You don't share any events with other members yet.";

  return (
    <div className="mx-auto max-w-[1000px]">
      <div className="text-center">
        <h1 className="font-heading text-[40px] font-normal leading-none text-texto sm:text-[56px]">
          Meet the GATT DC
          <span className="font-script block text-[1.2em] leading-[1.1]">Network</span>
        </h1>
        <p className="mt-3 font-serif text-[16px] text-texto/80 sm:text-[17px]">
          Search members by name, organization or area of expertise
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-[720px] grid-cols-1 gap-5 sm:grid-cols-3">
        {FILTERS.map((f, i) => (
          <FilterCard
            key={f.id}
            filter={f}
            members={byFilter[f.id]}
            active={filter === f.id}
            onToggle={() => setFilter((current) => (current === f.id ? null : f.id))}
            tilt={["sm:-rotate-2", "sm:rotate-1", "sm:rotate-2"][i]}
          />
        ))}
      </div>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative mx-auto mt-10 max-w-[720px]">
        <label htmlFor="network-search" className="sr-only">
          Search members
        </label>
        <input
          id="network-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value.slice(0, 100))}
          placeholder="Search by name, organization, or area of expertise"
          className="h-12 w-full rounded-full border border-texto/15 bg-texto/[0.05] pl-5 pr-14 font-ui text-[16px] text-texto outline-none placeholder:text-texto/45 focus:border-primario"
        />
        <span aria-hidden="true" className="absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-primario text-white">
          <SearchIcon />
        </span>
      </form>

      <section aria-labelledby="network-results" className="mt-12 border-t border-texto/15 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="network-results" className="font-heading text-[28px] font-normal leading-none text-texto">
              Search Results
            </h2>
            <p className="mt-1 font-serif text-[16px] text-texto/65" aria-live="polite">
              ({results.length} Found)
            </p>
          </div>
          {(filter || query) && (
            <button
              type="button"
              onClick={() => {
                setFilter(null);
                setQuery("");
              }}
              className="font-ui text-[16px] text-primario hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <p className="mt-6 rounded-[18px] bg-superficie p-6 font-serif text-[16px] text-texto/70">{empty}</p>
        ) : (
          <ul className="mt-4">
            {results.map((m) => (
              <li key={m.id} className="flex items-center gap-4 border-b border-texto/15 py-4">
                <MemberAvatar member={m} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-[18px] leading-tight text-texto">
                    {m.firstName} {m.lastName}
                  </p>
                  <p className="mt-0.5 truncate font-ui text-[16px] text-texto/60">
                    {[m.position, m.organization].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(m)}
                  className="shrink-0 rounded-full bg-[#1f1f1f] px-5 py-2 font-ui text-[16px] text-white transition-opacity hover:opacity-85 dark:bg-white dark:text-[#141414]"
                >
                  View Profile
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-16 text-center font-ui text-[16px] text-texto/55">
        Members-only directory · Profiles are visible to GATT DC members
      </p>

      {selected && <MemberProfilePanel member={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
