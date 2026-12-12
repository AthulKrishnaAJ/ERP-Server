// Default login password for admin-created users:
// first 5 characters of the email + last 5 digits of the phone number.
export const generateDefaultPassword = (email, phone) => {
  const emailPart = String(email).trim().toLowerCase().slice(0, 5);
  const phonePart = String(phone).replace(/\D/g, "").slice(-5);
  return emailPart + phonePart;
};
