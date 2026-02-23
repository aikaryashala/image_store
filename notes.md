# Notes

## CORS and Preflight Requests

### The Problem: Browsers Remember Who You Are

When you log into your bank at `bank.com`, the browser stores a cookie. Every request to `bank.com` automatically includes that cookie — you're authenticated.

If you visit `evil.com`, and there were no restrictions, JavaScript on `evil.com` could make a request to `bank.com/api/transfer?to=hacker&amount=10000`. The browser would attach your bank cookie, and the bank would think you made that request.

### The Solution: Same-Origin Policy (1995)

Netscape introduced this in 1995 with the first version of JavaScript. The rule: JavaScript on one origin (scheme + host + port) cannot read responses from a different origin. So `localhost:5173` cannot read responses from `localhost:8080` — different ports mean different origins.

This protects users by default. Old servers that existed before CORS was invented are automatically safe — browsers simply block cross-origin requests to them.

### The New Problem: Legitimate Cross-Origin Requests

Modern apps genuinely need cross-origin requests — like a React frontend on `:5173` talking to a Go backend on `:8080`. CORS (standardized as a W3C recommendation in 2014) was designed to selectively relax the same-origin policy.

### Why Preflight Exists

There are two categories of requests:

**"Simple" requests** (GET, simple POST with form data) — browsers send these directly because HTML forms could always do this even before JavaScript existed. The server's response headers tell the browser whether to let JavaScript read the response.

**"Dangerous" requests** (POST with JSON, DELETE, PUT, custom headers) — these could cause side effects on the server (delete data, transfer money). The browser sends an `OPTIONS` preflight first to ask: "Hey server, will you accept a DELETE from `localhost:5173`?"

- If server says yes (returns CORS headers) → browser sends the real DELETE
- If server says no (no CORS headers) → browser blocks it, the DELETE never happens

### Why Not Just Send It and Block the Response?

For a `DELETE /api/images/5`, the damage is already done once the server processes it — the image is deleted. Blocking the response doesn't undo the deletion. The preflight prevents the dangerous request from ever reaching the server in the first place.

This design protects old servers that don't know about CORS. They won't respond to the OPTIONS check with CORS headers, so the browser blocks the request. They're safe without changing any code.

### References

- [CORS - MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
- [Preflight request - MDN](https://developer.mozilla.org/en-US/docs/Glossary/Preflight_request)
- [Same-origin policy - MDN](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy)
- [Why Does CORS Exist? A Brief History](https://furkanbaytekin.dev/blogs/why-does-cors-exist-a-brief-history-of-cross-origin-policies)
- [CORS and Preflight Requests - Baeldung](https://www.baeldung.com/cs/cors-preflight-requests)
