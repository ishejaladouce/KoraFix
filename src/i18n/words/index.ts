import { accountPages } from "@/i18n/words/accounts";
import { adminPages } from "@/i18n/words/admin";
import { common } from "@/i18n/words/common";
import { infoPages } from "@/i18n/words/info";
import { publicPages } from "@/i18n/words/public";

/*
  The whole dictionary. Did you change or add an English text on the site?
  Then change or add its line here too, or it stays in English.
*/
export const words = [...common, ...publicPages, ...infoPages, ...accountPages, ...adminPages];
