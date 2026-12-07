import type { PersonalInfo, Resume, WorkExperiences } from "@/types";

export const personalInfo: PersonalInfo = {
  firstName: "John",
  lastName: "Smith",
  middleName: "",
  jobTitle: "Experienced Technology Executive",
  email: "help@enhanvecv.com",
  contactNumber: "+63 927 141 8624",
  location: "San Francisco, California",
  linkedIn: "linkedin.com",
  website: "github.com",
  summary: `Lorem ipsum dolor sit amet consectetur, adipisicing elit. Cupiditate accusantium fugit dolorem, nihil tenetur veniam voluptates minus sunt magni repellendus.`,
};

export const workExperience: WorkExperiences = [{
  jobTitle: "Account Director",
  employer: "Edelman",
  location: "San Francisco, California",
  startDate: "2019-09-12",
  endDate: "2023-09-12",
  isCurrent: false,
  highlights: `Lorem ipsum dolor sit amet consectetur, adipisicing elit. Cupiditate accusantium fugit dolorem, nihil tenetur veniam voluptates minus sunt magni repellendus.`,
  responsibilities: [

  ]
}];

export const sampleResume: Resume = {
  personalInfo: { ...personalInfo },
  workExperience,
};