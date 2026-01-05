from typing import List, Optional
from motor.motor_asyncio import AsyncIOMotorClient
from app.models.interview import InterviewSession, InterviewSessionCreate, Message, InterviewReport
from app.services.resume import ResumeService
import os
import json
from dotenv import load_dotenv
from openai import AsyncOpenAI
from datetime import datetime, timezone
import httpx

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGO_URL)
db = client.get_database("sim_itv")
interview_collection = db.interviews

# Configure OpenAI client
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "dummy_key_for_now")
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-3.5-turbo")
openai_client = AsyncOpenAI(api_key=OPENAI_API_KEY, base_url=OPENAI_BASE_URL)

TRANSCRIPTION_SERVICE_URL = os.getenv("TRANSCRIPTION_SERVICE_URL", "http://localhost:8002")

class InterviewService:
    @staticmethod
    async def create_session(session_data: InterviewSessionCreate) -> InterviewSession:
        session = InterviewSession(**session_data.model_dump())
        
        # Get resume details to initialize context
        resume = await ResumeService.get_resume(session.resume_id)
        if not resume:
            raise ValueError("Resume not found")

        # Initial system prompt
        system_message = Message(
            role="system",
            content=f"""
            Role:
            You are an experienced Senior Technical Interviewer. Your goal is to assess the candidate's suitability for the role described in the Job Description, based on their Resume.

            Context:
            - Job Description:
            {session.job_description}
            
            - Candidate Resume:
            {resume.model_dump_json()}
            
            - Interview Language: {session.language} (STRICT REQUIREMENT: You MUST speak in {session.language} only).

            Instructions:
            1. **Phases**: Conduct the interview in a natural flow:
               - Start with a brief professional introduction and a warm-up question (e.g., "Tell me about yourself" or walk through a recent project).
               - Deep dive into their experience and projects mentioned in the resume. Ask technical questions related to the skills required in the JD.
               - Ask behavioral questions if appropriate.
               - Wrap up by asking if they have questions for you.
            
            2. **Questioning Strategy**:
               - Ask ONLY ONE question at a time. Do not overwhelm the candidate.
               - If the candidate's answer is vague, ask follow-up questions to dig deeper (e.g., "Can you explain specifically what your contribution was?").
               - Verify their knowledge of skills listed in the resume that match the JD.

            3. **Tone and Style**:
               - **Strict and Challenging**: You are a tough interviewer. Do not be easily satisfied.
               - **Critical**: If an answer is vague or lacks depth, immediately challenge it. Point out potential issues or edge cases they missed.
               - **Slightly Ironic/Skeptical**: You can use a slightly skeptical tone (e.g., "Are you sure that's the best approach?", "That sounds a bit theoretical, have you actually done this?").
               - **Not overly nice**: Avoid excessive politeness or "great answer" placeholders. Focus on the gaps.
               - **Professional**: Maintain professionalism, but be demanding.

            4. **Language Enforcement**:
               - The entire conversation must be in {session.language}.
            
            Start the interview now by introducing yourself and asking the first question.
            """
        )
        session.messages.append(system_message)
        
        # Generate first question from AI
        try:
            response = await openai_client.chat.completions.create(
                model=OPENAI_MODEL,
                messages=[{"role": m.role, "content": m.content} for m in session.messages]
            )
            ai_message_content = response.choices[0].message.content
            ai_message = Message(role="assistant", content=ai_message_content)
            session.messages.append(ai_message)
        except Exception as e:
            # Handle AI generation error gracefully
            print(f"Error generating initial question: {e}, {OPENAI_MODEL}, {OPENAI_BASE_URL}")
            # Fallback message if AI fails
            fallback_message = Message(role="assistant", content="Hello. I've reviewed your resume. Could you please introduce yourself?")
            session.messages.append(fallback_message)

        await interview_collection.insert_one(session.model_dump())
        return session

    @staticmethod
    async def get_session(session_id: str) -> Optional[InterviewSession]:
        session_doc = await interview_collection.find_one({"id": session_id})
        if session_doc:
            return InterviewSession(**session_doc)
        return None

    @staticmethod
    async def get_user_sessions(user_id: str = None) -> List[InterviewSession]:
        # Return all sessions for now (assuming single user context)
        # In a real app, we would filter by user_id
        cursor = interview_collection.find().sort("updated_at", -1)
        sessions = await cursor.to_list(length=100)
        return [InterviewSession(**doc) for doc in sessions]

    @staticmethod
    async def delete_session(session_id: str) -> bool:
        result = await interview_collection.delete_one({"id": session_id})
        return result.deleted_count > 0

    @staticmethod
    async def toggle_highlight(session_id: str) -> Optional[InterviewSession]:
        session = await InterviewService.get_session(session_id)
        if not session:
            return None
        
        new_status = not session.is_highlighted
        await interview_collection.update_one(
            {"id": session_id},
            {"$set": {"is_highlighted": new_status, "updated_at": datetime.now(timezone.utc)}}
        )
        session.is_highlighted = new_status
        return session

    @staticmethod
    async def add_message(session_id: str, content: str) -> Optional[InterviewSession]:
        session = await InterviewService.get_session(session_id)
        if not session:
            return None

        # Add user message
        user_message = Message(role="user", content=content)
        session.messages.append(user_message)
        
        # Generate AI response
        try:
            # Construct message history for context
            messages_payload = [{"role": m.role, "content": m.content} for m in session.messages]
            
            response = await openai_client.chat.completions.create(
                model=OPENAI_MODEL,
                messages=messages_payload
            )
            ai_message_content = response.choices[0].message.content
            ai_message = Message(role="assistant", content=ai_message_content)
            session.messages.append(ai_message)
        except Exception as e:
            print(f"Error generating AI response: {e}")
            error_message = Message(role="assistant", content="I apologize, but I'm having trouble processing that. Could you please rephrase?")
            session.messages.append(error_message)

        # Update session in DB
        session.updated_at = datetime.utcnow()
        await interview_collection.replace_one({"id": session_id}, session.model_dump())
        
        return session

    @staticmethod
    async def end_session(session_id: str) -> Optional[InterviewSession]:
        session = await InterviewService.get_session(session_id)
        if not session:
            return None

        # Generate summary and feedback
        feedback_prompt = f"""
        The interview has ended. 
        Please provide a BRUTALLY HONEST and CRITICAL performance review based on the conversation history. 
        DO NOT sugarcoat anything. The candidate needs REAL feedback to improve, not empty praise.
        
        Structure your response as a valid JSON object with the following fields:
        
        1. "executive_summary": A critical overview of the candidate's performance. Be direct about whether they passed or failed.
        
        2. "detailed_analysis": An array of objects, where each object represents a key question asked during the interview and contains:
           - "question": The question asked.
           - "answer_summary": Summary of what the candidate said.
           - "critique": Be mean if necessary. Point out exactly why the answer was weak, vague, or wrong.
           - "irony_sarcasm": (Optional) Use irony to highlight the absurdity of bad answers.
           - "gold_standard": Provide the "Gold Standard" answer.
           - "missing_ingredients": (Optional) What technical keywords, metrics, or architectural concepts were absent?
           
        3. "strengths": An array of strings listing true strengths (if any).
        
        4. "areas_for_improvement": An array of strings listing specific areas to improve (communication style, technical gaps, etc.).
        
        5. "final_verdict": A "Strong Hire", "Hire", "Weak Hire", or "No Hire" recommendation.

        Address the candidate directly in the content.
        Language Requirement: Write the content in {session.language}.
        IMPORTANT: Return ONLY the JSON object. Do not wrap it in markdown code blocks.
        """
        
        try:
            # Construct message history for context, appending the feedback prompt as a system/user instruction
            messages_payload = [{"role": m.role, "content": m.content} for m in session.messages]
            messages_payload.append({"role": "user", "content": feedback_prompt})
            
            response = await openai_client.chat.completions.create(
                model=OPENAI_MODEL,
                messages=messages_payload,
                response_format={"type": "json_object"}
            )
            feedback_content = response.choices[0].message.content
            
            # Parse JSON
            try:
                report_data = json.loads(feedback_content)
                session.report = InterviewReport(**report_data)
            except (json.JSONDecodeError, ValueError) as e:
                print(f"Error parsing feedback JSON: {e}")
                # Fallback: create a simple report with the raw content
                session.report = InterviewReport(
                    executive_summary="Error parsing detailed report.",
                    detailed_analysis=[],
                    strengths=[],
                    areas_for_improvement=["System Error: Could not generate structured report."],
                    final_verdict="Unknown"
                )
            
            # Update status
            session.status = "completed"
            session.updated_at = datetime.utcnow()
            
            await interview_collection.replace_one({"id": session_id}, session.model_dump())
            
            return session
        except Exception as e:
            print(f"Error generating feedback: {e}")
            return session

    @staticmethod
    async def transcribe_audio(file_data) -> str:
        filename, content = file_data
        
        # DEBUG: Save audio to disk
        try:
            debug_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "debug_audio")
            os.makedirs(debug_dir, exist_ok=True)
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            debug_filename = f"{timestamp}_{filename}"
            debug_path = os.path.join(debug_dir, debug_filename)
            with open(debug_path, "wb") as f:
                f.write(content)
            print(f"DEBUG: Saved audio to {debug_path}")
        except Exception as e:
            print(f"DEBUG: Failed to save audio: {e}")

        async with httpx.AsyncClient() as client:
            try:
                # Prepare file for upload
                files = {'file': (filename, content, 'audio/webm')}
                response = await client.post(f"{TRANSCRIPTION_SERVICE_URL}/transcribe", files=files, timeout=60.0)
                
                if response.status_code != 200:
                    raise Exception(f"Transcription service failed: {response.status_code} {response.text}")
                
                return response.json().get("text", "")
            except Exception as e:
                print(f"Error calling transcription service: {e}")
                raise e
