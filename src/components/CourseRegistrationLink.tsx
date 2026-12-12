import { ArrowRight } from "lucide-react";
import { useApp } from "../app/AppProvider";
import { canRegister } from "../lib/registration";
import { ButtonLink } from "./ui";

export function CourseRegistrationLink() {
  const { user, data, loading } = useApp();
  if (loading || !canRegister(user, data)) return null;
  return (
    <ButtonLink to="/inscription">
      M’inscrire <ArrowRight size={17} aria-hidden="true" />
    </ButtonLink>
  );
}
