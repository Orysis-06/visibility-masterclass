import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Hero from "../components/home/Hero";
import About from "../components/home/About";
import EventDetails from "../components/home/EventDetails";
import Speaker from "../components/home/Speaker";
import Audience from "../components/home/Audience";
import Organisers from "../components/home/Organisers";
import RegistrationForm from "../components/registration/RegistrationForm";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <EventDetails />
        <Speaker />
        <Audience />
        <RegistrationForm />
        <Organisers />
      </main>
      <Footer />
    </>
  );
}
