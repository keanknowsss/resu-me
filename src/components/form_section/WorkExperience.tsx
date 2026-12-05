import { useResumeContext } from "@/ResumeContext";
import UserInput from "../UserInput";
import { Button } from "@/components/ui/button";
import type { WorkExperience as WorkExperienceEntry } from "@/types";

type WorkExperienceTextField = Exclude<
  keyof WorkExperienceEntry,
  "location" | "isCurrent" | "responsibilities"
>;

function createBlankWorkExperience(): WorkExperienceEntry {
  return {
    jobTitle: "",
    employer: "",
    location: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
    highlights: "",
    responsibilities: [],
  };
}

const WorkExperience = () => {
  const { workExperience, setWorkExperience } = useResumeContext();

  function handleChange(
    index: number,
    name: WorkExperienceTextField,
    value: string
  ) {
    setWorkExperience(prev =>
      prev.map((exp, i) => (i === index ? { ...exp, [name]: value } : exp))
    );
  }

  function handleResponsibilityChange(
    index: number,
    responsibilityIndex: number,
    value: string
  ) {
    setWorkExperience(prev =>
      prev.map((exp, i) => {
        if (i !== index) return exp;

        const responsibilities = [...(exp.responsibilities ?? [])];
        responsibilities[responsibilityIndex] = value;

        return { ...exp, responsibilities };
      })
    );
  }

  function addResponsibility(index: number) {
    setWorkExperience(prev =>
      prev.map((exp, i) =>
        i === index
          ? { ...exp, responsibilities: [...(exp.responsibilities ?? []), ""] }
          : exp
      )
    );
  }

  function removeResponsibility(index: number, responsibilityIndex: number) {
    setWorkExperience(prev =>
      prev.map((exp, i) =>
        i === index
          ? {
              ...exp,
              responsibilities: (exp.responsibilities ?? []).filter(
                (_, r) => r !== responsibilityIndex
              ),
            }
          : exp
      )
    );
  }

  function addWorkExperience() {
    setWorkExperience(prev => [...prev, createBlankWorkExperience()]);
  }

  function removeWorkExperience(index: number) {
    setWorkExperience(prev => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="fields-container">
      <h1 className="text-3xl font-semibold border-b-4 border-gray-700 mb-5">Work Experience</h1>

      <div className="flex flex-col gap-4">
        {workExperience.map((exp, index) => (
          <div key={index} className="bg-gray-50 border border-black p-5 rounded-md">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-semibold">Work Experience {index + 1}</h2>
              <Button
                variant="destructive"
                size="sm"
                className="cursor-pointer"
                onClick={() => removeWorkExperience(index)}
              >
                Remove
              </Button>
            </div>

            <div className="flex flex-col gap-7">
              <UserInput
                id={`job-title-${index}`}
                name="jobTitle"
                label="Job Title"
                value={exp.jobTitle}
                onChange={(e) => handleChange(index, "jobTitle", e.target.value)}
              />
              <UserInput
                id={`employer-${index}`}
                name="employer"
                label="Employer"
                value={exp.employer}
                onChange={(e) => handleChange(index, "employer", e.target.value)}
              />
              <div className="flex gap-4">
                <UserInput
                  id={`start-date-${index}`}
                  name="startDate"
                  label="Start Date"
                  type="date"
                  value={exp.startDate}
                  onChange={(e) => handleChange(index, "startDate", e.target.value)}
                  className="flex-1"
                />
                <UserInput
                  id={`end-date-${index}`}
                  name="endDate"
                  label="End Date"
                  type="date"
                  value={exp.endDate}
                  onChange={(e) => handleChange(index, "endDate", e.target.value)}
                  className="flex-1"
                />
              </div>
              <div className="flex flex-col gap-4">
                {(exp.responsibilities ?? []).map((responsibility, responsibilityIndex) => (
                  <UserInput
                    key={responsibilityIndex}
                    id={`responsibility-${index}-${responsibilityIndex}`}
                    name="responsibilities"
                    label={`Responsibility ${responsibilityIndex + 1}`}
                    value={responsibility}
                    onChange={(e) =>
                      handleResponsibilityChange(
                        index,
                        responsibilityIndex,
                        e.target.value
                      )
                    }
                    setShow={() => removeResponsibility(index, responsibilityIndex)}
                  />
                ))}
                <div className="pe-5">
                  <Button
                    variant="outline"
                    className="w-full cursor-pointer"
                    onClick={() => addResponsibility(index)}
                  >
                    Add Responsibility
                  </Button>
                </div>
              </div>
              <UserInput
                id={`highlights-${index}`}
                name="highlights"
                label="Highlights"
                type="textarea"
                value={exp.highlights}
                onChange={(e) => handleChange(index, "highlights", e.target.value)}
              />
            </div>
          </div>
        ))}

        <Button className="w-full cursor-pointer" onClick={addWorkExperience}>
          {workExperience.length === 0
            ? "Add Work Experience"
            : "Add Another Work Experience"}
        </Button>
      </div>
    </div>
  );
};

export default WorkExperience;
