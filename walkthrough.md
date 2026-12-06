# Security Summary

**Reviewed Files**: 31
**Issues Resolved**: 3

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Redirect Validation on Link Check | `src/server/adminRoutes.ts` | 314 | Admin link-check route used automatic HTTP redirects without inspecting intermediate redirect destinations. | Medium | Fixed | Switched to manual redirect handling (max 4 hops) and validated every `Location` target through `resolveSafeRedirectUrl`. |
| Admin Self-Demotion & Target Existence | `src/server/adminRoutes.ts` | 573 | User management endpoint checked self-suspension but did not block self-demotion or verify user existence beforehand. | Low | Fixed | Added a `404` target check and rejected requests attempting to remove the `admin` role from the caller's own account. |
| Settings Payload Type Validation | `src/server/adminRoutes.ts` | 747 | Site settings endpoint accepted arbitrary JSON values for text, SEO, social links, and section arrays. | Low | Fixed | Enforced strict string length/type checks and object/array shape validation for every allowed setting key. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Authentication & Role Checks | `src/middleware/auth.ts` | Protected `/api/me` and `/api/admin/*` routes verify Firebase ID tokens server-side with `firebase-admin` and enforce PostgreSQL `admin` role membership. |
| Parameterized Database Queries | `src/server/directoryRoutes.ts`, `src/server/adminRoutes.ts` | All PostgreSQL reads and writes use Drizzle ORM parameterized queries and `escapeLikePattern` for wildcard escaping. |
| External URL & Logo Validation | `src/utils/directory.ts`, `src/components/WebsiteCard.tsx` | Blocks `javascript:`, `data:`, `file:`, private IPv4/IPv6 ranges, and local metadata endpoints in both server routes and rendered anchor links. |
| Public Secrets Boundary | `.env.example`, `src/db/index.ts` | PostgreSQL credentials (`SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`) and `firebase-admin` stay strictly on the Express server, never in `VITE_*` client variables. |
| Rate Limiting & Security Headers | `server.ts`, `src/middleware/auth.ts` | Sets `X-Content-Type-Options: nosniff` and `Referrer-Policy`, limits JSON body size to 1 MB, and rate-limits visit and contact endpoints. |

## PoC Verification

### Redirect Validation on Link Check

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unvalidated HTTP Redirect Target |
| Impact | Medium |
| Affected File | `src/server/adminRoutes.ts:314` |
| Test Scenario | A stored website URL responds with `HTTP 302` redirecting to `http://169.254.169.254/latest/meta-data` or `http://127.0.0.1:3000/api/admin` |

#### How It Was Fixed
Replaced `redirect: 'follow'` with a bounded manual redirect loop (`redirect: 'manual'`) and validated every `Location` header via `resolveSafeRedirectUrl`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Admin triggers `POST /api/admin/websites/:id/check-link` and passes `requireAdmin` | Request enters handler |
| 2 | `fetch(currentUrl, { redirect: 'manual' })` receives a `3xx` response with `Location: http://169.254.169.254/latest/meta-data` | Redirect is intercepted before following |
| 3 | `resolveSafeRedirectUrl` in `src/utils/directory.ts` parses the target and runs `validateExternalUrl`, matching `169.254.` | Redirect rejected (`valid: false`) and loop aborts safely |

#### Conclusion
**Fix Verified** - Redirects to loopback, private, link-local metadata, or non-HTTP(S) schemes are blocked before any secondary request is sent.
