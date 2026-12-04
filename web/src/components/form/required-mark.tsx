/** Red asterisk next to the label of a field that must be filled. */
export function RequiredMark() {
  return (
    <span aria-hidden className="text-destructive">
      *
    </span>
  );
}
