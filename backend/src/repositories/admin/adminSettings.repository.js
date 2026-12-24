import { dbQuery } from '../../config/db.js';
import { invalidateFareRulesCache } from '../../services/fare.service.js';

export const settingsMethods = {
  // --- 6. SYSTEM SETTINGS ---
  async getSettings() {
    const rows = await dbQuery(`SELECT key_name, value_json, description, updated_at FROM system_settings`);
    const settings = {};
    for (const row of rows) {
      settings[row.key_name] = {
        value: typeof row.value_json === 'string' ? JSON.parse(row.value_json) : row.value_json,
        description: row.description,
        updatedAt: row.updated_at
      };
    }
    return settings;
  },

  async updateSetting(keyName, valueJson, description, updatedBy) {
    await dbQuery(
      `INSERT INTO system_settings (key_name, value_json, description, updated_by, updated_at)
       VALUES (:keyName, :valueJson, :description, :updatedBy, CURRENT_TIMESTAMP)
       ON DUPLICATE KEY UPDATE value_json = :valueJson, description = COALESCE(:description, description), updated_by = :updatedBy, updated_at = CURRENT_TIMESTAMP`,
      {
        keyName,
        valueJson: JSON.stringify(valueJson),
        description: description || null,
        updatedBy: updatedBy || null
      }
    );
    if (keyName === 'fare_rules') {
      invalidateFareRulesCache();
    }
    return this.getSettings();
  },
};
