import { az, type Dictionary } from "./az";

export type Locale = "az";

const dictionaries: Record<Locale, Dictionary> = {
  az,
};

export function getDictionary(locale: Locale = "az"): Dictionary {
  return dictionaries[locale];
}

export type { Dictionary };
