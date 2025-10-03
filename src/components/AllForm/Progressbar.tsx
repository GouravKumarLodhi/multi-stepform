import React from "react";

interface ProgressbarProps {
  currentStep: number;
  steps: string[];
}

export default function Progressbar({ currentStep, steps }: ProgressbarProps) {
  return (
    <div className="flex items-center justify-between w-full max-w-3xl mx-auto mb-8">
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isCompleted = stepNumber < currentStep;
        const isActive = stepNumber === currentStep;

        return (
          
          <div key={step} className="flex-1 flex items-center">
          
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-full text-white font-bold 
                ${isCompleted ? "bg-purple-700" : isActive ? "bg-purple-500" : "bg-gray-400"}`}
            >
              {isCompleted ? "✓" : stepNumber}
            </div>

         
            {index !== steps.length - 1 && (
              <div
                className={`flex-1 h-1 mx-2 ${
                  isCompleted ? "bg-purple-700" : "bg-gray-300"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
