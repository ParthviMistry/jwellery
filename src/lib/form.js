const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Checks fields described as { key, label, required, type }. Returns { [key]: message }.
export function validateFields(fields, values) {
  const errors = {};
  fields.forEach(({ key, label, required, type }) => {
    const value = String(values[key] ?? "").trim();
    if (required && !value) errors[key] = `${label} is required.`;
    else if (value && type === "email" && !emailPattern.test(value)) errors[key] = "Enter a valid email address.";
    else if (value && type === "number" && !(Number(value) >= 0)) errors[key] = `${label} must be 0 or more.`;
  });
  return errors;
}

const getFormikError = (formik, name) => (formik.touched[name] ? formik.errors[name] : undefined);

// Connects a TextField or TextareaField to a Formik form.
export function bindField(formik, name) {
  return {
    name,
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: getFormikError(formik, name),
  };
}

// Connects a SelectField to a Formik form.
export function bindSelect(formik, name) {
  return {
    value: formik.values[name],
    onChange: (value) => formik.setFieldValue(name, value),
    onTouched: () => formik.setFieldTouched(name, true),
    error: getFormikError(formik, name),
  };
}

// Wrap a Formik form to show no messages until it is first submitted. After that they update while typing.
// Use it when skipping a field is normal, or when a message could move a button while it is being clicked.
export function showErrorsOnSubmit(formik) {
  return { ...formik, handleBlur: undefined, setFieldTouched: () => {} };
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;

// Call after submitting. Moves to the first field with an error, if there is one.
// The short wait lets Formik finish validating and React show the messages.
export function focusFirstError(form) {
  window.setTimeout(() => form.querySelector('[aria-invalid="true"]')?.focus(), 50);
}
