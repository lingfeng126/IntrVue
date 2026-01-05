import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getInterviewSessions, deleteInterviewSession, toggleInterviewHighlight } from '../services/interviewService';
import { getResumes } from '../services/resumeService';
import { InterviewSession } from '../types/interview';
import { format } from 'date-fns';
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, Calendar, FileText, CheckCircle2, Clock, AlertCircle, Trash2, Star, Plus } from 'lucide-react';
import { toast } from "sonner"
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

interface SessionWithResume extends InterviewSession {
  resumeTitle?: string;
  resumeName?: string;
}

const InterviewHistory: React.FC = () => {
  const [sessions, setSessions] = useState<SessionWithResume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const [sessionsData, resumesData] = await Promise.all([
        getInterviewSessions(),
        getResumes()
      ]);
      
      const resumeMap = new Map(resumesData.map(r => [r.id, r]));

      // Map sessions to include resume details
      const sessionsWithResumes = sessionsData.map((session) => {
        const resume = resumeMap.get(session.resume_id);
        return {
          ...session,
          resumeTitle: resume?.title || 'Unknown Resume',
          resumeName: resume?.full_name || 'Unknown'
        };
      });

      // Sort highlighted sessions first
      const sortedSessions = sessionsWithResumes.sort((a, b) => {
        if (a.is_highlighted === b.is_highlighted) {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return a.is_highlighted ? -1 : 1;
      });

      setSessions(sortedSessions);
    } catch (error) {
      console.error('Failed to fetch interview history', error);
      setError('Failed to fetch interview history. Please check if the backend is running.');
      toast.error("Failed to load interview history");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteInterviewSession(id);
      setSessions(prev => prev.filter(s => s.id !== id));
      toast.success("Interview session deleted");
    } catch (error) {
      console.error('Failed to delete session', error);
      toast.error("Failed to delete session");
    }
  };

  const handleHighlight = async (id: string) => {
    try {
      const updatedSession = await toggleInterviewHighlight(id);
      setSessions(prev => {
        const updated = prev.map(s => s.id === id ? { ...s, is_highlighted: updatedSession.is_highlighted } : s);
        return updated.sort((a, b) => {
          if (a.is_highlighted === b.is_highlighted) {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          }
          return a.is_highlighted ? -1 : 1;
        });
      });
      toast.success(updatedSession.is_highlighted ? "Session highlighted" : "Highlight removed");
    } catch (error) {
      console.error('Failed to update highlight', error);
      toast.error("Failed to update highlight");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500 hover:bg-green-600"><CheckCircle2 className="w-3 h-3 mr-1" /> Completed</Badge>;
      case 'in_progress':
        return <Badge className="bg-blue-500 hover:bg-blue-600"><Clock className="w-3 h-3 mr-1" /> In Progress</Badge>;
      default:
        return <Badge variant="secondary"><AlertCircle className="w-3 h-3 mr-1" /> {status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-xl text-muted-foreground animate-pulse">Loading history...</div>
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
    <div className="container mx-auto py-8 max-w-5xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Interview History</h1>
          <p className="text-muted-foreground mt-1">Review your past interview sessions and performance reports</p>
        </div>
        <Button asChild>
          <Link to="/interview/new">
            <Plus className="mr-2 h-4 w-4" />
            New Interview
          </Link>
        </Button>
      </div>

      {sessions.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No interviews yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Start your first AI-powered mock interview to practice your skills and get feedback.
            </p>
            <Button asChild>
              <Link to="/interview/new">Start Interview</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {sessions.map((session) => (
            <Card key={session.id} className="overflow-hidden transition-all hover:shadow-md">
              <div className="flex flex-col md:flex-row">
                <div className="flex-grow p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 -ml-2"
                          onClick={() => handleHighlight(session.id)}
                        >
                          <Star
                            className={`h-5 w-5 ${
                              session.is_highlighted
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-muted-foreground hover:text-yellow-400"
                            }`}
                          />
                        </Button>
                        <h3 className="text-xl font-semibold">
                          {session.job_title || "Technical Interview"}
                        </h3>
                        {getStatusBadge(session.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground pl-8">
                        <span className="flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          {session.resumeTitle || "Resume"} ({session.resumeName})
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(session.created_at), 'PPP p')}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-muted/30 rounded-lg p-3 mb-4 text-sm ml-8">
                    <span className="font-semibold mr-2">Job Description:</span>
                    <span className="text-muted-foreground line-clamp-2">
                      {session.job_description}
                    </span>
                  </div>

                  {session.report && (
                    <div className="mb-4 ml-8">
                      <div className="text-sm font-semibold mb-2">Verdict</div>
                      <p className="text-sm text-muted-foreground">
                        {session.report.final_verdict}
                      </p>
                    </div>
                  )}
                </div>

                <div className="bg-muted/10 border-t md:border-t-0 md:border-l p-4 flex flex-row md:flex-col justify-center gap-3 min-w-[150px]">
                  <Button variant="default" size="sm" className="w-full" asChild>
                    <Link to={`/interview/${session.id}`}>
                      Continue / View
                    </Link>
                  </Button>
                  {session.status === 'completed' && session.report && (
                    <Button variant="outline" size="sm" className="w-full" asChild>
                      <Link to={`/interview/${session.id}?view=report`}>
                        <FileText className="mr-2 h-3 w-3" />
                        Report
                      </Link>
                    </Button>
                  )}
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="w-full text-destructive hover:text-destructive hover:bg-destructive/10">
                        <Trash2 className="mr-2 h-3 w-3" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the interview session and all associated data.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(session.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default InterviewHistory;
