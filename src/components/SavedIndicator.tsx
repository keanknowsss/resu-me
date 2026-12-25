function SavedIndicator({ saved }: { saved: boolean }) {
  // Stays mounted while empty, so screen readers announce "Saved" when it appears.
  return (
    <p className="saved-indicator" role="status">
      {saved && "Saved"}
    </p>
  );
}

export default SavedIndicator;
