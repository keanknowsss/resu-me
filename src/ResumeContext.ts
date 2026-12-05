import { createContext, useContext } from "react";
import type { PersonalInfo, WorkExperiences } from "@/types";


export type ResumeContextType = {
    personalInfo: PersonalInfo,
    setPersonalInfo: React.Dispatch<React.SetStateAction<PersonalInfo>>,
    workExperience: WorkExperiences,
    setWorkExperience: React.Dispatch<React.SetStateAction<WorkExperiences>>
};

export const ResumeContext = createContext<ResumeContextType|undefined>(undefined);

export function useResumeContext() {
    const resume = useContext(ResumeContext);

    if (!resume)
        throw new Error("useResumeContext must be used within ResumeProvider");

    return resume;
}