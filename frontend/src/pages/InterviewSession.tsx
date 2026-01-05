import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { getInterviewSession, sendMessage, endInterviewSession } from '../services/interviewService';
import { InterviewSession as IInterviewSession, Message } from '../types/interview';
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, User, Bot, Loader2, Square, FileText, Mic } from 'lucide-react';
import { toast } from "sonner"
import { InterviewReportView } from '../components/InterviewReportView';
import { transcribeAudio } from '../services/interviewService';

const InterviewSession: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<IInterviewSession | null>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [ending, setEnding] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  
  // Audio visualization
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const [audioVolume, setAudioVolume] = useState(0);

  useEffect(() => {
    if (id) {
      fetchSession(id);
    }
    return () => {
      cleanupAudio();
    };
  }, [id]);

  const cleanupAudio = () => {
     // Cleanup media recorder tracks
     if (mediaRecorderRef.current && mediaRecorderRef.current.stream) {
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      }
      
      // Cleanup visualization
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (sourceRef.current) {
        sourceRef.current.disconnect();
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
      
      mediaRecorderRef.current = null;
      audioContextRef.current = null;
      analyserRef.current = null;
      sourceRef.current = null;
      setAudioVolume(0);
  };

  useEffect(() => {
    scrollToBottom();
  }, [session?.messages]);

  // Auto-resize textarea logic
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      // Limit to approx 5 lines (assuming ~24px per line + padding)
      // Standard line height 20px, padding 8px top/bottom. 
      // 1 line ~ 36-40px. 5 lines ~ 120-130px.
      textareaRef.current.style.height = `${scrollHeight}px`;
    }
  }, [input]);

  const fetchSession = async (sessionId: string) => {
    try {
      const data = await getInterviewSession(sessionId);
      setSession(data);
    } catch (error) {
      console.error('Failed to fetch interview session', error);
      toast.error("Failed to load interview session")
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 48000,
          channelCount: 1
        }
      });
      
      // DEBUG: Check audio tracks
      const audioTracks = stream.getAudioTracks();
      console.log('Audio tracks:', audioTracks);
      if (audioTracks.length > 0) {
        console.log('Track 0:', audioTracks[0].label, 'Enabled:', audioTracks[0].enabled, 'Muted:', audioTracks[0].muted);
        if (audioTracks[0].muted) {
            toast.warning("Microphone track is muted by the browser/OS");
        }
      } else {
        toast.error("No audio tracks found on stream");
        return;
      }

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") 
        ? "audio/webm;codecs=opus" 
        : "audio/webm";
      
      console.log('Using MIME type:', mimeType);

      // Increase bits per second to 128kbps for better quality
      mediaRecorderRef.current = new MediaRecorder(stream, { 
        mimeType,
        audioBitsPerSecond: 128000 
      });
      chunksRef.current = [];

      // Setup visualization
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioContext;
        const analyser = audioContext.createAnalyser();
        analyserRef.current = analyser;
        analyser.fftSize = 256;
        
        const source = audioContext.createMediaStreamSource(stream);
        sourceRef.current = source;
        source.connect(analyser);
        
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        dataArrayRef.current = dataArray;
        
        const updateVolume = () => {
          if (!analyserRef.current || !dataArrayRef.current) return;
          
          analyserRef.current.getByteFrequencyData(dataArrayRef.current as any);
          const average = dataArrayRef.current.reduce((a, b) => a + b) / dataArrayRef.current.length;
          setAudioVolume(average); // 0-255
          
          animationFrameRef.current = requestAnimationFrame(updateVolume);
        };
        
        updateVolume();
      } catch (err) {
        console.error("Error setting up audio visualization:", err);
      }

      mediaRecorderRef.current.ondataavailable = (e) => {
        console.log('Data available:', e.data.size, 'bytes');
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        // Cleanup visualization loop
        if (animationFrameRef.current) {
             cancelAnimationFrame(animationFrameRef.current);
             animationFrameRef.current = null;
        }
        
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        try {
          setIsTranscribing(true);
          const result = await transcribeAudio(blob);
          setInput(prev => (prev ? prev + ' ' : '') + result.text);
        } catch (err) {
          console.error("Transcription failed", err);
          toast.error("Failed to transcribe audio");
        } finally {
          setIsTranscribing(false);
          setAudioVolume(0);
          // Cleanup audio context and tracks
          cleanupAudio();
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone", err);
      toast.error("Could not access microphone");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (mediaRecorderRef.current.state !== "inactive") {
         mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !id || sending) return;

    const content = input.trim();
    setInput('');
    setSending(true);
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    // Optimistically add user message
    const tempUserMessage: Message = {
      id: 'temp-user',
      role: 'user',
      content: content,
      created_at: new Date().toISOString()
    };
    
    setSession(prev => prev ? {
      ...prev,
      messages: [...prev.messages, tempUserMessage]
    } : null);

    try {
      const updatedSession = await sendMessage(id, content);
      setSession(updatedSession);
    } catch (error) {
      console.error('Failed to send message', error);
      toast.error("Failed to send message")
      // Revert optimistic update or handle error state appropriately
      fetchSession(id); // Refresh to get correct state
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleEndInterview = async () => {
    if (!id || ending) return;
    
    setEnding(true);
    try {
      const updatedSession = await endInterviewSession(id);
      setSession(updatedSession);
      toast.success("Interview ended. Generating feedback...");
      if (updatedSession.report) {
        setShowReport(true);
      }
    } catch (error) {
      console.error('Failed to end interview', error);
      toast.error("Failed to end interview");
    } finally {
      setEnding(false);
    }
  };

  if (!session) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 h-[calc(100vh-80px)] max-w-4xl">
      <Card className="h-full flex flex-col shadow-lg border-muted">
        <CardHeader className="border-b bg-muted/20 pb-4 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-6 w-6 text-primary" />
              <span>AI Interviewer</span>
            </CardTitle>
            <div className="text-sm text-muted-foreground mt-1">
              {session.job_title ? `Role: ${session.job_title}` : 'Interview Session'}
            </div>
          </div>
          {session.status !== 'completed' && (
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={handleEndInterview} 
              disabled={ending || sending}
            >
              {ending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Square className="h-4 w-4 mr-2" />}
              End Interview
            </Button>
          )}
          {session.status === 'completed' && session.report && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowReport(true)}
              className="ml-2"
            >
              <FileText className="h-4 w-4 mr-2" />
              View Report
            </Button>
          )}
        </CardHeader>
        
        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
            <div className="space-y-4">
              {session.messages.filter(m => m.role !== 'system').map((message, index) => (
                <div
                  key={message.id || index}
                  className={`flex w-full ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div className={`flex gap-3 max-w-[80%] ${
                    message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}>
                    <Avatar className="h-8 w-8 mt-1">
                      {message.role === 'user' ? (
                        <>
                          <AvatarImage src="" />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            <User className="h-4 w-4" />
                          </AvatarFallback>
                        </>
                      ) : (
                        <>
                          <AvatarImage src="" />
                          <AvatarFallback className="bg-muted text-foreground">
                            <Bot className="h-4 w-4" />
                          </AvatarFallback>
                        </>
                      )}
                    </Avatar>
                    
                    <div className={`rounded-lg p-3 text-sm ${
                      message.role === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-muted text-foreground'
                    }`}>
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex justify-start w-full">
                  <div className="flex gap-3 max-w-[80%]">
                    <Avatar className="h-8 w-8 mt-1">
                      <AvatarFallback className="bg-muted text-foreground">
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-muted rounded-lg p-3 flex items-center">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </div>
                  </div>
                </div>
              )}
              {ending && (
                <div className="flex justify-center w-full my-4">
                  <div className="flex items-center gap-2 text-muted-foreground bg-muted/50 px-4 py-2 rounded-full text-sm">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating feedback...
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>

        <CardFooter className="border-t p-4 bg-background">
          <form onSubmit={handleSend} className="flex w-full gap-2 items-end">
            <Button
              type="button"
              variant={isRecording ? "destructive" : "secondary"}
              size="icon"
              className="mb-0.5 relative"
              onClick={toggleRecording}
              disabled={sending || ending || session.status === 'completed' || isTranscribing}
            >
              {isTranscribing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isRecording ? (
                <>
                  <Square className="h-4 w-4 relative z-10" />
                  <div 
                    className="absolute bottom-0 left-0 w-full bg-red-400 opacity-50 transition-all duration-75"
                    style={{ height: `${Math.min(100, (audioVolume / 128) * 100)}%` }} 
                  />
                </>
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </Button>
            <Textarea 
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={session.status === 'completed' ? "Interview completed" : "Type your answer..."}
              className="flex-1 min-h-[40px] max-h-[120px] resize-none py-3"
              disabled={sending || ending || session.status === 'completed'}
              autoFocus
              rows={1}
            />
            <Button 
              type="submit" 
              size="icon" 
              className="mb-0.5"
              disabled={!input.trim() || sending || ending || session.status === 'completed'}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardFooter>
      </Card>
      {showReport && session.report && (
        <InterviewReportView 
          report={session.report} 
          onClose={() => setShowReport(false)} 
        />
      )}
    </div>
  );
};

export default InterviewSession;
