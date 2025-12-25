import { zhHantStrings, type LocaleKey } from './zh-Hant';

export interface Localization {
  get: (key: LocaleKey) => string;
}

export const createLocalization = (): Localization => ({
  get: (key: LocaleKey) => zhHantStrings[key]
});
