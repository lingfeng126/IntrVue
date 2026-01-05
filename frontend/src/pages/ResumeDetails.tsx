import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getResume } from '../services/resumeService';
import { Resume } from '../types/resume';
import { ArrowLeft, Mail, Phone, Calendar, Building, GraduationCap, Code, Briefcase } from 'lucide-react';
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

const ResumeDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchResume(id);
    }
  }, [id]);

  const fetchResume = async (resumeId: string) => {
    try {
      const data = await getResume(resumeId);
      setResume(data);
    } catch (error) {
      console.error('Failed to fetch resume', error);
      setError('Failed to fetch resume details.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-muted-foreground animate-pulse">Loading...</div>
      </div>
    );
  }

  if (error || !resume) {
    return (
      <div className="container mx-auto p-4 max-w-3xl">
        <div className="flex justify-center items-center h-64 flex-col gap-4">
          <div className="text-xl text-destructive">{error || 'Resume not found'}</div>
          <Button variant="outline" onClick={() => navigate('/')}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Resumes
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-4xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Resume Details</h1>
      </div>

      {/* Header Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">{resume.full_name}</h2>
              <div className="flex flex-wrap gap-4 mt-2 text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Mail className="h-4 w-4" />
                  <span>{resume.email}</span>
                </div>
                {resume.phone && (
                  <div className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    <span>{resume.phone}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button asChild>
                <Link to={`/interview/new?resumeId=${resume.id}`}>
                  Start Interview
                </Link>
              </Button>
            </div>
          </div>
          
          {resume.summary && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-2">Professional Summary</h3>
              <p className="text-muted-foreground whitespace-pre-line">{resume.summary}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Skills */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5 text-primary" />
            Skills
          </CardTitle>
        </CardHeader>
        <CardContent>
          {resume.skill_categories && resume.skill_categories.length > 0 ? (
            <div className="space-y-4">
              {resume.skill_categories.map((category, idx) => (
                <div key={idx}>
                  <h4 className="font-medium text-sm text-muted-foreground mb-2">{category.name}</h4>
                  <div className="flex flex-wrap gap-2">
                    {category.skills.map((skill, i) => (
                      <Badge key={i} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {resume.skills.map((skill, i) => (
                <Badge key={i} variant="secondary">{skill}</Badge>
              ))}
              {resume.skills.length === 0 && <p className="text-muted-foreground italic">No skills listed</p>}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Experience */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            Experience
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {resume.experience.length > 0 ? (
            resume.experience.map((exp, index) => (
              <div key={index} className="relative pl-4 border-l-2 border-muted pb-6 last:pb-0">
                <div className="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-background border-2 border-primary" />
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-lg">{exp.title}</h3>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Building className="h-4 w-4" />
                      <span>{exp.company}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground bg-secondary/50 px-2 py-1 rounded">
                    <Calendar className="h-3 w-3" />
                    <span>{exp.start_date} - {exp.end_date || 'Present'}</span>
                  </div>
                </div>
                <p className="text-muted-foreground whitespace-pre-line text-sm mt-2">{exp.description}</p>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground italic">No experience listed</p>
          )}
        </CardContent>
      </Card>

      {/* Projects */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5 text-primary" />
            Projects
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {resume.projects.length > 0 ? (
            resume.projects.map((proj, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold text-lg">{proj.name}</h3>
                </div>
                <p className="text-muted-foreground text-sm">{proj.description}</p>
                {proj.technologies && proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {proj.technologies.map((tech, i) => (
                      <Badge key={i} variant="outline" className="text-xs">{tech}</Badge>
                    ))}
                  </div>
                )}
                {index < resume.projects.length - 1 && <Separator className="my-4" />}
              </div>
            ))
          ) : (
            <p className="text-muted-foreground italic">No projects listed</p>
          )}
        </CardContent>
      </Card>

      {/* Education */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            Education
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {resume.education.length > 0 ? (
            resume.education.map((edu, index) => (
              <div key={index} className="flex justify-between items-start border-b border-muted last:border-0 pb-4 last:pb-0">
                <div>
                  <h3 className="font-semibold">{edu.institution}</h3>
                  <p className="text-muted-foreground">{edu.degree}</p>
                </div>
                <Badge variant="secondary">{edu.graduation_year}</Badge>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground italic">No education listed</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ResumeDetails;
