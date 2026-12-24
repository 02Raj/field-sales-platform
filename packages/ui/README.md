# @beatline/ui

**Web only.** Design tokens for the marketing site (`apps/web`): `src/tokens.css` (CSS variables)
and `src/index.ts`.

The mobile app does not import this package. It keeps the same Ledger values in
`packages/mobile-core/src/theme/`, because React Native cannot read CSS variables. When a colour changes,
change it in both places and in `docs/DESIGN_SYSTEM.md`.
