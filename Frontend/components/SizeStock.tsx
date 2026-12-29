export function SizeStock({
  listed,
  remaining,
  selected = false,
}: {
  listed: number;
  remaining: number;
  selected?: boolean;
}) {
  const dropped = remaining < listed;
  const soldOut = remaining < 1;
  return (
    <span className="mt-1 flex flex-col items-center leading-none">
      <span
        className={`text-sm font-semibold tabular-nums sm:text-base ${
          dropped
            ? "text-danger line-through decoration-danger decoration-2"
            : selected
              ? "text-matte"
              : "text-ink/80"
        }`}
      >
        {listed}
      </span>
      {dropped ? (
        <span
          className={`mt-1 text-sm font-semibold tabular-nums sm:text-base ${
            soldOut ? (selected ? "text-matte/80" : "text-danger") : "text-emerald-700"
          }`}
        >
          {soldOut ? "0" : remaining}
        </span>
      ) : null}
    </span>
  );
}