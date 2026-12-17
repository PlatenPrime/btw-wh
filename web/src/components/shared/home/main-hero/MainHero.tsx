export function MainHero() {
  return (
    <div className="mx-auto grid gap-8 md:gap-10">
      <div className="border-border/60 bg-card/35 relative overflow-hidden rounded-3xl border shadow-2xl backdrop-blur-2xl">
        <div
          className="pointer-events-none absolute -inset-[1px] rounded-3xl opacity-75"
          style={{
            background:
              "linear-gradient(130deg, color-mix(in oklch, var(--primary) 32%, transparent) 0%, transparent 38%, color-mix(in oklch, var(--accent) 30%, transparent) 100%)",
          }}
        />

        <div className="relative grid gap-6 p-6 md:gap-8 md:p-8">
          <div className="border-border/60 overflow-hidden rounded-2xl border">
            <img
              src="/hero.webp"
              alt="BTrade Warehouse"
              width={1200}
              height={630}
              loading="eager"
              fetchPriority="high"
              className="block h-auto w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
