import { Link } from "react-router-dom";

type EnrollmentStep = { label: string; to?: string };

export function EnrollmentSteps({
  steps,
  current,
}: {
  steps: readonly EnrollmentStep[];
  current: number;
}) {
  return (
    <nav className="enrollment-progress" aria-label="Étapes d’inscription">
      <ol>
        {steps.map(({ label, to }, index) => {
          const content = (
            <>
              <span>{index + 1}</span>
              {label}
            </>
          );
          return (
            <li
              key={label}
              className={index <= current ? "current" : undefined}
              aria-current={index === current ? "step" : undefined}
            >
              {to && index < current ? (
                <Link to={to}>{content}</Link>
              ) : (
                <span className="enrollment-step-label">{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
