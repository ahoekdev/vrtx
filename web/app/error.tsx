"use client"; // Error boundaries must be Client Components

interface ErrorPageProps {
  retry: () => void;
}

// Streamed content fails after the 200 shell is sent (ADR 0010), so the page shows this instead of a 500.
export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <main>
      <h1>Lodges</h1>
      <p role="alert">Could not load lodges.</p>
      <button onClick={() => retry()}>Try again</button>
    </main>
  );
}
