# MUSE AI public closed-beta gate

## Build toolchain

Use Node.js 24.15.0 or later in the 24.x line for desktop builds; the isolated
security checks used official Node.js 24.24.0. `npm run build` checks this before
running Vite or electron-builder. In a shell where that Node version is first on
`PATH`, run `npm ci`, `npm run lint`, and `npm run build`. This requirement is
also declared in `package.json`; it does not install or change the system Node.
The lockfile pins the build-only `node-gyp` and `tar` security overrides. When
changing those overrides, verify Electron native rebuild and packaging as well
as the web build; a successful web-only build does not establish compatibility.
Use `npm ls node-gyp tar --all` to inspect the installed chain and `npm audit`
plus `npm audit --omit=dev` to distinguish build-tool and runtime findings.
The committed Electron configuration writes packages under `output/desktop-release`
and only includes built renderer/Electron files and production dependencies; it
does not include workspace data. Run `npm run verify:package-config` when changing
the configuration, and run `npm run verify:packaged-boundary -- <absolute-unpacked-dir>`
alongside `verify:packaged-licenses` against an isolated unsigned directory.
Desktop state still uses the current working directory; installed-directory
write permissions and data migration need separate release validation.

The public product homepage remains visible at `https://museai.musedini.com/`, but unauthenticated visitors cannot open the login screen or workspace while this gate is active.

## Source of the gate

- `src/components/MarketingPage.tsx`: all three entry buttons are disabled and show authored closed-beta wording in Traditional Chinese, Simplified Chinese, English, Japanese and Korean.
- `src/components/LandingPage.tsx`: the public landing route no longer reacts to `?sso=1` or OAuth fragments and does not render `LoginScreen`.
- Existing authenticated test sessions are preserved; the gate does not delete sessions or product data.

## Reopening later

1. Restore the login callback and login-screen branch in `LandingPage.tsx` from Git history.
2. Restore the three entry-button labels and callbacks in `MarketingPage.tsx`.
3. Run `npm run verify:public-beta`, `npm run lint`, and a production build.
4. Verify the public homepage, login, OAuth callback and authenticated workspace before changing the Musedini availability state.
