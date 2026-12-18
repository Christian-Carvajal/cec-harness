---
name: gold-standard-security-foundation
description: Security foundation engine for private portals, zero-inference encrypted vaults, and authenticated multi-tenant web systems. Enforces 2-stage AES-256-GCM encrypted app/CSS loading (blob: CSP + anti-AI bot blocking so public HTML/CSS/obfuscated JS reveal zero app purpose), PBKDF2 (600k-800k rounds), ephemeral RAM lifecycles, single-bundle shielding, and PostgreSQL RLS. For public marketing/static sites, apply safe DOM escaping and edge headers without heavy client obfuscation.
allowed-tools:
  - run_command
  - write_file
  - edit_file
  - read_file
disable-model-invocation: true
---

# Gold-Standard Web Security Foundation & Source Shielding

This skill establishes the Information Assurance and Security (IAS) foundation for **private vaults, authenticated portals, and confidential user systems**.

**Good-Fit Boundary:** For ordinary public static sites, portfolios, React/Vite dashboards without client-side secrets, or school labs, apply safe DOM escaping (`textContent`), edge security headers, and `.gitignore`/`.netlifyignore` secrets checks—skip heavy control-flow-flattening obfuscation and 600k client PBKDF2 so builds stay fast and debuggable.

---

## 1. The Security-First Sequencing Mandate

When building or refactoring any web application, follow this strict 4-phase sequence:

1. **Phase 1: Threat Model & Security Foundation**:
   - Define trust boundaries: client hardware, DevTools inspection, transit/network, cloud CDN, database engine.
   - Configure edge security headers (`_headers` / `netlify.toml`).
   - Implement database Row-Level Security (RLS) and server-side data masking.
   - Establish the client cryptographic engine (Web Crypto API).
2. **Phase 2: Context-Aware Safe UI Implementation**:
   - Zero `element.innerHTML = userInput`. Use `textContent` or safe DOM builders.
   - Bind inputs, state machines, and responsive layouts.
3. **Phase 3: Anti-Leakage & Codebase Discretion Scrub**:
   - Purge all comments explaining security workflows, crypto algorithms, or table schemas.
   - Delete all fallback passwords (`DEFAULT_PASSPHRASE`), mock tokens, or pre-filled input values.
   - Decouple error messages: never surface raw database codes or internal table names to users.
4. **Phase 4: DevTools Shielding & Web Root Eradication**:
   - Bundle all loose JavaScript modules into a single anonymous file (`bundle.min.js`).
   - Run Tier 2 Polymorphic AST Obfuscation with string encryption and control-flow flattening.
   - Delete `js/` and `data/` directories from the deployed web root. Back up source to `04_Development_Source/`.
   - Deploy and verify that DevTools Sources displays zero folder trees or readable code.

---

## 2. Edge Security Headers (CIS Blue Team Benchmark)

Every production web deployment must serve these defensive HTTP response headers at the edge:

### `_headers` File (Netlify / Cloudflare Pages)
```text
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://*.supabase.co wss://*.supabase.co; img-src 'self' data: blob: https://*.supabase.co; frame-ancestors 'none'; base-uri 'self'; form-action 'self';
```

### Static Zero-Inference Vault Headers & AI Crawler Blocking (Strictly Private Sites)
When a site must conceal **what the application does** as well as its content:
- Enforce `default-src 'none'; script-src 'self' blob:; style-src 'self' blob: https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'; object-src 'none';` (avoids `'unsafe-inline'` and `'unsafe-eval'` while allowing ephemeral same-origin `Blob` execution).
- Add `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet, noimageindex` and `Cache-Control: no-store, no-cache, must-revalidate, private`. Note: Netlify `_headers` route `/*` is a wildcard—never terminate `_headers` with a `*/` delimiter.
- Include `<meta name="robots" content="noindex, nofollow, noarchive, nosnippet, noimageindex">` and `robots.txt` blocking `*`, `GPTBot`, `ChatGPT-User`, `OAI-SearchBot`, `ClaudeBot`, `anthropic-ai`, `Google-Extended`, `PerplexityBot`, `CCBot`, `Bytespider`, and `Applebot-Extended`.

---

## 3. Zero-Knowledge Web Crypto Vault Engine

Use native browser Web Crypto (`window.crypto.subtle`) exclusively. Non-standard or third-party JavaScript crypto libraries are prohibited.

### Key Derivation (PBKDF2-HMAC-SHA256)
- **Rounds**: Minimum 600,000 iterations (`800,000` recommended for static vaults).
- **Salt**: 16 bytes cryptographically random (`crypto.getRandomValues(new Uint8Array(16))`).
- **Passphrase**: Generate a fresh CSPRNG passphrase (`>= 32` chars) during build, store zero copies in repo or deploy directories, and print it once for the user's password manager.
- **Derived Key**: 256-bit AES-GCM key (`tagLength: 128`).

### Authenticated Encryption (AES-256-GCM)
- **IV**: 12 bytes cryptographically random per encryption call. Never reuse an IV.
- **Tag**: 128-bit authentication tag appended to the ciphertext.
- **Serialization**: Pack output as JSON `{ version: 1, cipher: "AES-256-GCM", kdf: { hash: "SHA-256", iterations: 800000, salt }, iv, tag, ciphertext }`.

### 2-Stage Zero-Inference App-Code Loader (AI / AST Deobfuscation Defense)
Do **not** leave domain UI strings, domain CSS selectors (e.g., `.quiz-*`, `.diary-*`), or domain AST logic (option arrays `['A'..'F']`, scoring formulas, entity filters, feature modals) inside the unencrypted outer shell (`vault.js` / public `styles.css`). AI models infer app type directly from deobfuscated JavaScript control flow even when all English labels are removed.
- **Outer Gate Only (`vault.js` + minimal gate `styles.css`):** Contains strictly the masked cover card (`Workspace Node • Locked` / `Private Workspace`), CSPRNG-keyed `PBKDF2` + `AES-256-GCM` decryption, failed-attempt backoff, inactivity/visibility auto-lock, and ephemeral `Blob` mounting. When splitting gate CSS from workspace CSS, match an exact `Set` of gate selectors (never `\b` regexes like `html\b` that match `html.dark .<workspace-class>`).
- **Inner Encrypted Package (`VAULT_ENVELOPE`):** Terser-minify the inner app JS (`s`), sanitize & strip comments from workspace CSS (`c`), and encrypt `{ c, s, d, u }` together inside AES-256-GCM.
- **Transient Mounting & Clean Teardown:** Mount `c` (`<link rel="stylesheet" href="blob:...">`) and `s` (`<script src="blob:...">`) only after decryption, call `URL.revokeObjectURL(...)` immediately on each `load`/`error` event, pass decrypted state via a one-shot handoff deleted synchronously by the inner module's first line, and execute a teardown callback on `lockSession()` to wipe memory and remove injected `<link>` / `<script>` nodes.

---

## 4. Ephemeral In-Memory Session Lifecycle

Decrypted records, private letters, and derived cryptographic keys must exist **only in volatile JavaScript memory variables** during an active unlocked session.

- **Storage Invariance**: Never persist plaintext payloads or passphrases to `localStorage`, `sessionStorage`, cookies, or IndexedDB.
- **Inactivity Auto-Lock**: Listen to user interaction events (`pointerdown`, `keydown`, `scroll`, `touchstart`). Lock the session and zero out in-memory variables after 5 minutes (300,000 ms) of inactivity.
- **Tab Visibility Privacy Shield**: Listen to `document.visibilitychange`.
  - When `document.hidden` becomes true, immediately trigger a blur/shield overlay to prevent shoulder-surfing.
  - If the tab remains hidden for 1 minute (60,000 ms), automatically execute `lockSession()`.
- **Progressive Brute-Force Delays**:
  - 1-2 failed attempts: Instant retry.
  - 3 failed attempts: 3-second lockout.
  - 4 failed attempts: 10-second lockout.
  - 5+ failed attempts: 30-second lockout.

---

## 5. Anti-Leakage & Codebase Discretion

- **Zero Security Comments**: Never write code comments explaining cryptographic keys, IV derivation, RLS bypasses, auth tokens, or administrative roles.
- **Zero Fallback Envelopes**: Never leave default passphrases in code or default `value="..."` attributes in HTML inputs. If authentication fails, the application must fail closed.
- **Generic User-Facing Error Messages**:
  - Acceptable: `"Unable to unlock vault. Please check your password."`
  - Unacceptable: `"PostgreSQL RPC get_sanctuary_entries failed with code 42883: function digest(text, unknown) does not exist."`

---

## 6. Frontend Source Shielding & DevTools Eradication Pipeline

To protect client-side code from casual inspection and automated scraping, follow this exact pipeline before deploying:

### Step 1: Backup Development Source
Move or copy unbundled, readable source files into an unserved local folder:
```powershell
New-Item -ItemType Directory -Path 04_Development_Source -Force
Copy-Item -Path 01_Source/js/* -Destination 04_Development_Source/ -Force
```

### Step 2: Single-Bundle Minification (Terser)
Combine all modular JavaScript files into an intermediate single file with mangled identifiers:
```powershell
npx --yes terser 04_Development_Source/cryptoEngine.js `
  04_Development_Source/sessionManager.js `
  04_Development_Source/supabaseConfig.js `
  04_Development_Source/supabaseSync.js `
  04_Development_Source/domRenderer.js `
  04_Development_Source/app.js `
  --compress --mangle -o 04_Development_Source/bundle.temp.js
```

### Step 3: Tier 2 Polymorphic AST Obfuscation
Run `javascript-obfuscator` over the bundle:
```powershell
npx --yes javascript-obfuscator 04_Development_Source/bundle.temp.js `
  --output 01_Source/bundle.min.js `
  --compact true `
  --control-flow-flattening true `
  --control-flow-flattening-threshold 0.75 `
  --dead-code-injection true `
  --dead-code-injection-threshold 0.2 `
  --string-array true `
  --string-array-encoding base64 `
  --split-strings true `
  --split-strings-chunk-length 5 `
  --self-defending true
```

### Step 4: Eradicate Loose Source from Web Root
Delete the original `js/` and `data/` directories from `01_Source/`:
```powershell
Remove-Item -Path 01_Source/js -Recurse -Force
Remove-Item -Path 01_Source/data -Recurse -Force
Remove-Item -Path 04_Development_Source/bundle.temp.js -Force
```

### Step 5: Update HTML Entry Point
Ensure `index.html` references only the obfuscated bundle:
```html
<script src="bundle.min.js"></script>
```

---

## 7. Tier 4: Server Authority & Database Row-Level Security

Adhere strictly to Kerckhoffs's Principle: *Client-side obfuscation slows down human inspection, but true security is enforced at the database layer.*

### Supabase PostgreSQL Rules:
1. **Enable RLS on All Tables**:
   ```sql
   ALTER TABLE public.diary_entries ENABLE ROW LEVEL SECURITY;
   ```
2. **Authorize Only Authenticated Personas via Signed JWTs**:
   ```sql
   CREATE OR REPLACE FUNCTION public.is_authorized_user()
   RETURNS BOOLEAN AS $$
   BEGIN
       RETURN (lower(auth.jwt() ->> 'email') IN (
           'user1@example.com',
           'user2@example.com'
       ));
   END;
   $$ LANGUAGE plpgsql SECURITY DEFINER STABLE;
   ```
3. **Server-Side Data Masking for Time-Locked Content**:
   Never rely on the client to hide sealed letters or timed entries. The database function must return `NULL` for unauthorized or unrevealed columns:
   ```sql
   CREATE OR REPLACE FUNCTION public.get_secure_entries()
   RETURNS TABLE (...) AS $$
   BEGIN
       RETURN QUERY
       SELECT
           e.id,
           e.entry_date,
           CASE 
               WHEN lower(e.author_email) = lower(auth.jwt() ->> 'email') OR e.unlock_at <= NOW() 
               THEN e.content 
               ELSE NULL 
           END AS content,
           CASE 
               WHEN lower(e.author_email) = lower(auth.jwt() ->> 'email') OR e.unlock_at <= NOW() 
               THEN e.photo_url 
               ELSE NULL 
           END AS photo_url,
           CASE 
               WHEN lower(e.author_email) = lower(auth.jwt() ->> 'email') OR e.unlock_at <= NOW() 
               THEN FALSE 
               ELSE TRUE 
           END AS is_sealed
       FROM public.diary_entries e;
   END;
   $$ LANGUAGE plpgsql SECURITY DEFINER STABLE;
   ```

---

## 8. Pre-Deployment Verification Checklist

Before running any production deployment command (`netlify deploy --prod`):

- [ ] Edge headers file (`_headers`) is present with CSP, HSTS, and X-Frame-Options.
- [ ] No `.env`, private keys (`*.key`, `*.pem`), or uncompiled source maps (`*.map`) exist in the deploy folder.
- [ ] No loose module folders (`js/`, `data/`) exist in the deploy folder.
- [ ] `bundle.min.js` verified with `curl -s <url>/bundle.min.js | Select-String "a0_0x"` to confirm obfuscation is active.
- [ ] **Masked Outer Shell Scan:** Pre-obfuscation outer gate (`vault.js`) and public `_dist/styles.css` / `index.html` pass zero-domain-keyword and zero-AST-clue substring assertions; obfuscated `bundle.min.js` passes whole-word boundary scans (`(?<![a-zA-Z])term(?![a-zA-Z])` to avoid random base64 chunk false positives).
- [ ] **Fail-Closed & Blob Runtime Test:** Node WebCrypto + DOM VM check proves wrong passphrases reject, valid passphrase decrypts and mounts `Blob` CSS/JS, and `Lock` clears DOM, head tags, and revokes all `blob:` URLs.
- [ ] **Unserved Source Probes:** Live curl/HTTP probes return `404` on unencrypted dev scripts, CSS sources, and data modules.
- [ ] Zero comments or mock passphrases exist in `index.html` or `bundle.min.js`.
- [ ] Row-Level Security confirmed enabled on database tables (when using multi-tenant DBs).
