import { adminEn, adminEs } from './messages/admin'
import { apiErrorsEn, apiErrorsEs } from './messages/apiErrors'
import { authEn, authEs } from './messages/auth'
import { commonEn, commonEs } from './messages/common'
import { csvImportEn, csvImportEs } from './messages/csvImport'
import { demoEn, demoEs } from './messages/demo'
import { diplomaEn, diplomaEs } from './messages/diploma'
import { studentEn, studentEs } from './messages/student'
import { gradeProgressEn, gradeProgressEs } from './messages/gradeProgress'
import { ngoEn, ngoEs } from './messages/ngo'
import { navEn, navEs, shellEn, shellEs } from './messages/shell'
import { sharedEn, sharedEs } from './messages/shared'
import { superEn, superEs } from './messages/super'
import { teacherEn, teacherEs } from './messages/teacher'
import {
  CREDIT_TOKEN_NAME,
  canonicalEn,
  canonicalEs,
  creditsEn,
  creditsEs,
  cryptoWalletsEn,
  cryptoWalletsEs,
  gradeCategoryEn,
  gradeCategoryEs,
  institutionStatusEn,
  institutionStatusEs,
  redemptionStatusEn,
  redemptionStatusEs,
  taskStatusEn,
  taskStatusEs,
} from './messages/status'
import type { CatalogByLocale, LocaleCatalog } from './types'

const esCatalog: LocaleCatalog = {
  creditTokenName: CREDIT_TOKEN_NAME,
  credits: creditsEs,
  canonical: canonicalEs,
  taskStatus: taskStatusEs,
  institutionStatus: institutionStatusEs,
  cryptoWallets: cryptoWalletsEs,
  apiErrors: apiErrorsEs,
  messages: {
    common: commonEs,
    shell: shellEs,
    nav: navEs,
    auth: authEs,
    gradeCategory: gradeCategoryEs,
    redemptionStatus: redemptionStatusEs,
    diploma: diplomaEs,
    shared: sharedEs,
    teacher: teacherEs,
    admin: adminEs,
    student: studentEs,
    super: superEs,
    ngo: ngoEs,
    demo: demoEs,
    gradeProgress: gradeProgressEs,
    csvImport: csvImportEs,
  },
}

const enCatalog: LocaleCatalog = {
  creditTokenName: CREDIT_TOKEN_NAME,
  credits: creditsEn,
  canonical: canonicalEn,
  taskStatus: taskStatusEn,
  institutionStatus: institutionStatusEn,
  cryptoWallets: cryptoWalletsEn,
  apiErrors: apiErrorsEn,
  messages: {
    common: commonEn,
    shell: shellEn,
    nav: navEn,
    auth: authEn,
    gradeCategory: gradeCategoryEn,
    redemptionStatus: redemptionStatusEn,
    diploma: diplomaEn,
    shared: sharedEn,
    teacher: teacherEn,
    admin: adminEn,
    student: studentEn,
    super: superEn,
    ngo: ngoEn,
    demo: demoEn,
    gradeProgress: gradeProgressEn,
    csvImport: csvImportEn,
  },
}

export const catalogs: CatalogByLocale = {
  es: esCatalog,
  en: enCatalog,
}

export function getCatalog(locale: keyof CatalogByLocale): LocaleCatalog {
  return catalogs[locale]
}
