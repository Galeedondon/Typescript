/**
 * MQTT Client - Async Implementation
 * 
 * A project-specific MQTT client component that provides async/await interface
 * for MQTT operations. All methods use modern async patterns (connectAsync, publishAsync, etc).
 * 
 * This is a client component, not core business logic.
 */

import mqtt, { MqttClient } from 'mqtt';
import type { MQTTConfig } from '../types.js';

/**
 * MQTTClient - Asynchronous MQTT operations
 * 
 * All public methods are suffixed with "Async" to indicate they are async operations
 * Example: connectAsync(), publishAsync(), subscribeAsync()
 */
export class MQTTClient {
  private client: MqttClient | null = null;
  private config: MQTTConfig;
  private subscribedTopics: Set<string> = new Set();
  private messageHandlers: Array<(topic: string, message: string) => void> = [];
  private isConnectedFlag: boolean = false;

  constructor(config: MQTTConfig) {
    this.config = config;
  }

  /**
   * Asynchronously connect to MQTT Broker
   */
  async connectAsync(): Promise<void> {
    try {
      this.client = await mqtt.connectAsync(this.config.brokerUrl, {
        clientId: this.config.clientId,
        username: this.config.username,
        password: this.config.password,
        clean: true,
        reconnectPeriod: 1000,
        connectTimeout: 30 * 1000,
      });

      this.isConnectedFlag = true;
      console.log('✅ 已連接 MQTT Broker');

      this.client.on('error', (err) => {
        this.isConnectedFlag = false;
        console.error('❌ 連接錯誤：', err.message);
      });

      this.client.on('disconnect', () => {
        this.isConnectedFlag = false;
        console.log('⚠️ 已斷開 MQTT Broker');
      });

      this.client.on('message', (topic: string, message: Buffer) => {
        const messageStr = message.toString();
        console.log(`📨 收到訊息 - 主題: ${topic}, 內容: ${messageStr}`);
        this.messageHandlers.forEach(handler => handler(topic, messageStr));
      });
    } catch (error) {
      this.isConnectedFlag = false;
      console.error('❌ 連接失敗：', error instanceof Error ? error.message : error);
      throw error;
    }
  }

  /**
   * Asynchronously publish message to a topic
   */
  async publishAsync(topic: string, message: string, qos: 0 | 1 | 2 = 1): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.client || !this.isConnectedFlag) {
        reject(new Error('MQTT client not connected'));
        return;
      }

      this.client.publish(topic, message, { qos }, (err) => {
        if (err) {
          console.error(`❌ 發佈失敗 - 主題: ${topic}, 錯誤: ${err.message}`);
          reject(err);
        } else {
          console.log(`✅ 已發佈訊息到 ${topic}`);
          console.log(`   訊息內容: ${message}`);
          resolve();
        }
      });
    });
  }

  /**
   * Asynchronously subscribe to a topic
   */
  async subscribeAsync(topic: string, qos: 0 | 1 | 2 = 1): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.client || !this.isConnectedFlag) {
        reject(new Error('MQTT client not connected'));
        return;
      }

      this.client.subscribe(topic, { qos }, (err) => {
        if (err) {
          console.error(`❌ 訂閱失敗 - 主題: ${topic}, 錯誤: ${err.message}`);
          reject(err);
        } else {
          this.subscribedTopics.add(topic);
          console.log(`✅ 已訂閱主題: ${topic} (QoS: ${qos})`);
          resolve();
        }
      });
    });
  }

  /**
   * Asynchronously subscribe to multiple topics
   */
  async subscribeMultipleAsync(topics: string[], qos: 0 | 1 | 2 = 1): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.client || !this.isConnectedFlag) {
        reject(new Error('MQTT client not connected'));
        return;
      }

      this.client.subscribe(topics, { qos }, (err) => {
        if (err) {
          console.error(`❌ 訂閱失敗: ${err.message}`);
          reject(err);
        } else {
          topics.forEach(topic => this.subscribedTopics.add(topic));
          console.log(`✅ 已訂閱 ${topics.length} 個主題`);
          resolve();
        }
      });
    });
  }

  /**
   * Asynchronously unsubscribe from a topic
   */
  async unsubscribeAsync(topic: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.client) {
        reject(new Error('MQTT client not initialized'));
        return;
      }

      this.client.unsubscribe(topic, (err) => {
        if (err) {
          console.error(`❌ 取消訂閱失敗 - 主題: ${topic}`);
          reject(err);
        } else {
          this.subscribedTopics.delete(topic);
          console.log(`✅ 已取消訂閱主題: ${topic}`);
          resolve();
        }
      });
    });
  }

  /**
   * Register a message event handler
   * Called when any message is received on subscribed topics
   */
  public onMessage(callback: (topic: string, message: string) => void): void {
    this.messageHandlers.push(callback);
  }

  /**
   * Unregister a message event handler
   */
  public offMessage(callback: (topic: string, message: string) => void): void {
    this.messageHandlers = this.messageHandlers.filter(h => h !== callback);
  }

  /**
   * Get list of currently subscribed topics
   */
  public getSubscribedTopics(): string[] {
    return Array.from(this.subscribedTopics);
  }

  /**
   * Check if client is currently connected
   */
  public getIsConnected(): boolean {
    return this.isConnectedFlag && this.client ? this.client.connected : false;
  }

  /**
   * Asynchronously disconnect from MQTT Broker
   */
  async disconnectAsync(): Promise<void> {
    return new Promise((resolve) => {
      if (this.client) {
        this.client.end(false, () => {
          this.isConnectedFlag = false;
          console.log('👋 已斷開 MQTT Broker 連接');
          resolve();
        });
      } else {
        this.isConnectedFlag = false;
        resolve();
      }
    });
  }
}

/**
 * Example usage with async/await
 */
async function exampleUsage() {
  const config: MQTTConfig = {
    brokerUrl: 'mqtt://broker.emqx.io:1883',
    clientId: `node_${Math.random().toString(16).slice(2)}`,
    username: 'emqx',
    password: 'public',
  };

  const mqttClient = new MQTTClient(config);

  try {
    // Connect to broker
    await mqttClient.connectAsync();
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Subscribe to topics
    await mqttClient.subscribeAsync('/Galeedondon/mqtt/cat/cool', 1);
    await mqttClient.subscribeAsync('/nodejs/mqtt/sensor', 1);

    console.log('\n已訂閱的主題：', mqttClient.getSubscribedTopics());

    // Wait a bit before publishing
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Publish messages
    await mqttClient.publishAsync('/nodejs/mqtt/demo', 'Hello from Node.js! 目前溫度：28.5°C', 1);
    await mqttClient.publishAsync('/nodejs/mqtt/sensor', JSON.stringify({ temp: 28.5, humidity: 65 }), 1);

    // Register message handler
    mqttClient.onMessage((topic, message) => {
      console.log(`Received from ${topic}: ${message}`);
    });

    // Keep connection alive for 10 seconds to receive messages
    await new Promise(resolve => setTimeout(resolve, 10000));

    // Unsubscribe from one topic
    await mqttClient.unsubscribeAsync('/nodejs/mqtt/sensor');

    // Disconnect
    await mqttClient.disconnectAsync();
  } catch (error) {
    console.error('❌ 錯誤：', error instanceof Error ? error.message : error);
    await mqttClient.disconnectAsync();
    process.exit(1);
  }
}
