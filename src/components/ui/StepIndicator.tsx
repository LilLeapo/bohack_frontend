interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  steps: string[];
}

const StepIndicator = ({ currentStep, totalSteps, steps }: StepIndicatorProps) => {
  return (
    <div className="mb-10">
      {/* Progress bar */}
      <div className="mb-6 flex items-center justify-center gap-2">
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
          <div key={step} className="flex items-center">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                step === currentStep
                  ? "bg-accent-purple text-white"
                  : step < currentStep
                    ? "bg-success-green text-white"
                    : "bg-bg-surface text-text-muted"
              }`}
            >
              {step < currentStep ? "✓" : step}
            </div>
            {step < totalSteps && (
              <div
                className={`h-0.5 w-12 transition-colors ${
                  step < currentStep ? "bg-success-green" : "bg-bg-surface"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step labels */}
      <div className="flex justify-center gap-8 text-center">
        {steps.map((label, index) => (
          <div
            key={index}
            className={`text-sm transition-colors ${
              index + 1 === currentStep
                ? "font-semibold text-text-head"
                : index + 1 < currentStep
                  ? "text-success-green"
                  : "text-text-muted"
            }`}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
};

export default StepIndicator;
