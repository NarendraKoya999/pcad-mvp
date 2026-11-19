import { notFound } from "next/navigation";
import { AccountForm } from "@/components/account-form";
import { screens, type Screen } from "@/lib/screens";

type Props = {
  params: Promise<{ screen: string }>;
  searchParams: Promise<{ reset?: string }>;
};

function parse(raw: string): Screen {
  if (!Object.hasOwn(screens, raw)) notFound();
  return raw as Screen;
}

export async function generateMetadata({ params }: Props) {
  return { title: screens[parse((await params).screen)].submit };
}

export default async function AccountPage({ params, searchParams }: Props) {
  const screen = parse((await params).screen);
  const copy = screens[screen];
  return <div className="account-layout">
    <aside className="journal" aria-label="About PCAD">
      <div className="paper-edge" aria-hidden="true" />
      <p className="journal-title">Personal Career<br />Activity Dashboard</p>
      <p className="journal-copy">A place to record what you learn, what you practice, and what you want to try next.</p>
    </aside>
    <section className="form-panel">
      <h1>{copy.title}</h1><p className="intro">{copy.intro}</p>
      {screen === "sign-in" && (await searchParams).reset === "done" &&
        <p className="notice" role="status">Password updated. Sign in with your new password.</p>}
      <AccountForm screen={screen} key={screen} />
    </section>
  </div>;
}
