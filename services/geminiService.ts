import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Question, Difficulty, GameMode } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const generateDynamicQuestions = async (
    topicTitle: string,
    exampleQuestion: string,
    difficulty: Difficulty,
    gameMode: GameMode,
    performance: number,
    numQuestions: number
): Promise<Question[]> => {
    
    let difficultyAdjustment = `The student's historical accuracy is ${(performance * 100).toFixed(0)}%. `;

    if (gameMode === 'dynamic') {
      if (performance < 0.5) {
        difficultyAdjustment += "Generate questions that are slightly EASIER than the requested difficulty to help them gain confidence.";
      } else if (performance > 0.8) {
        difficultyAdjustment += "Generate questions that are slightly HARDER than the requested difficulty to provide a challenge.";
      } else {
        difficultyAdjustment += "Generate questions that are precisely the requested difficulty.";
      }
    } else if (gameMode === 'blitz') {
        difficultyAdjustment = `This is BLITZ mode. Target Difficulty: HARD.`;
    }

    const prompt = `Please generate ${numQuestions} new quiz questions for a grammar game.
    Topic: '${topicTitle}'
    Target Difficulty: '${difficulty}'. ${difficultyAdjustment}
    Example format: ${exampleQuestion}
    
    Provide the response as a valid JSON array of question objects.
    Each object must have 'type', 'question', 'options' (an array of strings), and 'answer' (a string that exactly matches one of the options).`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            type: { type: Type.STRING },
                            question: { type: Type.STRING },
                            options: {
                                type: Type.ARRAY,
                                items: { type: Type.STRING }
                            },
                            answer: { type: Type.STRING }
                        },
                        required: ["type", "question", "options", "answer"]
                    }
                }
            }
        });

        const jsonString = response.text.trim();
        if (!jsonString) {
            throw new Error("No valid JSON response from AI.");
        }

        const newQuestions = JSON.parse(jsonString);
        if (Array.isArray(newQuestions) && newQuestions.length > 0) {
            return newQuestions;
        } else {
            throw new Error("Received empty or invalid questions.");
        }
    } catch (error) {
        console.error("Gemini API error (generating questions):", error);
        throw new Error("Failed to generate new questions. The AI may be busy.");
    }
};


export const getExplanation = async (
    topicTitle: string,
    question: Question,
    selectedAnswer: string,
    isCorrectAnswer: boolean,
    isReviewMode: boolean
): Promise<string> => {

    const userStatus = isCorrectAnswer ? "correctly answered" : "incorrectly answered";
    const instruction = isReviewMode 
        ? "Provide a detailed but concise explanation (3-4 sentences) of the grammar rule demonstrated by this question, regardless of correctness." 
        : "Provide a brief, helpful explanation (2-3 sentences max) for why the correct answer is correct, focusing on the specific grammar rule.";

    const prompt = `The user ${userStatus} a grammar question. ${instruction}
    Topic: ${topicTitle}
    Question: "${question.question}"
    User's Answer: "${selectedAnswer}"
    Correct Answer: "${question.answer}"`;

    try {
         const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
              systemInstruction: "You are a concise and expert English grammar tutor."
            }
        });
        
        const aiResponse = response.text;
        if (aiResponse) {
            return aiResponse;
        } else {
            throw new Error("Could not load explanation. The AI might be busy!");
        }
    } catch (error) {
        console.error("Gemini API error (generating explanation):", error);
        throw new Error("Could not load explanation due to a network error.");
    }
};

export const getChatResponse = async (userQuery: string): Promise<string> => {
    const systemPrompt = "You are a friendly and encouraging English grammar tutor. You are helping a student with concepts like active/passive voice, direct/indirect speech, clauses, sentence types, subject-verb agreement, and finite/non-finite verbs. Explain concepts clearly and concisely. If the user asks a question outside of English grammar, politely decline and steer the conversation back to grammar. Keep your answers relatively short and focused.";
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-flash-lite-latest',
            contents: userQuery,
            config: {
                systemInstruction: systemPrompt
            }
        });

        const aiResponse = response.text;
        if (aiResponse) {
            return aiResponse;
        } else {
            throw new Error("No response from AI.");
        }
    } catch (error) {
        console.error("Gemini API error (AI Chat):", error);
        throw new Error("Sorry, I'm having trouble connecting right now. Please try again later.");
    }
};

export const generateTextToSpeech = async (text: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: `Say: ${text}` }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (base64Audio) {
            return base64Audio;
        } else {
            throw new Error("No audio data received from API.");
        }
    } catch (error) {
        console.error("Gemini API error (TTS):", error);
        throw new Error("Sorry, could not generate audio at this time.");
    }
}

export const analyzeImage = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
    try {
        const imagePart = {
            inlineData: {
                mimeType,
                data: base64ImageData,
            },
        };
        const textPart = { text: prompt };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
        });

        const result = response.text;
        if (result) {
            return result;
        } else {
            throw new Error("The AI could not analyze the image.");
        }
    } catch(error) {
        console.error("Gemini API error (Image Analysis):", error);
        throw new Error("There was a problem analyzing the image.");
    }
};

export const generateStory = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Generate a short, simple story (5-8 sentences) based on this prompt: "${prompt}". The story should be suitable for an English learner.`,
            config: {
                systemInstruction: "You are a creative storyteller for English language learners."
            }
        });
        const story = response.text;
        if (story) {
            return story;
        } else {
            throw new Error("The AI could not generate a story from that prompt.");
        }
    } catch(error) {
        console.error("Gemini API error (Story Generation):", error);
        throw new Error("There was a problem generating the story.");
    }
};

export const generateStoryChallenge = async (story: string): Promise<{ task: string; correctSentences: string[] }> => {
    const prompt = `Here is a short story:
    "${story}"

    Analyze this story and create a grammar challenge for a student. The challenge should involve identifying a specific type of sentence, clause, or voice (e.g., passive voice, adjective clauses, complex sentences) within the story.

    Your response MUST be a valid JSON object.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: "You are a grammar expert creating educational challenges. You must respond in the specified JSON format.",
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        task: {
                            type: Type.STRING,
                            description: "Instructions for the student, e.g., 'Identify all sentences in the passive voice.'"
                        },
                        correctSentences: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "An array of the exact sentences from the story that are correct answers."
                        }
                    },
                    required: ["task", "correctSentences"]
                }
            }
        });

        const jsonString = response.text.trim();
        const challenge = JSON.parse(jsonString);
        if (challenge.task && Array.isArray(challenge.correctSentences)) {
            return challenge;
        } else {
            throw new Error("Received invalid challenge data from AI.");
        }
    } catch (error) {
        console.error("Gemini API error (generating challenge):", error);
        throw new Error("Failed to generate a grammar challenge for the story.");
    }
};
