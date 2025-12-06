export function redactPII(text: string): string {
  // 1. Strong Pattern Matching (Formats that are unique enough to redact globally)
  const patterns = [
    {
      name: "[AADHAAR_REDACTED]",
      regex: /\b\d{4}\s\d{4}\s\d{4}\b/g, // Standard XXXX XXXX XXXX
    },
    {
      name: "[PAN_REDACTED]",
      regex: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, // Standard ABCDE1234F
    },
    {
      name: "[PHONE_REDACTED]",
      regex: /\b(\+91[\-\s]?)?[6-9]\d{9}\b/g, // Indian Mobile
    },
    {
      name: "[EMAIL_REDACTED]",
      regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    },
    {
      name: "[CREDIT_CARD_REDACTED]",
      regex: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
    },
  ];

  let redacted = text;

  // Apply global patterns
  patterns.forEach((p) => {
    redacted = redacted.replace(p.regex, p.name);
  });

  // 2. Context-Aware Redaction (Formats that might be common numbers unless labeled)
  // We look for keywords preceding the value.

  const contextPatterns = [
    {
      name: "[PASSPORT_REDACTED]",
      // Look for "Passport" followed by alphanumeric (approx length 7-9)
      regex: /(?<=Passport\s*(No|Number)?[:\-\s]*)[A-Z0-9]{7,9}\b/gi,
    },
    {
      name: "[DRIVING_LICENSE_REDACTED]",
      // Look for "DL" or "License" followed by alphanumeric
      regex:
        /(?<=DL\s*(No|Number)?[:\-\s]*|License\s*(No|Number)?[:\-\s]*)[A-Z0-9\-\s]{10,20}\b/gi,
    },
    {
      name: "[DOB_REDACTED]",
      // Look for "DOB" or "Date of Birth" followed by date format
      regex: /(?<=DOB|Date of Birth[:\-\s]*)\d{2}[\/\-]\d{2}[\/\-]\d{4}/gi,
    },
  ];

  contextPatterns.forEach((p) => {
    redacted = redacted.replace(p.regex, p.name);
  });

  return redacted;
}
