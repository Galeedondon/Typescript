/**
 * MQTT Routes - Compatibility Layer
 * 
 * This file provides backward compatibility by re-exporting from the new client location.
 * All new code should import directly from src/clients/MQTTClient.ts
 * 
 * @deprecated Use src/clients/MQTTClient instead
 */

export { MQTTClient } from '../clients/MQTTClient.js';
export type { MQTTConfig } from '../types.js';