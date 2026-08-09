import type { PlatformConfig } from '../types';
import { DEFAULT_PLATFORM_CONFIG } from '../constants/settings';

const STORAGE_KEY = 'orbitalops_platform_config';

export interface IConfigStorageDriver {
  loadConfig(): PlatformConfig;
  saveConfig(config: PlatformConfig): boolean;
  resetConfig(): PlatformConfig;
  validateConfigSchema(data: unknown): { valid: boolean; errors: string[] };
}

class LocalStorageConfigDriver implements IConfigStorageDriver {
  loadConfig(): PlatformConfig {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PLATFORM_CONFIG;
      const parsed = JSON.parse(raw);
      const validation = this.validateConfigSchema(parsed);
      if (!validation.valid) {
        console.warn('OrbitalOps Config Validation Warning:', validation.errors);
        return DEFAULT_PLATFORM_CONFIG;
      }
      return parsed as PlatformConfig;
    } catch {
      return DEFAULT_PLATFORM_CONFIG;
    }
  }

  saveConfig(config: PlatformConfig): boolean {
    try {
      const updatedConfig: PlatformConfig = {
        ...config,
        lastUpdatedISO: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedConfig));
      return true;
    } catch {
      return false;
    }
  }

  resetConfig(): PlatformConfig {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore errors
    }
    return DEFAULT_PLATFORM_CONFIG;
  }

  validateConfigSchema(data: unknown): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!data || typeof data !== 'object') {
      return { valid: false, errors: ['Invalid JSON configuration payload.'] };
    }

    const cfg = data as Record<string, unknown>;

    if (typeof cfg.schemaVersion !== 'string') {
      errors.push('Missing schemaVersion string property.');
    }
    if (!cfg.mission || typeof cfg.mission !== 'object') {
      errors.push('Missing mission configuration object.');
    }
    if (!cfg.telemetry || typeof cfg.telemetry !== 'object') {
      errors.push('Missing telemetry configuration object.');
    }
    if (!cfg.ai || typeof cfg.ai !== 'object') {
      errors.push('Missing ai configuration object.');
    }
    if (!cfg.alerts || typeof cfg.alerts !== 'object') {
      errors.push('Missing alerts configuration object.');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}

export const configStorage: IConfigStorageDriver = new LocalStorageConfigDriver();
