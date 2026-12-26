import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/min";

const names = new Intl.DisplayNames(["en-IN"], { type: "region" });
const countries = getCountries().map((id) => ({
  id,
  name: names.of(id) ?? id,
  code: `+${getCountryCallingCode(id)}`,
  flag: String.fromCodePoint(...Array.from(id, (char) => char.charCodeAt(0) + 127397)),
})).sort((a, b) => a.name.localeCompare(b.name));
const records = new Map(countries.map((country) => [country.id, country]));
const indiaDefault = new Set(["AF", "BD", "BT", "CN", "IN", "MM", "NP", "PK"]);

export function phoneCountry(country: string) {
  return records.get(country as CountryCode) ?? records.get("IN")!;
}

export function detectedPhoneCountry(country: string | null) {
  return phoneCountry(country && !indiaDefault.has(country) ? country : "IN");
}

export const phoneCountryOptions = countries.map(({ id, name, code }) =>
  `<option value="${id}">${name} (${code})</option>`).join("");

export function parseWhatsAppNumber(value: string, country: CountryCode) {
  const international = value.trim().replace(/^00(?=\d)/, "+");
  if (!/^[+\d\s().-]+$/.test(international)) return undefined;
  const number = parsePhoneNumberFromString(international, { defaultCountry: country, extract: false });
  return number?.isPossible() && !number.ext ? number : undefined;
}
