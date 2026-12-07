export type PersonalInfo = {
  firstName: string,
  lastName: string,
  middleName?: string,
  jobTitle: string,
  email: string,
  contactNumber: string,
  location: string,
  linkedIn: string,
  website: string,
  summary: string
};

export type WorkExperience = {
  jobTitle: string
  employer: string,
  location?: string,
  startDate: string,
  endDate: string,
  isCurrent: boolean,
  responsibilities?: Array<string>,
  highlights?: string,
}
export type WorkExperiences = Array<WorkExperience>

export type Resume = {
  personalInfo: PersonalInfo,
  workExperience: WorkExperiences,
}

