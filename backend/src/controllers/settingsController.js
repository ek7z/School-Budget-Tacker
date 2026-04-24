import { getApplicationSettings, updateApplicationSettings } from '../services/settingsService.js';

export async function show(req, res, next) {
  try {
    const data = await getApplicationSettings();
    res.json({ success: true, message: 'Settings retrieved', data });
  } catch (error) {
    next(error);
  }
}

export async function update(req, res, next) {
  try {
    const data = await updateApplicationSettings(req.body);
    res.json({ success: true, message: 'Settings updated', data });
  } catch (error) {
    next(error);
  }
}
