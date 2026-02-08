import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GOOGLE_GEMINI_API_KEY;

if (!API_KEY) {
  console.warn("VITE_GOOGLE_GEMINI_API_KEY is not set in .env file.");
}

const genAI = new GoogleGenerativeAI(API_KEY || "");

export const getGeminiModel = (modelName: string = "gemini-3.0-flash-001") => {
  return genAI.getGenerativeModel({ model: modelName });
};

export const generateSajuReport = async (sajuData: any, mbtiData: any) => {
  const model = getGeminiModel();
  
  const prompt = `
    사주 정보: ${JSON.stringify(sajuData)}
    MBTI 정보: ${JSON.stringify(mbtiData)}
    
    위 정보를 바탕으로 사용자의 성격, 적성, 대운에 대한 분석 리포트를 작성해주세요.
    말투는 전문적이면서도 친절하게 부탁합니다.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error generating report:", error);
    throw error;
  }
};
