import { Text, View } from "@react-pdf/renderer";
import type { Styles } from "@react-pdf/renderer";
import type { ComponentProps, ReactNode } from "react";
import { descriptionHasText, paragraphHasText } from "@/lib/description";
import type {
  Description,
  DescriptionParagraph,
} from "@/types";

type HyphenationCallback = ComponentProps<typeof Text>["hyphenationCallback"];

type DescriptionStyles = Record<
  | "body"
  | "paragraph"
  | "blockGap"
  | "bullets"
  | "bulletRow"
  | "bullet"
  | "bulletContent"
  | "bold"
  | "italic",
  Styles[string]
>;

function Paragraph({
  paragraph,
  spaced,
  styles,
  hyphenationCallback,
}: {
  paragraph: DescriptionParagraph;
  spaced?: boolean;
  styles: DescriptionStyles;
  hyphenationCallback?: HyphenationCallback;
}) {
  return (
    <Text
      style={[
        styles.body,
        /* Only a blank line needs its height set. react-pdf loses lines when it
           splits a View holding a Text with a `minHeight`. */
        paragraphHasText(paragraph) ? {} : styles.paragraph,
        spaced ? styles.blockGap : {},
      ]}
      hyphenationCallback={hyphenationCallback}
    >
      {paragraph.content?.map(({ text, marks = [] }, index) => (
        <Text key={index} style={marks.map(({ type }) => styles[type])}>
          {text}
        </Text>
      ))}
    </Text>
  );
}

function BulletRow({
  children,
  styles,
}: {
  children: ReactNode;
  styles: DescriptionStyles;
}) {
  return (
    <View style={styles.bulletRow}>
      <Text style={styles.bullet}>•</Text>
      {children}
    </View>
  );
}

/** Draws a Description in the styles of the Template's document. */
export function DescriptionContent({
  description,
  styles,
  hyphenationCallback,
  flush = false,
}: {
  description: Description;
  styles: DescriptionStyles;
  hyphenationCallback?: HyphenationCallback;
  /** No gap above a paragraph that comes first. */
  flush?: boolean;
}) {
  if (!descriptionHasText(description)) return null;

  return description.content.map((block, index) => {
    if (block.type === "paragraph") {
      // Set apart from the heading above, or from the bullets above.
      const spaced =
        index === 0 ? !flush : description.content[index - 1].type === "bulletList";

      return (
        <Paragraph
          key={index}
          paragraph={block}
          spaced={spaced}
          styles={styles}
          hyphenationCallback={hyphenationCallback}
        />
      );
    }

    const items = block.content.filter(item => item.content.some(paragraphHasText));

    return items.length > 0 ? (
      <View key={index} style={styles.bullets}>
        {items.map((item, itemIndex) => (
          <BulletRow key={itemIndex} styles={styles}>
            <View style={styles.bulletContent}>
              {item.content.map((paragraph, paragraphIndex) => (
                <Paragraph
                  key={paragraphIndex}
                  paragraph={paragraph}
                  styles={styles}
                  hyphenationCallback={hyphenationCallback}
                />
              ))}
            </View>
          </BulletRow>
        ))}
      </View>
    ) : null;
  });
}
