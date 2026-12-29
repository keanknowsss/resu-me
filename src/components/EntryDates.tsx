import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState } from "react";
import type { FocusEvent } from "react";
import { Label } from "@/components/ui/label";
import { isEndDateWrong } from "@/lib/date";
import type { DateValues } from "@/lib/date";
import UserInput from "./UserInput";

interface EntryDatesProps {
  startId: string;
  endId: string;
  currentId: string;
  currentLabel: string;
  entry: DateValues;
  shows: (field: "startDate" | "endDate" | "isCurrent") => boolean;
  onChange: (field: "startDate" | "endDate", value: string) => void;
  onCurrentChange: (isCurrent: boolean) => void;
}

/** The dates of a work experience, Education or Project Entry, and what is wrong with them. */
function EntryDates({ startId, endId, currentId, currentLabel, entry, shows, onChange, onCurrentChange }: EntryDatesProps) {
  const wrong = isEndDateWrong(entry);
  // Not while typing: a year passes through earlier ones on the way.
  const [typing, setTyping] = useState(false);
  const [shown, setShown] = useState(false);
  const warns = wrong && (shown || !typing);

  // Stays once shown, until the dates are right.
  if (shown !== warns) setShown(warns);

  const noStart = entry.isCurrent && !entry.startDate && shows("startDate");
  const errorId = `${endId}-error`;
  const noteId = `${startId}-note`;

  function handleChange(field: "startDate" | "endDate", value: string) {
    setTyping(true);
    onChange(field, value);
  }

  function handleBlur(event: FocusEvent) {
    // As in App, switching window keeps the field active.
    if (document.activeElement !== event.target) setTyping(false);
  }

  return (
    <div className="entry-dates">
      <div className="row row-dates" onBlur={handleBlur}>
        {shows("startDate") && (
          <UserInput
            id={startId}
            name="startDate"
            label="Start Date"
            type="date"
            value={entry.startDate}
            onChange={event => handleChange("startDate", event.target.value)}
            describedBy={noStart ? noteId : undefined}
          />
        )}
        {shows("endDate") && !entry.isCurrent ? (
          <UserInput
            id={endId}
            name="endDate"
            label="End Date"
            type="date"
            value={entry.endDate}
            onChange={event => handleChange("endDate", event.target.value)}
            invalid={warns}
            describedBy={warns ? errorId : undefined}
          />
        ) : (
          <div />
        )}
      </div>
      {warns && (
        <p id={errorId} className="field-error">
          <FontAwesomeIcon icon={faTriangleExclamation} aria-hidden />
          End Date is before Start Date, so the resume leaves it out.
        </p>
      )}
      {shows("isCurrent") && (
        <div className="check">
          <input
            id={currentId}
            name="isCurrent"
            type="checkbox"
            checked={entry.isCurrent}
            onChange={event => onCurrentChange(event.target.checked)}
          />
          <Label htmlFor={currentId}>{currentLabel}</Label>
        </div>
      )}
      {noStart && (
        <p id={noteId} className="note">
          Add a Start Date to show “Present” in the resume.
        </p>
      )}
    </div>
  );
}

export default EntryDates;
