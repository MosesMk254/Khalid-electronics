export const validateField = (name, value, formData = {}) => {
  const errors = {};

  switch (name) {
    case "firstName":
      if (!value.trim()) {
        errors.firstName = "First name is required";
      } else if (value.trim().length < 2) {
        errors.firstName = "First name must be at least 2 characters";
      } else if (!/^[a-zA-Z\s]+$/.test(value)) {
        errors.firstName = "First name can only contain letters";
      }
      break;

    case "lastName":
      if (!value.trim()) {
        errors.lastName = "Last name is required";
      } else if (value.trim().length < 2) {
        errors.lastName = "Last name must be at least 2 characters";
      } else if (!/^[a-zA-Z\s]+$/.test(value)) {
        errors.lastName = "Last name can only contain letters";
      }
      break;

    case "email":
      if (!value.trim()) {
        errors.email = "Email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        errors.email = "Please enter a valid email address";
      }
      break;

    case "phone":
      if (!value.trim()) {
        errors.phone = "Phone number is required";
      } else {
        const cleanPhone = value.replace(/\s/g, "");
        if (!/^\+?[0-9]{9,15}$/.test(cleanPhone)) {
          errors.phone = "Please enter a valid phone number (9-15 digits)";
        }
      }
      break;

    case "address":
      if (!value.trim()) {
        errors.address = "Street address is required";
      } else if (value.trim().length < 5) {
        errors.address = "Please enter a complete address";
      }
      break;

    case "city":
      if (!value.trim()) {
        errors.city = "City is required";
      } else if (!/^[a-zA-Z\s]+$/.test(value)) {
        errors.city = "City can only contain letters";
      }
      break;

    case "country":
      if (!value.trim()) {
        errors.country = "Country is required";
      }
      break;

    default:
      break;
  }

  return errors[name] || "";
};

export const validateAllFields = (formData) => {
  const errors = {};

  Object.keys(formData).forEach((key) => {
    const error = validateField(key, formData[key], formData);
    if (error) {
      errors[key] = error;
    }
  });

  return errors;
};

export const formatPhoneNumber = (value) => {
  const cleaned = value.replace(/\D/g, "");
  
  if (cleaned.startsWith("254")) {
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{3})(\d{3})$/);
    if (match) {
      return `+${match[1]} ${match[2]} ${match[3]} ${match[4]}`;
    }
  } else if (cleaned.startsWith("0")) {
    const match = cleaned.match(/^(\d{4})(\d{3})(\d{3})$/);
    if (match) {
      return `${match[1]} ${match[2]} ${match[3]}`;
    }
  }
  
  return value;
};
