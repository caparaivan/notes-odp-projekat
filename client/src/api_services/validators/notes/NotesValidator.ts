export type ValidationResult = {
  valid: boolean;
  message?: string;
};

export function validateNote(
  title: string,
  content: string
): ValidationResult {
  if (!title.trim()) {
    return { valid: false, message: "Naslov ne može biti prazan." };
  }
  if (!content.trim()) {
    return { valid: false, message: "Sadržaj ne može biti prazan." };
  }
  return { valid: true };
}