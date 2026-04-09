const express = require('express');
const cors = require('cors');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Use API key from environment variable (Render) or hardcoded (for quick test)
const API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyAuv0FH0ukoiJxLsHldN6D3PoT-5RuUlH0';
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// Mock fallback generator
function generateMock(course, topic, level, numQuestions, type) {
  const questions = [];
  for (let i = 1; i <= numQuestions; i++) {
    questions.push(`Q${i}: Discuss the concept of ${topic} in the context of ${course}. Provide examples and explain your reasoning.`);
  }
  return {
    title: `${course}: Assignment on ${topic}`,
    description: `This assignment is designed for ${level} students to evaluate understanding of ${topic} (${type} format).`,
    objectives: [
      `Understand fundamental principles of ${topic}.`,
      `Apply ${topic} concepts to solve problems.`,
      `Analyze and evaluate different aspects of ${topic}.`
    ],
    questions,
    rubric: `- Correctness: 40%\n- Clarity and structure: 30%\n- Depth of analysis: 30%`
  };
}

app.post('/api/generate', async (req, res) => {
  const { course, topic, level, numQuestions, type } = req.body;

  try {
    const prompt = `You are an expert academic assistant. Create a structured assignment for a ${level} level ${course} course on the topic "${topic}". 
Assignment type: ${type}. Number of questions: ${numQuestions}.

Respond with a valid JSON object only (no markdown, no extra text) with exactly this structure:
{
  "title": "string",
  "description": "string",
  "objectives": ["string", "string", ...],
  "questions": ["string", "string", ...],
  "rubric": "string"
}`;

    const result = await model.generateContent(prompt);
    let text = result.response.text();
    
    // Clean JSON if wrapped in markdown
    text = text.replace(/```json|```/g, '').trim();
    const assignment = JSON.parse(text);
    
    res.json(assignment);
  } catch (error) {
    console.error('Gemini error:', error.message);
    // Fallback to mock
    res.json(generateMock(course, topic, level, numQuestions, type));
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});