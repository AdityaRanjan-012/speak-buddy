const { OpenAI } = require('openai');

const client = new OpenAI({
    apiKey: process.env.GROK_API_KEY || process.env.GROQ_API_KEY || '',
    baseURL: 'https://api.groq.com/openai/v1',
});

// We recommend using a modern Groq model like llama-3.3-70b-versatile or mixtral-8x7b-32768
const MODEL_NAME = 'llama-3.3-70b-versatile';

/**
 * Parse JSON safely from response text.
 * The model sometimes wraps JSON in markdown code fences.
 * @param {string} text - The raw text from the model
 */
const parseJSON = (text) => {
    try {
        const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    } catch (err) {
        const match = text.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
        if (match) {
            return JSON.parse(match[0]);
        }
        console.error("AI Output:", text);
        throw new Error("Could not parse JSON from AI response.");
    }
};

/**
 * Helper to get completion text from Groq
 * @param {string} prompt
 * @returns {Promise<string>}
 */
const getCompletionText = async (prompt) => {
    const response = await client.chat.completions.create({
        model: MODEL_NAME,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
    });
    return response.choices[0].message.content;
};

/**
 * Generate interview questions based on interview type.
 * @param {string} interviewType - 'HR' | 'Managerial' | 'Technical'
 * @param {number} count - number of questions
 */
const generateInterviewQuestions = async (interviewType, count = 5) => {
    const prompt = `You are an experienced corporate recruiter conducting a ${interviewType} round interview.
Generate exactly ${count} realistic, professional interview questions suitable for a ${interviewType} interview.
Questions should be concise and directly relevant to corporate communication and professional skills.

Return ONLY a valid JSON array of strings (no extra text):
["Question 1?", "Question 2?", ...]`;

    const text = await getCompletionText(prompt);
    return parseJSON(text);
};

/**
 * Generate a practice scenario prompt for corporate speaking.
 * @param {string} scenario - e.g. 'Self Introduction'
 */
const generatePracticePrompt = async (scenario) => {
    const prompt = `You are a corporate communication coach.
Create a realistic workplace scenario prompt for: "${scenario}".
This prompt will instruct a professional on what to say/practice.
Keep it concise (2-3 sentences), professional, and actionable.

Return ONLY a valid JSON object:
{ "prompt": "...", "tips": ["tip1", "tip2", "tip3"] }`;

    const text = await getCompletionText(prompt);
    return parseJSON(text);
};

/**
 * Evaluate a user's spoken answer against an interview/practice question.
 * @param {string} question - The question that was asked
 * @param {string} transcript - User's spoken answer (converted to text)
 * @param {string} context - 'HR' | 'Managerial' | 'Technical' | scenario name
 */
const evaluateAnswer = async (question, transcript, context = 'HR') => {
    const prompt = `You are a corporate interview communication coach. Your role is to evaluate professional English communication.

Context: ${context} interview/practice
Question Asked: "${question}"
Candidate's Answer: "${transcript}"

Analyze the candidate's answer strictly for corporate communication quality.
Evaluate grammar, professional tone, clarity, and confidence indicators.

Return ONLY a valid JSON object with this exact structure (NO OTHER TEXT):
{
  "mistakes": ["list of grammar or phrasing mistakes found, be specific"],
  "correctedSentence": "grammatically corrected version of the answer",
  "professionalVersion": "rewritten in polished corporate English",
  "fluencyScore": 8,
  "confidenceScore": 7,
  "clarityScore": 9,
  "feedback": "2-3 sentences of specific, actionable, encouraging professional feedback"
}

Rules:
- fluencyScore, confidenceScore, clarityScore must be numbers between 0 and 10.
- Use simple, professional English in all fields
- No casual tone, no slang, no emojis
- Feedback must be encouraging yet constructive
- Scores must reflect corporate communication standards`;

    const text = await getCompletionText(prompt);
    const parsed = parseJSON(text);

    // Validate and sanitize scores
    parsed.fluencyScore = Math.min(10, Math.max(0, Number(parsed.fluencyScore) || 0));
    parsed.confidenceScore = Math.min(10, Math.max(0, Number(parsed.confidenceScore) || 0));
    parsed.clarityScore = Math.min(10, Math.max(0, Number(parsed.clarityScore) || 0));
    parsed.averageScore = +((parsed.fluencyScore + parsed.confidenceScore + parsed.clarityScore) / 3).toFixed(1);

    return parsed;
};

module.exports = {
    generateInterviewQuestions,
    generatePracticePrompt,
    evaluateAnswer,
};
