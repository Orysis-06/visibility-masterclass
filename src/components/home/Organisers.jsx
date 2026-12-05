import Container from "../layout/Container";
import SectionHeading from "../ui/SectionHeading";
import { organisers } from "../../constants/eventDetails";
import { GraduationCap, UserRound } from "lucide-react";
import logo from "../../assets/logo.jpeg";
import nsemiwe from "../../assets/nsemiwe.jpeg";

export default function Organisers() {
  return (
    <section className="section organisers">
      <Container>
        <SectionHeading
          eyebrow="COLLABORATING TO CREATE IMPACT"
          title="Meet The Organisers."
        />
        <div className="organiser-list">
          {organisers.map((organiser, index) => {
            const visualAsset =
              organiser.visualType === "logo" ? logo : nsemiwe;

            return (
              <article
                className={`organiser-profile${index === 1 ? " organiser-profile--reverse" : ""}`}
                key={organiser.name}
              >
                <div
                  className={`organiser-visual organiser-visual--${organiser.visualType}`}
                >
                  <img
                    className={`organiser-asset organiser-asset--${organiser.visualType}`}
                    src={visualAsset}
                    alt={
                      organiser.visualType === "logo"
                        ? "Ricky Academic Hub logo"
                        : "Your Buddy Nsemiwe portrait"
                    }
                  />
                </div>

                <div className="organiser-copy">
                  <p className="organiser-role">
                    {organiser.visualType === "logo" ? (
                      <GraduationCap aria-hidden="true" />
                    ) : (
                      <UserRound aria-hidden="true" />
                    )}
                    {organiser.role}
                  </p>
                  <h3>{organiser.name}</h3>
                  <div className="organiser-description">
                    {organiser.description.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
