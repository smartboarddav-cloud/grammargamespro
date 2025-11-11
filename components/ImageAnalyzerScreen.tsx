import React, { useState, useRef, useCallback } from 'react';
import { analyzeImage } from '../services/geminiService';
import { fileToBase64 } from '../utils/image';
import { IconArrowLeft, IconUpload, IconStar, IconAlertCircle } from './icons';

interface ImageAnalyzerScreenProps {
  onGoHome: () => void;
}

export const ImageAnalyzerScreen: React.FC<ImageAnalyzerScreenProps> = ({ onGoHome }) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('What is in this image?');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setAnalysis(null);
      setError(null);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleAnalyzeClick = useCallback(async () => {
    if (!imageFile || !prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const base64Data = await fileToBase64(imageFile);
      const result = await analyzeImage(base64Data, imageFile.type, prompt);
      setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, prompt, isLoading]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <button onClick={onGoHome} className="flex items-center space-x-2 text-sky-600 dark:text-sky-400 font-medium hover:text-sky-700 dark:hover:text-sky-300 transition-colors mb-6 active:scale-95">
        <IconArrowLeft className="w-5 h-5" />
        <span>Back to Home</span>
      </button>

      <div className="mb-6 border-b pb-4 border-slate-200 dark:border-slate-800">
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-1">AI Image Analyzer</h2>
        <p className="text-lg text-slate-600 dark:text-slate-400">Upload a photo and ask Gemini anything about it.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Image Upload and Prompt */}
        <div className="space-y-6">
          <div 
            className="relative w-full aspect-video bg-white dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center text-center p-4 cursor-pointer hover:border-sky-500 dark:hover:border-sky-500 transition-colors"
            onClick={triggerFileInput}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              className="hidden"
              accept="image/*"
            />
            {imagePreview ? (
              <img src={imagePreview} alt="Selected preview" className="max-h-full max-w-full object-contain rounded-lg" />
            ) : (
              <div className="text-slate-500 dark:text-slate-400">
                <IconUpload className="w-12 h-12 mx-auto mb-2" />
                <p className="font-semibold">Click to upload an image</p>
                <p className="text-sm">PNG, JPG, GIF, or WEBP</p>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="prompt" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Your Question</label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Describe this image, translate the text, what kind of dog is this?"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-inner resize-none"
              rows={3}
            />
          </div>

          <button
            onClick={handleAnalyzeClick}
            disabled={!imageFile || !prompt.trim() || isLoading}
            className="w-full px-6 py-4 rounded-xl bg-sky-600 text-white font-bold text-lg hover:bg-sky-700 transition-colors flex items-center justify-center space-x-2 shadow-lg disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed active:scale-95"
          >
            {isLoading ? (
              <>
                <IconStar className="w-6 h-6 animate-spin"/>
                <span>Analyzing...</span>
              </>
            ) : (
              <span>Analyze Image</span>
            )}
          </button>
        </div>

        {/* Right Column: Analysis Result */}
        <div className="bg-white dark:bg-slate-800/50 p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700/50 min-h-[300px] flex flex-col">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Analysis Result</h3>
            {isLoading && (
                 <div className="flex-grow flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                     <IconStar className="w-12 h-12 animate-pulse text-sky-500" />
                     <p className="mt-4 font-semibold">AI is thinking...</p>
                 </div>
            )}
            {error && (
                <div className="flex-grow flex flex-col items-center justify-center text-red-600 dark:text-red-400">
                    <IconAlertCircle className="w-12 h-12 mb-4" />
                    <p className="font-bold">Analysis Failed</p>
                    <p className="text-sm text-center max-w-xs">{error}</p>
                </div>
            )}
            {analysis && (
                <div className="text-slate-700 dark:text-slate-200 whitespace-pre-wrap overflow-y-auto">
                    {analysis}
                </div>
            )}
            {!isLoading && !error && !analysis && (
                <div className="flex-grow flex flex-col items-center justify-center text-slate-400 dark:text-slate-500">
                    <p className="text-center">Upload an image and ask a question to see the AI's analysis here.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
