# 14. Forms with TanStack Form and Base UI

## Status
Accepted

## Context
The signup form kept its input in `useState` and relied on the browser's own checks, which showed browser popups and kept server errors apart from the fields. Login and password reset follow, so the first form sets the pattern (#39).

## Decision
- **TanStack Form** (`@tanstack/react-form`) owns field state, validation and submit. Submit goes through the generated mutation hook (`mutateAsync`, ADR 9).
- **Forms are composed** with TanStack's form composition: `useAppForm` (`web/lib/form/form.ts`, built with `createFormHook`) registers the shared form parts, and a form renders `form.AppField` with `field.TextField`, and `form.AppForm` with `form.SubmitButton` and `form.FormError`. The parts live in **`web/components/form/`** and read their field or form from context (also in `web/lib/form/form.ts`), so a form declares names, labels, validators and submit only.
- **Base UI** (`@base-ui/react`) supplies the unstyled parts. `TextField` wires the TanStack field into `Field.Root` (`invalid`, `dirty`, `touched`), `Field.Control` (`value`, `onValueChange`, `onBlur`) and `Field.Error`, as Base UI's forms handbook shows. Base UI's own `Form` is not used.
- **`web/components/ui/`** holds one file per Base UI part, and only parts a form uses. Each re-exports the part until it gets styling, then becomes a thin wrapper, so styling lives in one place. Forms import from `@/components/ui/…`, never from `@base-ui/react` directly. **`web/components/`** holds the app's own shared components (`nav-link.tsx`).
- **Validation rules come from the API**: each field validates with its property of the Orval-generated Zod schema (`PostAuthRegisterBody.shape.email`, ADR 7). Zod's default messages are used.
- **When errors show:** fields validate on every change, and a field shows its errors from the first blur after the user typed in it, or from the first submit on. Leaving an untouched field shows nothing. A fixed field clears while typing, so the click on the submit button doesn't land on a button that jumps as the error disappears. `canSubmitWhenInvalid: true` makes every submit validate all fields; TanStack still stops on errors.
- **Server errors are keyed by field in the API.** A 400 is a `ValidationProblem` whose `errors` are keyed by the request's field names, as ASP.NET's own validation does. Identity keys its errors by code instead, so a filter on `/auth/register` (`AuthEndpoints`) maps the codes to fields, named with `nameof(IdentityErrorDescriber.…)` (the `PasswordRequires*` codes and `PasswordTooShort` → password; `DuplicateUserName`, `DuplicateEmail`, `InvalidEmail`, `InvalidUserName` → email). In the web, `serverErrors` (`web/lib/form/form-errors.ts`) passes them to `formApi.setErrorMap({ onSubmit: { fields, form } })`: errors for a field of the form go onto it, others and failures without a body become a form-level error. Editing a field clears its server error.
- The `<form>` has `noValidate`; inputs keep `type` and `autoComplete` for keyboards and password managers.

## Consequences
- A rule changes in the API only; the web picks it up from the rebuilt spec.
- A form needs no error mapping of its own. Another Identity endpoint the web uses (password reset) gets the same filter, with its own field names.
- A new kind of input (checkbox, select) gets its own part in `web/components/form/`, registered in `useAppForm`, and takes its error behaviour from `useFieldErrors` (`web/lib/form/form.ts`), so every input shows errors at the same moments.
