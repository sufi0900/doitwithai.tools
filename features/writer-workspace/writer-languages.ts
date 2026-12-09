export const writerLanguages = [
  ["en", "English"], ["en-US", "English (US)"], ["en-GB", "English (UK)"],
  ["af", "Afrikaans"], ["sq", "Albanian"], ["am", "Amharic"], ["ar", "Arabic"],
  ["hy", "Armenian"], ["az", "Azerbaijani"], ["bn", "Bengali"], ["bs", "Bosnian"],
  ["bg", "Bulgarian"], ["my", "Burmese"], ["ca", "Catalan"],
  ["zh-Hans", "Chinese (Simplified)"], ["zh-Hant", "Chinese (Traditional)"],
  ["hr", "Croatian"], ["cs", "Czech"], ["da", "Danish"], ["nl", "Dutch"],
  ["et", "Estonian"], ["fil", "Filipino"], ["fi", "Finnish"], ["fr", "French"],
  ["ka", "Georgian"], ["de", "German"], ["el", "Greek"], ["gu", "Gujarati"],
  ["he", "Hebrew"], ["hi", "Hindi"], ["hu", "Hungarian"], ["id", "Indonesian"],
  ["ga", "Irish"], ["it", "Italian"], ["ja", "Japanese"], ["kn", "Kannada"],
  ["kk", "Kazakh"], ["km", "Khmer"], ["ko", "Korean"], ["lv", "Latvian"],
  ["lt", "Lithuanian"], ["mk", "Macedonian"], ["ms", "Malay"],
  ["ml", "Malayalam"], ["mr", "Marathi"], ["mn", "Mongolian"], ["ne", "Nepali"],
  ["nb", "Norwegian"], ["fa", "Persian"], ["pl", "Polish"],
  ["pt-BR", "Portuguese (Brazil)"], ["pt-PT", "Portuguese (Portugal)"],
  ["pa", "Punjabi"], ["ro", "Romanian"], ["ru", "Russian"], ["sr", "Serbian"],
  ["si", "Sinhala"], ["sk", "Slovak"], ["sl", "Slovenian"],
  ["es", "Spanish"], ["es-419", "Spanish (Latin America)"], ["sw", "Swahili"],
  ["sv", "Swedish"], ["ta", "Tamil"], ["te", "Telugu"], ["th", "Thai"],
  ["tr", "Turkish"], ["uk", "Ukrainian"], ["ur", "Urdu"], ["uz", "Uzbek"],
  ["vi", "Vietnamese"], ["cy", "Welsh"],
] as const;

export function writerLanguageTag(value: string) {
  const normalized = value.trim().toLowerCase();
  return writerLanguages.find(([tag, name]) =>
    tag.toLowerCase() === normalized || name.toLowerCase() === normalized,
  )?.[0];
}
