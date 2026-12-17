// The API's session cookie. Set in api/Vrtx.Api/Auth/AuthServices.cs (ADR 0020); rename both in the same release.
// Its own module so the e2e specs can import it without loading next/headers.
export const sessionCookie = ".AspNetCore.Identity.Application";
