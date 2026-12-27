import type { Certification as CertificationEntry } from "@/types";
import UserInput from "../UserInput";
import EntryCard from "../EntryCard";
import { Button } from "@/components/ui/button";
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
      <h1 className="text-3xl font-semibold border-b-4 border-gray-700 mb-5">
        Certifications
      </h1>

      <div className="flex flex-col gap-4">
        {certifications.map((entry, index) => (
          <EntryCard
            key={index}
            title={`Certification ${index + 1}`}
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
          </EntryCard>
        ))}

        <Button className="w-full cursor-pointer" onClick={addEntry}>
          {certifications.length === 0
            ? "Add Certification"
            : "Add Another Certification"}
        </Button>
      </div>
    </div>
  );
};

export default Certification;
