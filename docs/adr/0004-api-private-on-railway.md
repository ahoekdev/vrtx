# 4. API private on Railway

## Status
Accepted

## Context
The only client today is the Next.js web service. Exposing the API publicly adds attack surface and CORS concerns for no benefit.

## Decision
The API is reachable only through Railway private networking. The web service proxies browser calls to it via a Next.js rewrite. A public domain is added to the API when a mobile app needs it, with no code change.

## Consequences
- Smaller attack surface; no CORS configuration.
- Browser traffic takes an extra hop through web.
- The API cannot be called directly from outside Railway until a domain is added.
