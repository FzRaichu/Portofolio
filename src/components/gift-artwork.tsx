/** Original static vector artwork; no recipient information or private content. */
export function GiftArtwork({ kind }: { kind: "devil" | "annabel" }) {
  return (
    <svg role="img" aria-label={kind === "devil" ? "A mischievous little devil" : "An eerie porcelain doll"}
      viewBox="0 0 400 480" className="relative w-full max-w-sm drop-shadow-[0_0_65px_#b9774930]">
      <defs>
        <radialGradient id="gift-glow"><stop stopColor="#b97749" stopOpacity=".19" /><stop offset="1" stopColor="#b97749" stopOpacity="0" /></radialGradient>
        <linearGradient id="gift-red" x2=".8" y2="1"><stop stopColor="#d47560" /><stop offset="1" stopColor="#682b35" /></linearGradient>
        <linearGradient id="gift-ivory" x2="1" y2="1"><stop stopColor="#f0ddbc" /><stop offset="1" stopColor="#9f8170" /></linearGradient>
      </defs>
      <circle cx="200" cy="235" r="195" fill="url(#gift-glow)" />
      <ellipse cx="200" cy="433" rx="103" ry="13" fill="#000" opacity=".3" />
      {kind === "devil" ? <g stroke="#552732" strokeWidth="3" strokeLinejoin="round">
        <path d="M248 359C355 390 359 291 320 306" fill="none" stroke="#b45751" strokeWidth="13" />
        <path d="m315 312 4-37 26 28Z" fill="#c16a59" />
        <path d="M126 178Q66 152 94 72q10 48 59 45M274 178q60-26 32-106-10 48-59 45" fill="url(#gift-ivory)" />
        <path d="M146 284Q105 336 125 410q20 27 42 0l13-40h40l13 40q22 27 42 0 20-74-21-126" fill="url(#gift-red)" />
        <path d="M131 317q-48 8-40 54M269 317q31 4 35 25" fill="none" stroke="#ae5550" strokeWidth="20" strokeLinecap="round" />
        <path d="M105 190q0-78 95-78t95 78q0 106-95 118-95-12-95-118" fill="url(#gift-red)" />
        <path d="m132 208 43 13-35 12Zm136 0-43 13 35 12Z" fill="#f7d49a" />
        <path d="M153 258q47 37 94-4-47 13-94 4" fill="#3a202b" />
        <path d="m166 264 6 14 8-12m42-3 7 12 6-17" fill="#f4dfbd" stroke="none" />
        <path d="M183 306q17 13 34 0" fill="none" stroke="#e4a27b" />
      </g> : <g stroke="#60443c" strokeWidth="2" strokeLinejoin="round">
        <path d="M131 172q-33-82 69-87 102 5 69 87l13 130H118Z" fill="#623728" />
        <path d="M157 267 122 314 97 408q103 42 206 0l-25-94-35-47Z" fill="url(#gift-ivory)" />
        <path d="m153 277-35 36-31 68 23 9 47-62m90-51 35 36 31 68-23 9-47-62" fill="#d6c3a5" />
        <path d="M179 407v26h-30v-28m72 2v26h30v-28" fill="#785849" />
        <path d="M132 165q0-60 68-60t68 60v41q0 70-68 78-68-8-68-78Z" fill="url(#gift-ivory)" />
        <path d="M133 163q26-18 29-42 25 37 107 46-5-67-69-65-67-1-67 61" fill="#764532" />
        <path d="M135 180q-32 19-11 52-26 19-4 48l-12 28m157-128q32 19 11 52 26 19 4 48l12 28" fill="none" stroke="#764532" strokeWidth="18" />
        <path d="m115 262-24-12 1 29 25-7 22 14 2-29Zm170 0 24-12-1 29-25-7-22 14-2-29Z" fill="#8f3441" />
        <ellipse cx="165" cy="201" rx="19" ry="14" fill="#e4d4b7" /><ellipse cx="235" cy="201" rx="19" ry="14" fill="#e4d4b7" />
        <circle cx="167" cy="201" r="10" fill="#7b7967" /><circle cx="233" cy="201" r="10" fill="#7b7967" />
        <circle cx="168" cy="201" r="5" fill="#201e20" /><circle cx="232" cy="201" r="5" fill="#201e20" />
        <path d="m145 183 38 6m34 0 38-6M180 247q20-9 40 0-20 13-40 0" fill="#8d4143" />
        <path d="m205 123-10 23 15 12-8 23m-63 44 11 11-7 16" fill="none" stroke="#947567" strokeWidth="1" />
        <path d="M137 324h126v20H137Z" fill="#8f3441" />
        <path d="m200 334-25-14v28Zm0 0 25-14v28Z" fill="#b25452" />
        <path d="m154 356-14 48m106-48 14 48m-60-48v58" fill="none" stroke="#b9a58c" />
      </g>}
    </svg>
  );
}
