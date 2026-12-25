// Public entry of the Organization module (MOD-09). Pages import from "@/features/organization".
export { AuditPage } from "./components/audit/audit-page";
export { OrganizationTabs } from "./components/organization-tabs";
export { OrgProfilePage } from "./components/profile/profile-page";
export { RolesPage } from "./components/roles/roles-page";
export { TeamsPage } from "./components/teams/teams-page";
export { UsersPage } from "./components/users/users-page";
export {
  getAuditLog,
  getOrgProfile,
  getPeople,
  getRoles,
  getTeams,
  getViewer,
} from "./services/get-organization";
export { PersonName } from "./components/person-name";
export { canEditPerson, canManage, isOwner } from "./lib/access";
export { areaAccessOf } from "./lib/permissions";
export { useStoredPeople, useStoredTeams } from "./hooks/use-organization";
export {
  deactivatePerson,
  invitePerson,
  logLive,
  logSettings,
  resendInvite,
  updatePerson,
} from "./services/organization";
export { isEmail, seatsUsed } from "./lib/people";
export { settingsSections } from "./lib/types";
export type { OrgViewer, Person, Role, SettingsSection } from "./lib/types";
