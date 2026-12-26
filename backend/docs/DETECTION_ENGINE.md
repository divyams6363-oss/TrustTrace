# Detection Engine

## Principle

TrustTrace uses transparent, local rule-based heuristics. It does not claim to be trained AI or
to calculate actual fraud probability. Every result includes a disclaimer.

## Text detection

The text detector normalizes whitespace and lowercases a copy of the message. Organized rules
match OTP requests, passwords, banking and UPI information, KYC threats, account blocking,
prizes, jobs, parcels, authority impersonation, shortened links, remote access, investment
fraud, urgency, suspicious payments, and other patterns. It records matched phrases and gives
contextually successful KYC updates no threat score. Safety language reduces confidence.
Related credential or payment/lure indicators share a score group so similar evidence is not
counted repeatedly.

## URL detection

URLs are parsed without network requests. The engine checks scheme, private network addresses,
IP hosts, subdomains, shorteners, brand lookalikes, Punycode, ports, unusual characters,
credentials, long URLs, and executable/archive extensions. It never fetches or redirects URLs.

## Digital arrest detection

The specialized detector combines authority impersonation, arrest threats, money demands,
safe-account transfer requests, video calls, secrecy, credential requests, and pressure.

## App assessment

The app checker evaluates source, package format, developer presence, and permissions. It cannot
scan a binary or confirm malware. The assessment only describes risk indicators.

## Risk score

For text, the engine multiplies each signal's calibrated weight by its context-adjusted confidence,
uses only the largest contribution in each related signal group, then adds a small combination
bonus for multiple independent groups. The response lists each reason, matched phrase, and point
contribution. All scores are capped at 100. Other analyzers use the generic maximum-per-signal
severity/confidence calculation.

- 0–29: LOW
- 30–59: MEDIUM
- 60–100: HIGH

The score is intentionally heuristic, not a probability. A standalone OTP request is MEDIUM
risk, not automatically HIGH; urgent threats combined with account/KYC pressure and credential
requests score higher.
