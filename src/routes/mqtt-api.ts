import express, { Request, Response } from 'express';
import { MQTTClient } from '../clients/MQTTClient.js';
import type { MQTTConfig } from '../types.js';

const router = express.Router();

// Global MQTT client instance
let mqttClient: MQTTClient | null = null;

// Initialize MQTT Client
const initMQTT = async () => {
  const config: MQTTConfig = {
    brokerUrl: 'mqtt://broker.emqx.io:1883',
    clientId: `api_${Math.random().toString(16).slice(2)}`,
    username: 'emqx',
    password: 'public',
  };

  mqttClient = new MQTTClient(config);
  await mqttClient.connectAsync();
};

/**
 * GET /mqtt/status - Check connection status
 */
router.get('/mqtt/status', (req: Request, res: Response) => {
  if (!mqttClient) {
    return res.status(500).json({ 
      error: 'MQTT client not initialized',
      connected: false 
    });
  }

  res.json({
    connected: mqttClient.getIsConnected(),
    subscribedTopics: mqttClient.getSubscribedTopics(),
    message: 'MQTT client is ready'
  });
});

/**
 * POST /mqtt/publish - Publish message to topic
 * Body: { topic: string, message: string, qos?: 0 | 1 | 2 }
 */
router.post('/mqtt/publish', async (req: Request, res: Response) => {
  try {
    const { topic, message, qos = 1 } = req.body;

    if (!topic || !message) {
      return res.status(400).json({ 
        error: 'topic and message are required' 
      });
    }

    if (!mqttClient || !mqttClient.getIsConnected()) {
      return res.status(500).json({ 
        error: 'MQTT client not connected' 
      });
    }

    await mqttClient.publishAsync(topic, message, qos);

    res.json({
      success: true,
      message: `Message published to ${topic}`,
      topic,
      content: message,
      qos
    });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /mqtt/subscribe - Subscribe to topic
 * Body: { topic: string, qos?: 0 | 1 | 2 }
 */
router.post('/mqtt/subscribe', async (req: Request, res: Response) => {
  try {
    const { topic, qos = 1 } = req.body;

    if (!topic) {
      return res.status(400).json({ 
        error: 'topic is required' 
      });
    }

    if (!mqttClient || !mqttClient.getIsConnected()) {
      return res.status(500).json({ 
        error: 'MQTT client not connected' 
      });
    }

    await mqttClient.subscribeAsync(topic, qos);

    res.json({
      success: true,
      message: `Subscribed to ${topic}`,
      topic,
      qos,
      allSubscriptions: mqttClient.getSubscribedTopics()
    });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /mqtt/subscribe-multiple - Subscribe to multiple topics
 * Body: { topics: string[], qos?: 0 | 1 | 2 }
 */
router.post('/mqtt/subscribe-multiple', async (req: Request, res: Response) => {
  try {
    const { topics, qos = 1 } = req.body;

    if (!Array.isArray(topics) || topics.length === 0) {
      return res.status(400).json({ 
        error: 'topics array is required and must not be empty' 
      });
    }

    if (!mqttClient || !mqttClient.getIsConnected()) {
      return res.status(500).json({ 
        error: 'MQTT client not connected' 
      });
    }

    await mqttClient.subscribeMultipleAsync(topics, qos);

    res.json({
      success: true,
      message: `Subscribed to ${topics.length} topics`,
      subscribedCount: topics.length,
      topics,
      qos,
      allSubscriptions: mqttClient.getSubscribedTopics()
    });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * POST /mqtt/unsubscribe - Unsubscribe from topic
 * Body: { topic: string }
 */
router.post('/mqtt/unsubscribe', async (req: Request, res: Response) => {
  try {
    const { topic } = req.body;

    if (!topic) {
      return res.status(400).json({ 
        error: 'topic is required' 
      });
    }

    if (!mqttClient || !mqttClient.getIsConnected()) {
      return res.status(500).json({ 
        error: 'MQTT client not connected' 
      });
    }

    await mqttClient.unsubscribeAsync(topic);

    res.json({
      success: true,
      message: `Unsubscribed from ${topic}`,
      topic,
      remainingSubscriptions: mqttClient.getSubscribedTopics()
    });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * GET /mqtt/topics - Get all subscribed topics
 */
router.get('/mqtt/topics', (req: Request, res: Response) => {
  if (!mqttClient) {
    return res.status(500).json({ 
      error: 'MQTT client not initialized' 
    });
  }

  const topics = mqttClient.getSubscribedTopics();

  res.json({
    count: topics.length,
    topics,
    message: `Currently subscribed to ${topics.length} topic(s)`
  });
});

export { router as mqttRouter, initMQTT };
