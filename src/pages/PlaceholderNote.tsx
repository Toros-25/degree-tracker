/** Banner marking a screen that is scheduled for a later build stage. */
export function PlaceholderNote({ stage }: { stage: string }) {
  return (
    <p className="mb-6 rounded-lg border border-dashed border-line-strong bg-white px-4 py-2 text-sm text-muted">
      Placeholder. This screen is built in {stage}. The numbers below are live, derived from the data file.
    </p>
  )
}
