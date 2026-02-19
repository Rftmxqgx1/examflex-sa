import * as DeviceInfo from 'expo-device';
import * as Application from 'expo-application';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { api } from './api';

const INSTALLATION_ID_KEY = 'installation_id';
const SESSION_ID_KEY = 'session_id';
const FIRST_LAUNCH_KEY = 'first_launch';
const SESSION_COUNT_KEY = 'session_count';

interface DeviceInfo {
  platform: string;
  osVersion: string;
  deviceModel: string;
  deviceManufacturer: string;
  appVersion: string;
  buildNumber: string;
  locale: string;
  language: string;
  timezone: string;
  carrier: string;
}

class TrackingService {
  private installationId: string | null = null;
  private sessionId: string | null = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      this.installationId = await AsyncStorage.getItem(INSTALLATION_ID_KEY);
      
      if (!this.installationId) {
        this.installationId = `inst_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
        await AsyncStorage.setItem(INSTALLATION_ID_KEY, this.installationId);
        await AsyncStorage.setItem(FIRST_LAUNCH_KEY, new Date().toISOString());
      }

      const sessionCountStr = await AsyncStorage.getItem(SESSION_COUNT_KEY);
      const sessionCount = sessionCountStr ? parseInt(sessionCountStr, 10) : 0;
      await AsyncStorage.setItem(SESSION_COUNT_KEY, String(sessionCount + 1));

      this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
      
      const deviceInfo = await this.getDeviceInfo();
      
      await api.registerInstallation({
        installationId: this.installationId,
        ...deviceInfo,
      });

      await api.updateSession({
        installationId: this.installationId,
        sessionId: this.sessionId,
      });

      this.isInitialized = true;
    } catch (error) {
      console.log('Tracking initialization error:', error);
    }
  }

  async getDeviceInfo(): Promise<DeviceInfo> {
    let osVersion = '';
    let deviceModel = '';
    let deviceManufacturer = '';

    if (DeviceInfo.osName) {
      osVersion = DeviceInfo.osVersion || '';
    }

    if (DeviceInfo.modelName) {
      deviceModel = DeviceInfo.modelName;
    }

    if (DeviceInfo.manufacturer) {
      deviceManufacturer = DeviceInfo.manufacturer;
    }

    const appVersion = Application.nativeApplicationVersion || Constants.expoConfig?.version || '1.0.0';
    const buildNumber = String(Application.nativeBuildVersion || Constants.expoConfig?.ios?.buildNumber || Constants.expoConfig?.android?.versionCode || '1');

    const locale = Localization.locale;
    const language = Localization.locale.split('-')[0] || 'en';
    const timezone = Localization.timezone || 'Africa/Johannesburg';

    const carrier = '';

    return {
      platform: Platform.OS,
      osVersion,
      deviceModel,
      deviceManufacturer,
      appVersion,
      buildNumber,
      locale,
      language,
      timezone,
      carrier,
    };
  }

  async trackEvent(eventName: string, eventData?: Record<string, any>): Promise<void> {
    if (!this.installationId) {
      await this.initialize();
    }

    try {
      await api.trackEvent({
        installationId: this.installationId!,
        eventName,
        eventData,
      });
    } catch (error) {
      console.log('Event tracking error:', error);
    }
  }

  async updateSession(): Promise<void> {
    if (!this.installationId) return;

    try {
      this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
      await api.updateSession({
        installationId: this.installationId,
        sessionId: this.sessionId,
      });
    } catch (error) {
      console.log('Session update error:', error);
    }
  }

  async trackScreenView(screenName: string): Promise<void> {
    await this.trackEvent('screen_view', { screen: screenName });
  }

  async trackQuizStart(subjectId: string, questionCount: number): Promise<void> {
    await this.trackEvent('quiz_start', { subjectId, questionCount });
  }

  async trackQuizComplete(subjectId: string, score: number, totalQuestions: number): Promise<void> {
    await this.trackEvent('quiz_complete', { subjectId, score, totalQuestions });
  }

  async trackPaperDownload(paperId: string, subject: string): Promise<void> {
    await this.trackEvent('paper_download', { paperId, subject });
  }

  async trackSubscriptionUpgrade(tier: string): Promise<void> {
    await this.trackEvent('subscription_upgrade', { tier });
  }

  async trackOnboardingComplete(step: string): Promise<void> {
    await this.trackEvent('onboarding_complete', { step });
  }

  async trackAppOpen(): Promise<void> {
    await this.updateSession();
    await this.trackEvent('app_open');
  }

  async getInstallationId(): Promise<string | null> {
    if (!this.installationId) {
      this.installationId = await AsyncStorage.getItem(INSTALLATION_ID_KEY);
    }
    return this.installationId;
  }
}

export const tracking = new TrackingService();
export default tracking;
