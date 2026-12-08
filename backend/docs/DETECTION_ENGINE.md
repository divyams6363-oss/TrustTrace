# Detection Engine

## Principle

TrustTrace uses transparent, local rule-based heuristics. It does not claim to be trained AI or
to calculate actual fraud probability. Every result includes a disclaimer.

## Text detection

The text detector normalizes whitespace and lowercases a copy of the message. Organized rules
match OTP requests, passwords, banking and UPI information, KYC threats, account blocking,
prizes, jobs, parcels, authority impersonation, shortened links, remote access, investment
fraud, and other patterns. Safety language reduces confidence. Independent signals remain separate.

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

Each signal has a severity and confidence. The engine takes one maximum value per signal ID,
multiplies severity by confidence, adds the unique values, and caps the result at 100.

- 0–29: LOW
- 30–59: MEDIUM
- 60–100: HIGH

The score is intentionally heuristic. Confidence can vary by context, but a single keyword never
produces certainty.
