"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <section className="profile-panel"><h1>Couldn’t load this page.</h1>
    <p className="intro">Try again in a moment.</p><button className="primary" onClick={reset}>Try again</button></section>;
}
