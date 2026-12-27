import { useResumeContext } from "@/ResumeContext";
import type { ActionSource } from "@/ResumeContext";
import UserInput from "../UserInput";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { addedNotice, removedNotice } from "@/lib/entries";
import { useTemplateFields } from "@/lib/template";

const PersonalInformation = () => {
  const shows = useTemplateFields("personalInfo");
  const { resume, updateSection, undoneField } = useResumeContext();
  const { personalInfo } = resume;
  const [hasLinkedIn, setHasLinkedIn] = useState<boolean>(false);
  const [hasWebsite, setHasWebsite] = useState<boolean>(false);

  // A field with a value is shown, as is one an Undo points at, to be focused.
  if ((personalInfo.linkedIn || undoneField === "linkedin") && !hasLinkedIn) setHasLinkedIn(true);
  if ((personalInfo.website || undoneField === "website") && !hasWebsite) setHasWebsite(true);

  function updatePersonalInfo(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;

    updateSection("personalInfo", current => ({ ...current, [name]: value }));
  }

  function toggleLinkedIn(show: boolean) {
    updateSection("personalInfo", current => ({ ...current, linkedIn: "" }), {
      field: "linkedin",
    });
    setHasLinkedIn(show);
  }

  function toggleWebsite(show: boolean) {
    updateSection("personalInfo", current => ({ ...current, website: "" }), {
      field: "website",
    });
    setHasWebsite(show);
  }

  function updateWebsites(
    update: (current: string[]) => string[],
    action?: ActionSource
  ) {
    updateSection(
      "personalInfo",
      current => ({ ...current, additionalWebsites: update(current.additionalWebsites) }),
      action
    );
  }

  function updateAdditionalWebsite(index: number, value: string) {
    updateWebsites(current => current.map((website, i) => (i === index ? value : website)));
  }

  function addWebsite() {
    updateWebsites(current => [...current, ""], {
      field: null,
      notice: addedNotice("website"),
    });
  }

  function removeWebsite(index: number) {
    updateWebsites(current => current.filter((_, i) => i !== index), {
      field: `additional-website-${index}`,
      notice: removedNotice("website"),
    });
  }

  return (
    <div className="fields-container">
      <h1 className="text-3xl font-semibold border-b-4 border-gray-700 mb-5">
        Personal Information
      </h1>
      <div className="flex flex-col gap-7">
        {shows("firstName") && (
          <UserInput
            id="first-name"
            name="firstName"
            label="First Name"
            value={personalInfo.firstName}
            onChange={updatePersonalInfo}
          />
        )}
        {shows("middleName") && (
          <UserInput
            id="middle-name"
            name="middleName"
            label="Middle Name"
            value={personalInfo.middleName}
            onChange={updatePersonalInfo}
          />
        )}
        {shows("lastName") && (
          <UserInput
            id="last-name"
            name="lastName"
            label="Last Name"
            value={personalInfo.lastName}
            onChange={updatePersonalInfo}
          />
        )}
        {shows("jobTitle") && (
          <UserInput
            id="job-title"
            name="jobTitle"
            label="Job Title"
            value={personalInfo.jobTitle}
            onChange={updatePersonalInfo}
          />
        )}
        {shows("email") && (
          <UserInput
            id="email"
            name="email"
            label="Email Address"
            type="email"
            value={personalInfo.email}
            onChange={updatePersonalInfo}
          />
        )}
        {shows("contactNumber") && (
          <UserInput
            id="contact-number"
            name="contactNumber"
            label="Contact Number"
            type="tel"
            value={personalInfo.contactNumber}
            onChange={updatePersonalInfo}
          />
        )}
        {shows("location") && (
          <UserInput
            id="location"
            name="location"
            label="Location"
            value={personalInfo.location}
            onChange={updatePersonalInfo}
          />
        )}

        {shows("linkedIn") && hasLinkedIn && (
          <UserInput
            id="linkedin"
            name="linkedIn"
            label="LinkedIn"
            value={personalInfo.linkedIn}
            onChange={updatePersonalInfo}
            setShow={toggleLinkedIn}
          />
        )}
        {shows("website") && hasWebsite && (
          <UserInput
            id="website"
            name="website"
            label="Website"
            value={personalInfo.website}
            onChange={updatePersonalInfo}
            setShow={toggleWebsite}
          />
        )}
        {shows("additionalWebsites") &&
          personalInfo.additionalWebsites.map((website, index) => (
            <UserInput
              key={index}
              id={`additional-website-${index}`}
              name="additionalWebsites"
              label={`Additional Website ${index + 1}`}
              value={website}
              onChange={event => updateAdditionalWebsite(index, event.target.value)}
              setShow={() => removeWebsite(index)}
            />
          ))}
        {shows("summary") && (
          <UserInput
            id="summary"
            name="summary"
            label="Summary"
            type="textarea"
            value={personalInfo.summary}
            onChange={updatePersonalInfo}
          />
        )}

        {shows("linkedIn") && !hasLinkedIn && (
          <div className="pe-5">
            <Button
              className="w-full cursor-pointer"
              onClick={() => setHasLinkedIn(true)}
            >
              Add LinkedIn
            </Button>
          </div>
        )}
        {shows("website") && !hasWebsite && (
          <div className="pe-5">
            <Button
              className="w-full cursor-pointer"
              onClick={() => setHasWebsite(true)}
            >
              Add Website
            </Button>
          </div>
        )}
        {shows("additionalWebsites") && (
          <div className="pe-5">
            <Button className="w-full cursor-pointer" onClick={addWebsite}>
              Add Another Website
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PersonalInformation;
