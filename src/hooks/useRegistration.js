import { useState } from "react";
import { submitRegistration, resetRegistrationRequestKey } from "../services/registrationService";

const initialValues = {
  fullName: "",
  phone: "",
  email: "",
  city: "",
  category: "",
  organisation: "",
  socialAccount: "",
  platforms: [],
  challenge: "",
  topics: [],
  achievement: "",
  attendance: "",
  referral: "",
  futureTraining: "",
};

export default function useRegistration() {
  const [values, setValues] = useState(initialValues);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const update = (name, value) =>
    setValues((current) => ({ ...current, [name]: value }));
  const toggleArray = (name, option) =>
    setValues((current) => ({
      ...current,
      [name]: current[name].includes(option)
        ? current[name].filter((item) => item !== option)
        : [...current[name], option],
    }));
  const submit = async (payload) => {
    if (status === "submitting") return;
    setStatus("submitting");
    setError("");
    try {
      await submitRegistration(payload);
      setStatus("success");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setStatus("error");
    }
  };
  const reset = () => {
    resetRegistrationRequestKey();
    setValues(initialValues);
    setStatus("idle");
    setError("");
  };
  return { values, update, toggleArray, status, error, submit, reset };
}
