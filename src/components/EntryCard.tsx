import { faChevronDown, faChevronRight, faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { isEndDateWrong } from "@/lib/date";
import type { DateValues } from "@/lib/date";
import { isFilled } from "@/lib/template";

/** What a Section that folds its Entries says of each. */
export interface FoldingEntry {
  /** The id of the button that opens and folds it. */
  id: string;
  open: boolean;
  onToggle: () => void;
  entry: DateValues;
  /** Its other main fields, as far as they are filled in. */
  details: string[];
}

interface EntryCardProps {
  /** The numbered name, such as "Work Experience 1". */
  heading: string;
  /** The Entry's own name, such as its Job Title, to tell it from the others. */
  name?: string;
  onRemove: () => void;
  folding?: FoldingEntry;
  children: ReactNode;
}

const EntryCard = ({ heading, name, onRemove, folding, children }: EntryCardProps) => {
  const title = name?.trim();
  const open = !folding || folding.open;
  const details = folding?.details.filter(Boolean).join(", ");

  return (
    <div className={open ? "entry" : "entry-folded"}>
      <div className="entry-head">
        <h2>
          {folding ? (
            <button
              id={folding.id}
              type="button"
              className="entry-toggle"
              aria-expanded={open}
              onClick={folding.onToggle}
            >
              <FontAwesomeIcon icon={open ? faChevronDown : faChevronRight} aria-hidden />
              {open ? (
                heading
              ) : (
                <span className="entry-summary">
                  <span className="entry-title">{title || heading}</span>{" "}
                  <span className="entry-details">
                    {details || (!title && !isFilled(folding.entry) && "Nothing filled in yet")}
                  </span>
                  {isEndDateWrong(folding.entry) && (
                    <span className="entry-warning">
                      <FontAwesomeIcon icon={faTriangleExclamation} aria-hidden />{" "}
                      End Date is before Start Date
                    </span>
                  )}
                </span>
              )}
            </button>
          ) : (
            heading
          )}
        </h2>
        <Button
          variant="remove"
          aria-label={title ? `Remove ${heading}, ${title}` : `Remove ${heading}`}
          onClick={onRemove}
        >
          Remove
        </Button>
      </div>
      {open && <div className="entry-fields">{children}</div>}
    </div>
  );
};

export default EntryCard;
