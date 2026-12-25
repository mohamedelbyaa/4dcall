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
} from "./services/get-organization";
export type { Person, Role } from "./lib/types";
