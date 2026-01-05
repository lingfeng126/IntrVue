import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getResumes, deleteResume } from '../services/resumeService';
import { Resume } from '../types/resume';
import { Trash2, Plus, FileText } from 'lucide-react';
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"

const ResumeList: React.FC = () => {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const data = await getResumes();
      setResumes(data);
    } catch (error) {
      console.error('Failed to fetch resumes', error);
      setError('Failed to fetch resumes. Please check if the backend is running.');
      toast.error("Failed to fetch resumes")
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteResume(id);
      setResumes(resumes.filter(r => r.id !== id));
      toast.success("Resume deleted successfully")
    } catch (error) {
      console.error('Failed to delete resume', error);
      toast.error("Failed to delete resume")
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-muted-foreground animate-pulse">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-destructive">{error}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">My Resumes</h1>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/interview/new">
              Start Interview
            </Link>
          </Button>
          <Button asChild>
            <Link to="/resumes/new">
              <Plus className="mr-2 h-4 w-4" />
              Create New
            </Link>
          </Button>
        </div>
      </div>

      {resumes.length === 0 ? (
        <div className="text-center text-muted-foreground mt-10 py-10 border-2 border-dashed rounded-lg">
          <p>No resumes found. Create one to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resumes.map((resume) => {
            const displaySkills = resume.skills.length > 0 
              ? resume.skills 
              : Array.from(new Set((resume.skill_categories || []).flatMap(c => c.skills)));

            return (
              <Card key={resume.id} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="flex justify-between items-start gap-2">
                    <div className="flex flex-col">
                      <span className="text-lg font-bold">{resume.title || resume.full_name}</span>
                      <span className="text-sm font-normal text-muted-foreground">{resume.full_name}</span>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow space-y-4">
                  <div>
                    <p className="text-sm font-medium mb-2">Top Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {displaySkills.slice(0, 5).map((skill, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {displaySkills.length > 5 && (
                        <Badge variant="outline" className="text-xs">
                          +{displaySkills.length - 5}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {resume.experience.length > 0 && (
                    <div>
                      <p className="text-sm font-medium">Latest Role</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {resume.experience[0].title} at {resume.experience[0].company}
                      </p>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex justify-between border-t pt-4">
                  <Button variant="ghost" size="sm" asChild>
                    <Link to={`/resumes/${resume.id}`}>
                      <FileText className="mr-2 h-4 w-4" />
                      View Details
                    </Link>
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the resume for {resume.full_name}.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(resume.id)} className="bg-destructive hover:bg-destructive/90">
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ResumeList;
