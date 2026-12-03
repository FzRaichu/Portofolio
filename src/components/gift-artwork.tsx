/** Original static vector artwork; no recipient information or private content. */
export function GiftArtwork({ kind }: { kind: "devil" | "annabel" | "santa" | "clown" }) {
  const labels = {
    devil: "A mischievous little devil", annabel: "An eerie porcelain doll",
    santa: "A cheerful Santa Claus", clown: "A playful circus clown",
  };
  return (
    <svg role="img" aria-label={labels[kind]}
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
      </g> : kind === "santa" ? <g stroke="#60443c" strokeWidth="2" strokeLinejoin="round">
        <path d="M150 390v40h-37q-8-22 16-23v-17m121 0v40h37q8-22-16-23v-17" fill="#302b2c" />
        <path d="M142 273q-37 28-36 115 94 40 188 0 1-87-36-115" fill="url(#gift-red)" />
        <path d="M112 376q88 24 176 0v22q-88 25-176 0Z" fill="#eddfc9" />
        <path d="m145 289-35 12-30 56 24 12 42-52m109-28 35 12 30 56-24 12-42-52" fill="url(#gift-red)" />
        <path d="m81 350 25 11-7 17-25-11m245-17-25 11 7 17 25-11" fill="#eddfc9" />
        <ellipse cx="82" cy="378" rx="16" ry="20" fill="#b58c6b" /><ellipse cx="318" cy="378" rx="16" ry="20" fill="#b58c6b" />
        <path d="M109 345h182v24H109Z" fill="#302b2c" /><rect x="181" y="341" width="38" height="32" rx="4" fill="#d4b074" /><rect x="190" y="349" width="20" height="16" rx="1" fill="#302b2c" />
        <path d="M128 185q0-69 72-69t72 69v43q-4 69-72 78-68-9-72-78Z" fill="#eddfc9" />
        <ellipse cx="200" cy="203" rx="62" ry="58" fill="#d5a17f" />
        <path d="M135 221q7 85 65 104 58-19 65-104l-38 22h-54Z" fill="#f1e5d0" />
        <path d="M126 158q-2-71 79-85 73-10 84 48l-28 11q-14-35-39-21l39 45Z" fill="url(#gift-red)" />
        <rect x="122" y="145" width="156" height="29" rx="14" fill="#f1e5d0" /><circle cx="285" cy="126" r="20" fill="#f1e5d0" />
        <path d="M153 192q12-9 24-2m46 0q12-7 24 2" fill="none" stroke="#f1e5d0" strokeWidth="7" strokeLinecap="round" />
        <path d="M159 208q7-9 14 0m54 0q7-9 14 0" fill="none" stroke="#443632" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="149" cy="225" rx="12" ry="7" fill="#c77d70" stroke="none" /><ellipse cx="251" cy="225" rx="12" ry="7" fill="#c77d70" stroke="none" />
        <path d="M181 253q19 24 38 0" fill="#80413f" /><path d="M200 236q-22-12-39 9 20 17 39-1 19 18 39 1-17-21-39-9" fill="#f1e5d0" />
        <ellipse cx="200" cy="229" rx="13" ry="10" fill="#d29278" />
      </g> : kind === "clown" ? <g stroke="#60443c" strokeWidth="2" strokeLinejoin="round">
        <path d="M159 391v31h-42q-22 0-18-19 5-17 40-12m102 0v31h42q22 0 18-19-5-17-40-12" fill="#a44c48" />
        <path d="M148 275q-38 48-25 121h154q13-73-25-121" fill="#68858a" />
        <path d="m144 290-29 12-34 57 24 15 48-53m103-31 29 12 34 57-24 15-48-53" fill="#c29b66" />
        <ellipse cx="86" cy="378" rx="16" ry="19" fill="#eddfc9" /><ellipse cx="314" cy="378" rx="16" ry="19" fill="#eddfc9" />
        <path d="m145 296-7 98m117-98 7 98" stroke="#d7b17a" strokeWidth="15" />
        <circle cx="200" cy="339" r="9" fill="#c9785a" /><circle cx="200" cy="374" r="9" fill="#d7b17a" />
        <path d="m200 287-39-17v39Zm0 0 39-17v39Z" fill="#a44c48" /><circle cx="200" cy="287" r="10" fill="#d7b17a" />
        <path d="M134 158q-29-30-46-5-30 7-12 32-14 28 18 34-9 30 33 26m139-87q29-30 46-5 30 7 12 32 14 28-18 34 9 30-33 26" fill="#b86a46" />
        <ellipse cx="200" cy="203" rx="78" ry="78" fill="#eadcc7" />
        <path d="m154 192 13-30 13 30m40 0 13-30 13 30" fill="#68858a" />
        <path d="M158 203q9-10 18 0m48 0q9-10 18 0" fill="none" stroke="#443632" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="145" cy="222" rx="13" ry="10" fill="#c77d70" stroke="none" /><ellipse cx="255" cy="222" rx="13" ry="10" fill="#c77d70" stroke="none" />
        <path d="M157 237q43 55 86 0-43 17-86 0" fill="#a44c48" /><path d="M171 243q29 20 58 0" fill="#f4e9d6" />
        <circle cx="200" cy="218" r="17" fill="#b9554b" /><circle cx="195" cy="212" r="4" fill="#e69e86" stroke="none" />
        <path d="m152 144 26-72 45 5 29 67" fill="#68858a" /><path d="m159 126 82 2 5 17-94-1Z" fill="#c29b66" /><ellipse cx="200" cy="146" rx="67" ry="9" fill="#68858a" />
        <path d="m231 105 15-16m-15 16 21 3" stroke="#a44c48" strokeWidth="7" strokeLinecap="round" /><circle cx="231" cy="105" r="6" fill="#d7b17a" />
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
