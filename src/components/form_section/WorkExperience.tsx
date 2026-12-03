import { useResumeContext } from "@/ResumeContext";
import UserInput from "../UserInput";

const WorkExperience = () => {
  const { workExperience, setWorkExperience } = useResumeContext();

  function handleChange(name: string, value: string) {
    setWorkExperience(prev => prev.map(exp =>
      name === "highlights" && exp.highlights === value
        ? { ...exp, [name]: value }
        : { ...exp, [name]: value }
    ));
  }

  return (
    <div className="fields-container">
      <h1 className="text-3xl font-semibold border-b-4 border-gray-700 mb-5">Work Experience</h1>

      <div className="bg-gray-50 border border-black p-5 rounded-md mb-4">
        <div className="flex flex-col gap-7">
          {workExperience.map((exp, index) => (
            <div key={index} className="flex flex-col gap-7">
              <UserInput
                id="job-title"
                name="jobTitle"
                label="Job Title"
                value={exp.jobTitle || ""}
                onChange={(e) => handleChange("jobTitle", e.target.value)}
              />
              <UserInput
                id="employer"
                name="employer"
                label="Employer"
                value={exp.employer || ""}
                onChange={(e) => handleChange("employer", e.target.value)}
              />
              <div className="flex gap-4">
                <UserInput
                  id="start-date"
                  name="startDate"
                  label="Start Date"
                  type="date"
                  value={exp.startDate || ""}
                  onChange={(e) => handleChange("startDate", e.target.value)}
                  className="flex-1"
                />
                <UserInput
                  id="end-date"
                  name="endDate"
                  label="End Date"
                  type="date"
                  value={exp.endDate || ""}
                  onChange={(e) => handleChange("endDate", e.target.value)}
                  className="flex-1"
                />
              </div>
              <UserInput
                id="responsibilities"
                name="responsibilities"
                label="Responsibilities"
                value={exp.responsibilities ? exp.responsibilities[0] || "" : ""}
                onChange={(e) => handleChange("responsibilities", e.target.value)}
              />
              <UserInput
                id="highlights"
                name="highlights"
                label="Highlights"
                type="textarea"
                value={exp.highlights || ""}
                onChange={(e) => handleChange("highlights", e.target.value)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WorkExperience;