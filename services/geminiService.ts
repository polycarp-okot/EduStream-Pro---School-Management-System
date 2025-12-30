
import { GoogleGenAI, Type } from "@google/genai";

// Initialize AI with the standard pattern and mandatory process.env.API_KEY
const getAIInstance = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateStudentReport = async (studentData: any) => {
  const ai = getAIInstance();
  const prompt = `Generate a professional academic progress report for a student with the following details: 
  Name: ${studentData.firstName} ${studentData.lastName}, 
  Grade: ${studentData.grade}, 
  GPA: ${studentData.gpa}, 
  Attendance: ${studentData.attendance}%. 
  The report should be encouraging yet objective, covering academic performance and engagement.`;

  try {
    // Calling generateContent with correct parameters and avoiding maxOutputTokens without thinkingBudget
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });
    return response.text;
  } catch (error) {
    console.error("AI Report Generation Error:", error);
    return "Error generating report. Please check API key configuration.";
  }
};

export const analyzeSchoolStats = async (stats: any) => {
  const ai = getAIInstance();
  const prompt = `Analyze these school metrics and provide 3 actionable insights for improvement:
  Total Students: ${stats.totalStudents}, 
  Average GPA: ${stats.avgGPA}, 
  Average Attendance: ${stats.avgAttendance}%,
  Teachers: ${stats.totalTeachers}.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            insights: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });
    // response.text is a property, correct usage per SDK docs
    return JSON.parse(response.text || '{"insights": []}');
  } catch (error) {
    console.error("AI Insight Error:", error);
    return { insights: ["Unable to fetch AI insights at this time."] };
  }
};
