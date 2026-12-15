# 16. Email templates as Razor components

## Status
Accepted

## Context
The emails are HTML (#82, ADR 12). Written as interpolated strings in `EmailSender`, each value had to be HTML-encoded by hand, and the markup sat between C# code. Each email should be its own HTML file (#89).

## Decision
- **Each email is a Razor component** in `api/Vrtx.Api/Email/` (`ConfirmEmail.razor`, `ResetCodeEmail.razor`, `ResetLinkEmail.razor`), with its values as `[Parameter, EditorRequired]` properties.
- **ASP.NET Core's `HtmlRenderer`** renders them to a string (`RenderComponentAsync` on its `Dispatcher`). It ships with the shared framework and the API's Web SDK compiles `.razor` files, so there is no new package. It is registered as a singleton in `AddEmail()`.
- `EmailSender` picks the component, passes the values by `nameof`, and hands the HTML to the sender subclass; the subject stays in `EmailSender`.
- Not chosen: Fluid or Scriban (a package, variables named by string and checked at runtime, encoding to switch on), RazorLight (a third-party package for what `HtmlRenderer` now does), MJML or React Email (for designed, responsive layouts; they need Node). Worth revisiting when the emails get real design.

## Consequences
- Razor HTML-encodes every value, in text and attributes, so templates need no manual encoding; a mistyped property name is a build error.
- A shared layout (`EmailLayout.razor`) can wrap the emails when they get styling.
- The tests render the real templates: the tests that capture emails (ADR 12) see the rendered HTML.
