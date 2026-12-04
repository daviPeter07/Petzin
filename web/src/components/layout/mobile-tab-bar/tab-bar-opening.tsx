/** The dock's surface, open in the middle for the bubble of the active tab. */
export function TabBarOpening() {
  return (
    <>
      <span className="bg-card flex-1 border-t" />
      <span className="-mx-px flex w-[88px] shrink-0 flex-col">
        <svg
          viewBox="0 0 88 56"
          className="stroke-border h-14 w-full shrink-0 fill-none"
        >
          <path
            className="fill-card stroke-none"
            d="M0 0H4C15 0 16 28 44 28S73 0 84 0H88V57H0Z"
          />
          <path d="M0 .5H4C15 .5 16 28.5 44 28.5S73 .5 84 .5H88" />
        </svg>
        <span className="bg-card flex-1" />
      </span>
      <span className="bg-card flex-1 border-t" />
    </>
  );
}
