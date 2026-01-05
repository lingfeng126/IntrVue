import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createResume } from '../services/resumeService';
import { ResumeCreate } from '../types/resume';
import { Plus, X } from 'lucide-react';
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

const ResumeForm: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ResumeCreate>({
    title: '',
    full_name: '',
    email: '',
    phone: '',
    summary: '',
    skills: [],
    experience: [],
    education: [],
    projects: [],
  });

  const [skillInput, setSkillInput] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        
        // Handle multilingual resume - prefer 'en', then 'zh', then 'fr', or fallback to root if not nested
        let resumeData = json;
        if (json.en || json.zh || json.fr) {
          resumeData = json.en || json.zh || json.fr;
        }

        const newFormData: ResumeCreate = {
          title: file.name.replace('.json', '') || 'Uploaded Resume',
          full_name: resumeData.name || '',
          email: resumeData.contact?.email || '',
          phone: resumeData.contact?.phone || '',
          summary: resumeData.about || '',
          skills: [],
          skill_categories: [],
          experience: Array.isArray(resumeData.experience) 
            ? resumeData.experience.map((exp: any) => ({
                title: exp.role || '',
                company: exp.company || '',
                start_date: exp.startDate || '',
                end_date: exp.endDate || '',
                description: exp.description || ''
              }))
            : [],
          education: Array.isArray(resumeData.education)
            ? resumeData.education.map((edu: any) => ({
                degree: edu.degree || '',
                institution: edu.institution || '',
                graduation_year: edu.year || ''
              }))
            : [],
          projects: Array.isArray(resumeData.projects)
            ? resumeData.projects.map((proj: any) => ({
                name: proj.title || '',
                description: proj.description || '',
                technologies: proj.technologies || []
              }))
            : []
        };

        // Handle skills - flatten for compatibility and keep categories structure
        if (Array.isArray(resumeData.skills)) {
          // Check if it's the category structure (array of objects with name and skills)
          if (resumeData.skills.length > 0 && typeof resumeData.skills[0] === 'object' && 'skills' in resumeData.skills[0]) {
            const categories = resumeData.skills.map((cat: any) => ({
              name: cat.name,
              skills: Array.isArray(cat.skills) ? cat.skills : []
            }));
            
            newFormData.skill_categories = categories;
            
            // Flatten all skills for the legacy list
            const allSkills = categories.flatMap((cat: any) => cat.skills);
            newFormData.skills = Array.from(new Set(allSkills)); // Remove duplicates
          } else {
            // Simple string array
            newFormData.skills = resumeData.skills;
          }
        }

        setFormData(newFormData);
        toast.success("Resume data imported successfully");
      } catch (error) {
        console.error('Error parsing JSON resume:', error);
        toast.error("Failed to parse JSON resume");
      }
    };
    reader.readAsText(file);
  };

  const handleAddSkill = () => {
    if (skillInput.trim()) {
      setFormData((prev) => ({ ...prev, skills: [...prev.skills, skillInput.trim()] }));
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  const handleSkillCategoryChange = (index: number, field: string, value: any) => {
    const newSkillCategories = [...(formData.skill_categories || [])];
    if (field === 'name') {
      newSkillCategories[index].name = value;
    } else if (field === 'skills') {
      newSkillCategories[index].skills = value;
    }
    setFormData((prev) => ({ ...prev, skill_categories: newSkillCategories }));
  };

  const handleAddSkillCategory = () => {
    setFormData((prev) => ({
      ...prev,
      skill_categories: [...(prev.skill_categories || []), { name: '', skills: [] }],
    }));
  };

  const handleRemoveSkillCategory = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      skill_categories: (prev.skill_categories || []).filter((_, i) => i !== index),
    }));
  };

  const handleExperienceChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const newExperience = [...formData.experience];
    newExperience[index] = { ...newExperience[index], [name]: value };
    setFormData((prev) => ({ ...prev, experience: newExperience }));
  };

  const handleAddExperience = () => {
    setFormData((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { title: '', company: '', start_date: '', end_date: '', description: '' },
      ],
    }));
  };

  const handleRemoveExperience = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index),
    }));
  };

  const handleEducationChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const newEducation = [...formData.education];
    newEducation[index] = { ...newEducation[index], [name]: value };
    setFormData((prev) => ({ ...prev, education: newEducation }));
  };

  const handleAddEducation = () => {
    setFormData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { degree: '', institution: '', graduation_year: '' },
      ],
    }));
  };

  const handleRemoveEducation = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  const handleProjectChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const newProjects = [...formData.projects];
    if (name === 'technologies') {
        newProjects[index] = { ...newProjects[index], technologies: value.split(',').map((t: string) => t.trim()) };
    } else {
        newProjects[index] = { ...newProjects[index], [name]: value };
    }
    setFormData((prev) => ({ ...prev, projects: newProjects }));
  };

  const handleAddProject = () => {
    setFormData((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        { name: '', description: '', technologies: [] },
      ],
    }));
  };

  const handleRemoveProject = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createResume(formData);
      toast.success("Resume created successfully")
      navigate('/');
    } catch (error) {
      console.error('Failed to create resume', error);
      toast.error("Failed to create resume")
    }
  };

  return (
    <div className="container mx-auto py-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-6">Create Resume</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Resume Identifier</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="title">Resume Title (e.g. "Backend Dev - 2024")</Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="My Awesome Resume"
                required
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Import / Export</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
                <Input 
                    type="file" 
                    accept=".json" 
                    onChange={handleFileUpload} 
                    className="w-full max-w-xs"
                />
                <span className="text-sm text-muted-foreground whitespace-nowrap">Import JSON</span>
            </div>
          </CardContent>
        </Card>

        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="summary">Summary</Label>
              <Textarea
                id="summary"
                name="summary"
                value={formData.summary}
                onChange={handleChange}
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Skills */}
        <Card>
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Skills</span>
              <Button type="button" variant="outline" size="sm" onClick={handleAddSkillCategory}>
                <Plus className="h-4 w-4 mr-1" /> Add Category
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             {/* Flat Skills List (Legacy/Simple) */}
            <div className="space-y-2">
                <Label>All Skills (Simple List)</Label>
                <div className="flex gap-2">
                <Input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    placeholder="Add a skill"
                    onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                    }
                    }}
                />
                <Button type="button" onClick={handleAddSkill}>Add</Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                {formData.skills.map((skill, index) => (
                    <Badge key={index} variant="secondary" className="px-3 py-1">
                    {skill}
                    <button
                        type="button"
                        onClick={() => handleRemoveSkill(index)}
                        className="ml-2 hover:text-destructive"
                    >
                        <X className="h-3 w-3" />
                    </button>
                    </Badge>
                ))}
                </div>
            </div>

            {/* Categorized Skills */}
            {formData.skill_categories && formData.skill_categories.map((category, index) => (
              <Card key={index} className="border border-muted p-4">
                <div className="flex justify-between items-center mb-2">
                  <Input
                    value={category.name}
                    onChange={(e) => handleSkillCategoryChange(index, 'name', e.target.value)}
                    placeholder="Category Name (e.g., Languages, Backend)"
                    className="font-medium max-w-[200px]"
                  />
                   <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive/90"
                      onClick={() => handleRemoveSkillCategory(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                </div>
                <div className="space-y-2">
                    <Label>Skills in this category (comma separated)</Label>
                    <Input
                        value={category.skills.join(', ')}
                        onChange={(e) => handleSkillCategoryChange(index, 'skills', e.target.value.split(',').map(s => s.trim()))}
                        placeholder="Python, Java, C++"
                    />
                </div>
              </Card>
            ))}
          </CardContent>
        </Card>

        {/* Experience */}
        <Card>
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Experience</span>
              <Button type="button" variant="outline" size="sm" onClick={handleAddExperience}>
                <Plus className="h-4 w-4 mr-1" /> Add Experience
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {formData.experience.map((exp, index) => (
              <div key={index} className="border p-4 rounded-md space-y-3 relative">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 text-destructive hover:text-destructive/90"
                  onClick={() => handleRemoveExperience(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input
                      name="title"
                      value={exp.title}
                      onChange={(e) => handleExperienceChange(index, e)}
                      placeholder="Software Engineer"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Company</Label>
                    <Input
                      name="company"
                      value={exp.company}
                      onChange={(e) => handleExperienceChange(index, e)}
                      placeholder="Acme Corp"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date</Label>
                    <Input
                      name="start_date"
                      value={exp.start_date}
                      onChange={(e) => handleExperienceChange(index, e)}
                      placeholder="2020-01"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Date</Label>
                    <Input
                      name="end_date"
                      value={exp.end_date}
                      onChange={(e) => handleExperienceChange(index, e)}
                      placeholder="Present"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    name="description"
                    value={exp.description}
                    onChange={(e) => handleExperienceChange(index, e)}
                    rows={3}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Education */}
        <Card>
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Education</span>
              <Button type="button" variant="outline" size="sm" onClick={handleAddEducation}>
                <Plus className="h-4 w-4 mr-1" /> Add Education
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {formData.education.map((edu, index) => (
              <div key={index} className="border p-4 rounded-md space-y-3 relative">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 text-destructive hover:text-destructive/90"
                  onClick={() => handleRemoveEducation(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Institution</Label>
                    <Input
                      name="institution"
                      value={edu.institution}
                      onChange={(e) => handleEducationChange(index, e)}
                      placeholder="University of Tech"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Degree</Label>
                    <Input
                      name="degree"
                      value={edu.degree}
                      onChange={(e) => handleEducationChange(index, e)}
                      placeholder="Bachelor of Science"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Graduation Year</Label>
                  <Input
                    name="graduation_year"
                    value={edu.graduation_year}
                    onChange={(e) => handleEducationChange(index, e)}
                    placeholder="2020"
                    required
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Projects */}
        <Card>
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Projects</span>
              <Button type="button" variant="outline" size="sm" onClick={handleAddProject}>
                <Plus className="h-4 w-4 mr-1" /> Add Project
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {formData.projects.map((proj, index) => (
              <div key={index} className="border p-4 rounded-md space-y-3 relative">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 text-destructive hover:text-destructive/90"
                  onClick={() => handleRemoveProject(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
                <div className="space-y-2">
                  <Label>Project Name</Label>
                  <Input
                    name="name"
                    value={proj.name}
                    onChange={(e) => handleProjectChange(index, e)}
                    placeholder="Project Title"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    name="description"
                    value={proj.description}
                    onChange={(e) => handleProjectChange(index, e)}
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Technologies (comma separated)</Label>
                  <Input
                    name="technologies"
                    value={proj.technologies.join(', ')}
                    onChange={(e) => handleProjectChange(index, e)}
                    placeholder="React, Node.js, MongoDB"
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button variant="outline" type="button" onClick={() => navigate('/')}>
            Cancel
          </Button>
          <Button type="submit">
            Save Resume
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ResumeForm;
