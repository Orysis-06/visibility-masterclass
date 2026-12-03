export function validateStep(step, values) {
  const errors = {};
  if (step === 0) {
    if (!values.fullName?.trim()) errors.fullName = 'Full name is required.';
    if (!values.phone?.trim()) errors.phone = 'WhatsApp phone number is required.';
    else if (!/^\+?[0-9 ()-]{7,20}$/.test(values.phone.trim())) errors.phone = 'Enter a valid phone number.';
    if (!values.email?.trim()) errors.email = 'Email address is required.';
    else if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = 'Enter a valid email address.';
    if (!values.city?.trim()) errors.city = 'Town/City is required.';
  }
  if (step === 1) {
    if (!values.category) errors.category = 'Please select a category.';
    if (!values.socialAccount) errors.socialAccount = 'Please select an option.';
  }
  if (step === 2) {
    if (!values.challenge?.trim()) errors.challenge = 'Please describe your biggest challenge.';
    if (!values.topics?.length) errors.topics = 'Select at least one topic.';
    if (!values.achievement?.trim()) errors.achievement = 'Please share what you want to achieve.';
  }
  if (step === 3) {
    if (!values.attendance) errors.attendance = 'Please select your availability.';
    if (!values.referral) errors.referral = 'Please tell us how you heard about us.';
    if (!values.futureTraining) errors.futureTraining = 'Please select an option.';
  }
  return errors;
}
