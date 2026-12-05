import { useState } from "react";
import useRegistration from "../../hooks/useRegistration";
import { validateStep } from "../../utils/validation";
import Container from "../layout/Container";
import SectionHeading from "../ui/SectionHeading";
import FormProgress from "./FormProgress";
import FormNavigation from "./FormNavigation";
import PersonalInformation from "./PersonalInformation";
import AboutParticipant from "./AboutParticipant";
import VisibilityGoals from "./VisibilityGoals";
import Attendance from "./Attendance";
import RegistrationSuccess from "./RegistrationSuccess";

export default function RegistrationForm() {
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [review, setReview] = useState(false);
  const registration = useRegistration();
  const next = async () => {
    if (review) {
      await registration.submit(registration.values);
      return;
    }
    const found = validateStep(step, registration.values);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (step < 3) {
      setStep(step + 1);
      setErrors({});
      window.scrollTo({
        top: document.getElementById("registration")?.offsetTop,
        behavior: "smooth",
      });
    } else setReview(true);
  };
  const back = () => {
    if (review) setReview(false);
    else setStep(Math.max(0, step - 1));
    setErrors({});
  };
  const reset = () => {
    registration.reset();
    setStep(0);
    setReview(false);
    window.location.href = "#home";
  };
  return (
    <section className="section registration" id="registration">
      <Container>
        <SectionHeading
          eyebrow="PARTICIPANT REGISTRATION"
          title="Secure Your Free Spot."
          text="Registration is completely FREE. Complete the form below to reserve your place at The Visibility Masterclass."
        />
        <div className="registration-shell">
          {registration.status === "success" ? (
            <RegistrationSuccess onReset={reset} />
          ) : (
            <>
              {/* {!import.meta.env.VITE_REGISTRATION_API_URL && (
                <div className="demo-notice" role="note">
                  <b>Preview mode</b> — submission is simulated because no
                  registration API endpoint is configured.
                </div>
              )} */}
              <FormProgress current={review ? 4 : step} />
              {registration.status === "error" && (
                <div className="submission-error" role="alert">
                  <b>Submission unsuccessful</b>
                  <p>{registration.error}</p>
                </div>
              )}
              <div className="form-content">
                {step === 0 && (
                  <PersonalInformation
                    values={registration.values}
                    update={registration.update}
                    errors={errors}
                  />
                )}
                {step === 1 && (
                  <AboutParticipant
                    values={registration.values}
                    update={registration.update}
                    toggleArray={registration.toggleArray}
                    errors={errors}
                  />
                )}
                {step === 2 && (
                  <VisibilityGoals
                    values={registration.values}
                    update={registration.update}
                    toggleArray={registration.toggleArray}
                    errors={errors}
                  />
                )}
                {step === 3 && (
                  <Attendance
                    values={registration.values}
                    update={registration.update}
                    errors={errors}
                    review={review}
                  />
                )}
              </div>
              <FormNavigation
                step={step}
                onBack={back}
                onNext={next}
                submitting={registration.status === "submitting"}
                reviewing={review}
              />
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
