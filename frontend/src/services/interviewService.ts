import api from './api';
import { InterviewSession, InterviewSessionCreate } from '../types/interview';

export const createInterviewSession = async (sessionData: InterviewSessionCreate): Promise<InterviewSession> => {
  const response = await api.post('/interviews/', sessionData);
  return response.data;
};

export const getInterviewSession = async (sessionId: string): Promise<InterviewSession> => {
  const response = await api.get(`/interviews/${sessionId}`);
  return response.data;
};

export const getInterviewSessions = async (): Promise<InterviewSession[]> => {
  const response = await api.get('/interviews/');
  return response.data;
};

export const sendMessage = async (sessionId: string, content: string): Promise<InterviewSession> => {
  const response = await api.post(`/interviews/${sessionId}/messages`, { content });
  return response.data;
};

export const endInterviewSession = async (sessionId: string): Promise<InterviewSession> => {
  const response = await api.post(`/interviews/${sessionId}/end`);
  return response.data;
};

export const deleteInterviewSession = async (sessionId: string): Promise<void> => {
  await api.delete(`/interviews/${sessionId}`);
};

export const toggleInterviewHighlight = async (sessionId: string): Promise<InterviewSession> => {
  const response = await api.patch(`/interviews/${sessionId}/highlight`);
  return response.data;
};

export const transcribeAudio = async (audioBlob: Blob): Promise<{ text: string }> => {
  const formData = new FormData();
  formData.append('file', audioBlob, 'recording.webm');
  
  const response = await api.post('/interviews/transcribe', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};
