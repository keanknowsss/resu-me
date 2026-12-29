import type { Certification as CertificationEntry } from "@/types";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import AddButton from "../AddButton";
import { createCertificationEntry } from "@/lib/certification";
import { useEntries } from "@/lib/entries";
import { useTemplateFields } from "@/lib/template";

type CertificationField = keyof CertificationEntry;

const Certification = () => {
  const shows = useTemplateFields("certifications");
  const {
    entries: certifications,
    updateEntries: updateCertifications,
    addEntry,
    removeEntry,
  } = useEntries("certifications", createCertificationEntry);

  function handleChange(
    index: number,
    name: CertificationField,
    value: string
  ) {
    updateCertifications(prev =>
      prev.map((entry, i) => (i === index ? { ...entry, [name]: value } : entry))
    );
  }

  return (
    <div className="fields-container">
      <h1>Certifications</h1>

      <div className="entries">
        {certifications.map((entry, index) => (
          <EntryCard
            key={index}
            heading={`Certification ${index + 1}`}
            name={entry.name}
            onRemove={() => removeEntry(index)}
          >
            {shows("name") && (
              <UserInput
                id={`certification-name-${index}`}
                name="name"
                label="Name"
                value={entry.name}
                onChange={(e) => handleChange(index, "name", e.target.value)}
              />
            )}
            <div className="row row-issuer">
            {shows("issuer") && (
              <UserInput
                id={`certification-issuer-${index}`}
                name="issuer"
                label="Issuer"
                value={entry.issuer}
                onChange={(e) => handleChange(index, "issuer", e.target.value)}
              />
            )}
            {shows("year") && (
              <UserInput
                id={`certification-year-${index}`}
                name="year"
                label="Year"
                value={entry.year}
                onChange={(e) => handleChange(index, "year", e.target.value)}
              />
            )}
            </div>
          </EntryCard>
        ))}

        <AddButton onClick={addEntry}>
          {certifications.length === 0
            ? "Add Certification"
            : "Add Another Certification"}
        </AddButton>
      </div>
    </div>
  );
};

export default Certification;
