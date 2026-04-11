/**
 * MQTT Configuration and Connection Factory
 * 
 * This module handles:
 * - Loading MQTT configuration from environment variables
 * - Creating MQTT client instances
 * - Providing a single source of truth for MQTT setup
 */

import { MQTTClient } from '../clients/MQTTClient.js';
import type { MQTTConfig } from '../types.js';

/**
 * Load MQTT configuration from environment variables
 * Throws an error if required variables are missing
 */
export function getMQTTConfig(): MQTTConfig {
  const brokerUrl = process.env.MQTT_BROKER_URL;
  const username = process.env.MQTT_USERNAME;
  const password = process.env.MQTT_PASSWORD;

  // Validate required configuration
  if (!brokerUrl) {
    throw new Error('MQTT_BROKER_URL is not set in environment variables');
  }
  if (!username) {
    throw new Error('MQTT_USERNAME is not set in environment variables');
  }
  if (!password) {
    throw new Error('MQTT_PASSWORD is not set in environment variables');
  }

  return {
    brokerUrl,
    clientId: `mqttx_${Math.random().toString(16).slice(2)}`, // Generate unique client ID
    username,
    password,
  };
}

/**
 * Create and return an MQTT client instance
 * This function centralizes MQTT client creation
 */
export function createMQTTClient(): MQTTClient {
  const config = getMQTTConfig();
  return new MQTTClient(config);
}

/**
 * Get MQTT configuration with optional overrides
 * Useful for testing or temporary configuration changes
 */
export function getMQTTConfigWithOverrides(overrides?: Partial<MQTTConfig>): MQTTConfig {
  const baseConfig = getMQTTConfig();
  return {
    ...baseConfig,
    ...overrides,
  };
}

/**
 * Usage examples:
 * 
 * // Basic usage - uses environment variables
 * const client = createMQTTClient();
 * await client.connect();
 * 
 * // With configuration override for testing
 * const testConfig = getMQTTConfigWithOverrides({
 *   brokerUrl: 'mqtt://test-broker:1883'
 * });
 * const testClient = new MQTTClient(testConfig);
 * 
 * // Get raw configuration
 * const config = getMQTTConfig();
 * console.log(config.brokerUrl);
 */
