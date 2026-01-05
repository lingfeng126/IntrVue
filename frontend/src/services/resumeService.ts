import api from './api';
import { Resume, ResumeCreate } from '../types/resume';

export const getResumes = async (): Promise<Resume[]> => {
  const response = await api.get('/resumes/');
  return response.data;
};

export const getResume = async (id: string): Promise<Resume> => {
  const response = await api.get(`/resumes/${id}`);
  return response.data;
};

export const createResume = async (resume: ResumeCreate): Promise<Resume> => {
  const response = await api.post('/resumes/', resume);
  return response.data;
};

export const deleteResume = async (id: string): Promise<void> => {
  await api.delete(`/resumes/${id}`);
};
