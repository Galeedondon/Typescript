/**
 * Environment Configuration Validator
 * 
 * Checks that all required environment variables are set
 */

export function validateEnvironmentConfig(): void {
  const requiredVars = {
    DATABASE_URL: 'PostgreSQL connection string',
    MQTT_BROKER_URL: 'MQTT broker URL',
    MQTT_USERNAME: 'MQTT username',
    MQTT_PASSWORD: 'MQTT password',
  };

  const missingVars: string[] = [];

  for (const [varName, description] of Object.entries(requiredVars)) {
    if (!process.env[varName]) {
      missingVars.push(`  ❌ ${varName} (${description})`);
    }
  }

  if (missingVars.length > 0) {
    console.error('\n❌ Missing required environment variables:\n');
    missingVars.forEach((msg) => console.error(msg));
    console.error('\nPlease check your .env file and ensure all required variables are set.\n');
    process.exit(1);
  }

  console.log('✅ All environment variables configured correctly');
}

/**
 * Log configuration summary (without sensitive values)
 */
export function logConfigSummary(): void {
  console.log('\n📋 Configuration Summary:');
  console.log(`   🗄️  Database: ${process.env.DATABASE_URL?.substring(0, 40)}...`);
  console.log(`   🔌 MQTT Broker: ${process.env.MQTT_BROKER_URL}`);
  console.log(`   👤 MQTT User: ${process.env.MQTT_USERNAME}`);
  console.log(`   🔴 Redis: ${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`);
  console.log();
}
