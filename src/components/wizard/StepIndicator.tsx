interface StepIndicatorProps {
  steps: ReadonlyArray<{ id: string; title: string; subtitle: string }>;
  currentIndex: number;
}

export function StepIndicator({ steps, currentIndex }: StepIndicatorProps) {
  return (
    <ol className="flex items-center gap-2 sm:gap-4">
      {steps.map((step, index) => {
        const isComplete = index < currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <li key={step.id} className="flex flex-1 items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-3">
              <span
                className={[
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium",
                  isCurrent
                    ? "border-primary text-primary"
                    : isComplete
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted",
                ].join(" ")}
              >
                {isComplete ? "✓" : index + 1}
              </span>
              <div className="hidden leading-tight sm:block">
                <p
                  className={
                    isCurrent || isComplete
                      ? "text-sm font-medium text-foreground"
                      : "text-sm font-medium text-muted"
                  }
                >
                  {step.title}
                </p>
                <p className="text-xs text-muted">{step.subtitle}</p>
              </div>
            </div>

            {index < steps.length - 1 && (
              <span
                className={[
                  "h-px flex-1",
                  index < currentIndex ? "bg-primary" : "bg-border",
                ].join(" ")}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}