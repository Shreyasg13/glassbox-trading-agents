import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy · GlassBox", description: "What GlassBox stores, why, and who else sees it." };

const sections: [string, string[]][] = [
  ["What we keep about you", [
    "Your username and a scrambled (hashed) form of your password. If you sign in with Google, the email address Google gives us.",
    "Only if you give them: an email address for the digest, a phone number for text alerts (no texts are sent yet), your stock list, your committee choices, the strategies you write, and a hash of any API key you create.",
    "A record of account actions, such as signing in or saving settings, under your username.",
  ]],
  ["Visits", [
    "We count page views without cookies. We do not store your IP address in those counts, and we skip browsers that send Do Not Track or Global Privacy Control. Server logs can include IP addresses.",
    "Your browser keeps a few settings itself, such as theme, sound and the setup progress. Google sign-in uses one short-lived cookie.",
  ]],
  ["Who else sees things", [
    "Questions you ask and agent strategies you write are sent to AI model providers (such as Google Gemini, Groq and OpenRouter) to produce the answer. Do not put personal or confidential information in them.",
    "Text read aloud may be sent to a voice provider (ElevenLabs). Fonts load from Google. Email is sent through Google's mail service. The database is hosted by Neon and the server by Google Cloud.",
    "We do not sell your information or show advertising.",
  ]],
  ["Your choices", [
    "You can turn the digest off from your dashboard or with the link in any email.",
    "To have your account and its details deleted, contact us through shreyashgondane.com.",
  ]],
];

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-[720px] px-sp6 py-sp10">
      <h1 className="text-[34px] leading-tight text-t1">Privacy</h1>
      <p className="mt-sp3 text-[14px] text-t2">
        GlassBox is a free, non-commercial research preview run by one person, Shreyash Gondane. Last updated December 27, 2026.
      </p>
      {sections.map(([title, items]) => (
        <div key={title}>
          <h2 className="mt-sp8 text-[20px] text-t1">{title}</h2>
          <ul className="mt-sp3 list-disc pl-sp5 text-[14px] leading-relaxed text-t2">
            {items.map((i) => (
              <li key={i} className="mb-sp2">{i}</li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
