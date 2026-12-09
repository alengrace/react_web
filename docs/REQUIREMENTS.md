# Business → Technical Requirements

How each business requirement became technical decisions. This is the working
document used to plan, prioritise, and verify the features.

## BR-1 Customers can browse available services quickly

| Technical requirement | Implementation |
| --- | --- |
| First page must show content without waiting for JavaScript (SEO and slow devices) | Server-side rendering with data prefetched by `route.loadData` ([server/ssr/renderPage.jsx](../server/ssr/renderPage.jsx)) |
| No duplicate fetch after hydration | Store state embedded in HTML; `fetchServices` skips while the cache is fresh (60 s TTL) |
| Search must feel instant without overloading the UI | Search input debounced (250 ms); filtering done by memoized selectors |
| Filtering a large list must not re-render every card | `React.memo(ServiceCard)` with stable object identity from reselect + Immutable |

## BR-2 Only signed-in customers can book; sessions must be secure

| Technical requirement | Implementation |
| --- | --- |
| Stateless auth that works across API calls | JWT (HS256) issued by `POST /api/auth/login`, sent as `Authorization: Bearer` |
| Passwords never stored or returned in plain text | bcrypt hashes; `toPublicUser` strips the hash from every response |
| Prevent brute-force and account enumeration | Login rate limit (10 per 15 min per IP); one generic error for bad email or bad password |
| Expired or revoked sessions end cleanly | Client auto-logout at `exp`; any 401 response dispatches `logout` and clears user data |
| Server never trusts the client | The token is verified (signature, issuer, algorithm) on every protected route |

## BR-3 Customers can book a service for a specific time

| Technical requirement | Implementation |
| --- | --- |
| At least 1 hour notice; 1–8 hours; notes ≤ 500 chars | Validated on the client for UX and on the server as the source of truth ([bookingValidator.js](../server/api/validators/bookingValidator.js)) |
| No double bookings | `409 Conflict` if the user already has an active booking for that service and time |
| Show the price before confirming | Total = hourly rate × hours, computed live in the form and stored by the server |

## BR-4 Customers can view and cancel their bookings

| Technical requirement | Implementation |
| --- | --- |
| Users see only their own bookings | Filtered by `req.user.id`; another user's booking returns 404 |
| Cancelling feels instant | Optimistic Redux update, rolled back if the API call fails |
| Past or already-cancelled bookings cannot be cancelled | `409` from the API; the Cancel button is hidden in the UI |

## Prioritisation (one item at a time)

1. API contract and data model (unblocks all UI work)
2. Auth (JWT) — needed by bookings
3. Service catalogue + SSR
4. Booking creation
5. Booking list + cancel
6. Performance pass (memoization, debounce, bundle splitting, benchmarks)
