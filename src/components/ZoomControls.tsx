import { faMinus, faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button } from "@/components/ui/button";

const MIN = 50;
const MAX = 200;
const STEP = 25;

// aria-disabled, not disabled, so that a button at its limit keeps the focus.
const BUTTON =
  "min-w-11 px-0 text-bottle focus-visible:-outline-offset-3 lg:h-9 lg:min-w-9 aria-disabled:cursor-default aria-disabled:text-edge aria-disabled:hover:bg-transparent";

function ZoomControls({ zoom, onChange }: { zoom: number, onChange: (zoom: number) => void }) {
  return (
    <div className="flex items-center">
      <Button
        variant="tool"
        className={BUTTON}
        aria-label="Zoom out"
        aria-disabled={zoom === MIN}
        onClick={() => onChange(Math.max(MIN, zoom - STEP))}
      >
        <FontAwesomeIcon icon={faMinus} aria-hidden />
      </Button>
      <Button
        variant="tool"
        className={`${BUTTON} min-w-14 tabular-nums lg:min-w-14`}
        aria-label={`${zoom}%, reset Zoom to 100%`}
        onClick={() => onChange(100)}
      >
        {zoom}%
      </Button>
      <Button
        variant="tool"
        className={BUTTON}
        aria-label="Zoom in"
        aria-disabled={zoom === MAX}
        onClick={() => onChange(Math.min(MAX, zoom + STEP))}
      >
        <FontAwesomeIcon icon={faPlus} aria-hidden />
      </Button>
      {/* A button's new name goes unsaid. */}
      <span className="sr-only" aria-live="polite">{zoom}%</span>
    </div>
  );
}

export default ZoomControls;
