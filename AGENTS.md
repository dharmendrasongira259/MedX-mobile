# MedX Global app instructions

## Project shape

- This is a bare React Native Community CLI app. Do not add Expo or Expo Router.
- Keep the root `App.tsx` limited to app-wide providers and styling imports.
- Organize product behavior by feature under `src/features/<feature>/`.
- Put reusable, domain-neutral primitives in `src/shared/components/ui/`.
- Put reusable app-level pieces in `src/shared/components/common/`.
- Put API transport and environment configuration in `src/shared/api/` and `src/shared/config/`.
- Keep screens focused on layout and composition. Put feature behavior in hooks and server calls in feature API modules.

## Component rules

- Prefer small, functional components with typed props and one clear responsibility.
- Share a component only when it has a stable reusable contract; do not add wrappers that only rename a React Native primitive.
- Keep inputs controlled and accessible. Include useful labels, validation, loading, disabled, and error states.
- Use NativeWind/Tailwind classes for layout and visual styling. Keep conditional class names explicit so NativeWind can discover them.
- Do not leave placeholder handlers, dead code, fake API responses, or unused components.

## API and privacy

- Keep the API origin in `src/shared/config/apiConfig.ts`; do not scatter full service URLs through screens.
- Return typed API results and map service errors at the feature boundary. Do not log credentials, authentication codes, session cookies, or response bodies containing personal data.
- Never persist passwords or one-time codes. Do not add API keys or secrets to the mobile bundle.
- The current auth service uses the MedX staging login contract. Confirm the production API origin and auth contract before switching away from staging.

## Native workflow

- Keep iOS and Android builds working through the React Native CLI and native projects.
- Install native dependencies with the platform package manager and update iOS pods when required.
- Use Node 24 as selected by `.nvmrc` for local development.
