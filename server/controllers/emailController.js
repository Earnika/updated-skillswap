import EmailPreference from '../models/EmailPreference.js';
import logger from '../utils/logger.js';

/**
 * Get user email preferences
 */
export const getEmailPreferences = async (req, res) => {
  try {
    const preferences = await EmailPreference.getOrCreate(req.user._id);
    
    res.json({
      success: true,
      data: preferences,
    });
  } catch (error) {
    logger.logError(error, { context: 'getEmailPreferences', userId: req.user._id });
    res.status(500).json({
      success: false,
      message: 'Error fetching email preferences',
    });
  }
};

/**
 * Update email preferences
 */
export const updateEmailPreferences = async (req, res) => {
  try {
    const { transactional, marketing } = req.body;
    
    const preferences = await EmailPreference.getOrCreate(req.user._id);
    
    if (transactional) {
      preferences.transactional = {
        ...preferences.transactional,
        ...transactional,
      };
    }
    
    if (marketing) {
      preferences.marketing = {
        ...preferences.marketing,
        ...marketing,
      };
    }
    
    await preferences.save();
    
    logger.logBusinessEvent('EMAIL_PREFERENCES_UPDATED', {
      userId: req.user._id,
    });
    
    res.json({
      success: true,
      data: preferences,
      message: 'Email preferences updated successfully',
    });
  } catch (error) {
    logger.logError(error, { context: 'updateEmailPreferences', userId: req.user._id });
    res.status(500).json({
      success: false,
      message: 'Error updating email preferences',
    });
  }
};

/**
 * Unsubscribe from all marketing emails
 */
export const unsubscribeAll = async (req, res) => {
  try {
    const { token } = req.params;
    
    const preferences = await EmailPreference.findOne({ unsubscribeToken: token });
    
    if (!preferences) {
      return res.status(404).json({
        success: false,
        message: 'Invalid unsubscribe link',
      });
    }
    
    await preferences.unsubscribeAll();
    
    logger.logBusinessEvent('EMAIL_UNSUBSCRIBED_ALL', {
      userId: preferences.user,
    });
    
    res.json({
      success: true,
      message: 'You have been unsubscribed from all marketing emails',
    });
  } catch (error) {
    logger.logError(error, { context: 'unsubscribeAll' });
    res.status(500).json({
      success: false,
      message: 'Error processing unsubscribe request',
    });
  }
};

/**
 * Resubscribe to marketing emails
 */
export const resubscribe = async (req, res) => {
  try {
    const preferences = await EmailPreference.getOrCreate(req.user._id);
    
    preferences.unsubscribedAll = false;
    preferences.unsubscribedAt = null;
    
    // Re-enable all marketing emails
    Object.keys(preferences.marketing).forEach(key => {
      preferences.marketing[key] = true;
    });
    
    await preferences.save();
    
    logger.logBusinessEvent('EMAIL_RESUBSCRIBED', {
      userId: req.user._id,
    });
    
    res.json({
      success: true,
      data: preferences,
      message: 'You have been resubscribed to marketing emails',
    });
  } catch (error) {
    logger.logError(error, { context: 'resubscribe', userId: req.user._id });
    res.status(500).json({
      success: false,
      message: 'Error processing resubscribe request',
    });
  }
};

export default {
  getEmailPreferences,
  updateEmailPreferences,
  unsubscribeAll,
  resubscribe,
};
