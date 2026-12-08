/** Profile initial (captain, customer). */
export function Avatar({ name }: { name: string }) {
  return (
    <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-secondary text-xl font-bold text-primary">
      {name.charAt(0)}
    </span>
  );
}
