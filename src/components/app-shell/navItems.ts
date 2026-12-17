import type { IconType } from 'react-icons'
import {
  HiAcademicCap,
  HiBanknotes,
  HiBuildingOffice2,
  HiChartBar,
  HiClipboardDocumentList,
  HiDocumentText,
  HiGift,
  HiGlobeAlt,
  HiLink,
  HiTrophy,
  HiUserGroup,
} from 'react-icons/hi2'

export interface NavItem {
  to: string
  label: string
  end?: boolean
  Icon: IconType
}

type Translate = (key: string) => string

export const buildPanelNavItems = (
  roles: string[],
  classroomDemoNav: boolean,
  t: Translate
): NavItem[] => {
  return [
    ...(roles.includes('student')
      ? ([
          { to: '/student', end: true, label: t('nav.studentSummary'), Icon: HiAcademicCap },
          { to: '/student/ranking', label: t('nav.studentRanking'), Icon: HiTrophy },
        ] as NavItem[])
      : []),
    ...(roles.includes('teacher')
      ? ([
          { to: '/teacher', end: true, label: t('nav.teacherHome'), Icon: HiClipboardDocumentList },
          { to: '/teacher/clases', label: t('nav.teacherClasses'), Icon: HiUserGroup },
          {
            to: '/teacher/integraciones',
            label: classroomDemoNav ? t('nav.teacherClassroomDemo') : t('nav.teacherClassroom'),
            Icon: HiLink,
          },
          { to: '/teacher/progreso', label: t('nav.teacherProgress'), Icon: HiChartBar },
        ] as NavItem[])
      : []),
    ...(roles.includes('school_admin')
      ? ([
          { to: '/admin', end: true, label: t('nav.adminHome'), Icon: HiBuildingOffice2 },
          { to: '/admin/presupuesto-docentes', label: t('nav.adminTeacherBudget'), Icon: HiBanknotes },
          { to: '/admin/recompensas-internas', label: t('nav.adminInternalRewards'), Icon: HiGift },
          { to: '/admin/diploma', label: t('nav.adminDiploma'), Icon: HiAcademicCap },
          { to: '/admin/progreso', label: t('nav.adminProgress'), Icon: HiChartBar },
        ] as NavItem[])
      : []),
    ...(roles.includes('ngo_admin')
      ? ([{ to: '/ngo', end: true, label: t('nav.ngoDashboard'), Icon: HiGlobeAlt }] as NavItem[])
      : []),
    ...(roles.includes('super_admin')
      ? ([{ to: '/super', label: t('nav.superAdmin'), Icon: HiGlobeAlt }] as NavItem[])
      : []),
  ]
}

export const buildBitacoraNavItems = (roles: string[], t: Translate): NavItem[] => {
  if (!roles.includes('school_admin')) return []
  return [
    {
      to: '/admin/bitacora-aprobacion',
      label: t('nav.adminApprovalLog'),
      Icon: HiDocumentText,
    },
  ]
}
