import { Mic2, Quote } from "lucide-react";
import Container from "../layout/Container";
import SectionHeading from "../ui/SectionHeading";
import mwinasa from "../../assets/mwinsa.jpeg";
import sheppa from "../../assets/sheppa.jpeg";
import ackim from "../../assets/ackim.jpeg";

const speakers = [
  {
    name: "Mwinsa Chifwaila",
    image: mwinasa,
    topic: "Handling Backlash and Negative Feedback.",
    imageAlt: "Mwinasa Chifwaila",
  },
  {
    name: "Sheppa Mark Kalunga",
    image: sheppa,
    topic: "Turning Followers Into Customers.",
    imageAlt: "Sheppa Mark Kalunga",
  },
  {
    name: "Ackim Kavie",
    image: ackim,
    topic: "Building a Social Media Image.",
    imageAlt: "Ackim Kavie",
  },
];

export default function Speaker() {
  return (
    <section className="section speaker" id="speaker">
      <Container>
        <SectionHeading eyebrow="THE SPEAKERS" title="Meet Your Speakers." />

        <div className="speaker-profiles">
          {speakers.map((speaker, index) => (
            <article
              className={`speaker-layout${index === 1 ? " speaker-layout--reverse" : ""}`}
              key={speaker.name}
            >
              <div className="speaker-image">
                <img src={speaker.image} alt={speaker.imageAlt} />
              </div>

              <div className="speaker-copy">
                <Quote className="quote-icon" aria-hidden="true" />
                <p className="speaker-topic-label">FEATURED TOPIC</p>
                <h3>{speaker.topic}</h3>

                <div className="speaker-name">
                  <Mic2 aria-hidden="true" />
                  <div>
                    <span>YOUR SPEAKER</span>
                    <strong>{speaker.name}</strong>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
