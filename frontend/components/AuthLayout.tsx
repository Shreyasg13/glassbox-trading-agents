const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Sign in and sign up: the form on the left, the fight mosaic beside it on wide screens. */
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <div className="mx-auto flex w-full max-w-[400px] flex-col justify-center px-sp5 py-sp10">{children}</div>
      <img
        src={`${BASE}/landing/1fb1afe81a.webp`}
        alt="Mosaic of Mars, with a sword and a shield marked AI, fighting a many-headed Hydra marked Risk to guard a chest marked Stocks"
        className="hidden h-full max-h-[760px] w-full self-stretch object-cover lg:block"
      />
    </div>
  );
}
