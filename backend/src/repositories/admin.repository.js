import { auditMethods } from './admin/adminAudit.repository.js';
import { settingsMethods } from './admin/adminSettings.repository.js';
import { incidentMethods } from './admin/adminIncidents.repository.js';
import { networkMethods } from './admin/adminNetwork.repository.js';
import { tripMethods } from './admin/adminTrips.repository.js';
import { activityMethods } from './admin/adminActivity.repository.js';
import { userDetailMethods } from './admin/adminUserDetails.repository.js';
import { userMethods } from './admin/adminUsers.repository.js';
import { overviewMethods } from './admin/adminOverview.repository.js';

export const adminRepository = {
  ...overviewMethods,
  ...userMethods,
  ...userDetailMethods,
  ...tripMethods,
  ...activityMethods,
  ...networkMethods,
  ...incidentMethods,
  ...settingsMethods,
  ...auditMethods,
};
