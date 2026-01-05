export interface Experience {
  title: string;
  company: string;
  start_date: string;
  end_date?: string;
  description: string;
}

export interface Education {
  degree: string;
  institution: string;
  graduation_year: string;
}

export interface Project {
  name: string;
  description: string;
  technologies: string[];
}

export interface SkillCategory {
  name: string;
  skills: string[];
}

export interface Resume {
  id: string;
  title: string;
  full_name: string;
  email: string;
  phone?: string;
  summary?: string;
  skills: string[];
  skill_categories?: SkillCategory[];
  experience: Experience[];
  education: Education[];
  projects: Project[];
  created_at: string;
  updated_at: string;
}

export interface ResumeCreate {
  title: string;
  full_name: string;
  email: string;
  phone?: string;
  summary?: string;
  skills: string[];
  skill_categories?: SkillCategory[];
  experience: Experience[];
  education: Education[];
  projects: Project[];
}
