import { Text, View } from "@react-pdf/renderer";
import type { Styles } from "@react-pdf/renderer";
import { Fragment } from "react";
import type { ReactNode } from "react";

/** An Entry's header, what may follow on the next Page, and whether it is let wrap. */
export type EntryParts = { head?: ReactNode; body?: ReactNode; tall: boolean };

/* Room the header of an Entry that wraps asks for below it: a few lines of its Description. */
const HEADER_PRESENCE = 33;

/**
 * A Section whose heading stays with the start of its first Entry. An Entry is
 * kept whole, unless it may not fit on a Page. Its Views are the column's own
 * children: react-pdf only moves one that has something above it.
 */
export function Section({
  title,
  entries,
  titleStyle,
  entryStyle,
  above = {},
  below = {},
}: {
  title: string;
  entries: EntryParts[];
  titleStyle: Styles[string];
  /** Spaces an Entry from the next. */
  entryStyle: Styles[string];
  /** Space around the Section. */
  above?: Styles[string];
  below?: Styles[string];
}) {
  return entries.map(({ head, body, tall }, index) => {
    const first = index === 0;
    const top = first ? above : {};
    const bottom = index === entries.length - 1 ? below : entryStyle;
    const heading = first && <Text style={titleStyle}>{title}</Text>;

    return tall ? (
      <Fragment key={index}>
        <View style={top} wrap={false} minPresenceAhead={HEADER_PRESENCE}>
          {heading}
          {head}
        </View>
        <View style={bottom}>{body}</View>
      </Fragment>
    ) : (
      <View key={index} style={[top, bottom]} wrap={false}>
        {heading}
        {head}
        {body}
      </View>
    );
  });
}
