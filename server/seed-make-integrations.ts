import { db } from './db.js';
import { makeIntegrations, makeExecutionLogs } from '../shared/schema.js';

export async function seedMakeIntegrations() {
  console.log('Seeding Make.com integrations...');
  
  try {
    // Insert sample integrations
    const [integration1] = await db.insert(makeIntegrations).values({
      name: 'Payment Processing Automation',
      webhookUrl: 'https://hook.eu1.make.com/xyz123',
      secretKey: 'secret_key_123',
      triggerEvents: ['order.created', 'payment.received', 'payment.failed'],
      description: 'Automates payment processing workflows including order notifications and payment confirmations',
      isActive: true,
      lastTriggered: new Date(),
      settings: { 
        timeout: 30000,
        retryAttempts: 3,
        emailNotifications: true 
      }
    }).returning();

    const [integration2] = await db.insert(makeIntegrations).values({
      name: 'Vendor Payout System',
      webhookUrl: 'https://hook.eu1.make.com/abc456',
      secretKey: 'secret_key_456',
      triggerEvents: ['vendor.payout', 'commission.calculated'],
      description: 'Handles automated vendor payouts and commission calculations',
      isActive: true,
      lastTriggered: new Date(Date.now() - 86400000),
      settings: { 
        timeout: 60000,
        retryAttempts: 5,
        emailNotifications: true 
      }
    }).returning();

    const [integration3] = await db.insert(makeIntegrations).values({
      name: 'Inventory Management',
      webhookUrl: 'https://hook.eu1.make.com/def789',
      secretKey: 'secret_key_789',
      triggerEvents: ['inventory.low', 'product.approved'],
      description: 'Monitors inventory levels and manages product approval workflows',
      isActive: false,
      lastTriggered: null,
      settings: { 
        timeout: 45000,
        retryAttempts: 2,
        emailNotifications: false 
      }
    }).returning();

    // Insert sample execution logs
    const executionLogs = [
      {
        automationId: integration1.id,
        status: 'success' as const,
        payload: {
          orderId: 'ORD001',
          amount: 299.99,
          currency: 'INR',
          customerId: 'CUST001'
        },
        response: {
          success: true,
          messageId: 'MSG001',
          processedAt: new Date().toISOString()
        },
        executedAt: new Date()
      },
      {
        automationId: integration1.id,
        status: 'success' as const,
        payload: {
          orderId: 'ORD002',
          amount: 149.50,
          currency: 'INR',
          customerId: 'CUST002'
        },
        response: {
          success: true,
          messageId: 'MSG002',
          processedAt: new Date(Date.now() - 3600000).toISOString()
        },
        executedAt: new Date(Date.now() - 3600000)
      },
      {
        automationId: integration2.id,
        status: 'success' as const,
        payload: {
          vendorId: 'VEN001',
          payoutAmount: 2500.00,
          currency: 'INR',
          commissionRate: 0.15
        },
        response: {
          success: true,
          transactionId: 'TXN001',
          processedAt: new Date(Date.now() - 7200000).toISOString()
        },
        executedAt: new Date(Date.now() - 7200000)
      },
      {
        automationId: integration1.id,
        status: 'failed' as const,
        payload: {
          orderId: 'ORD003',
          amount: 89.99,
          currency: 'INR',
          customerId: 'CUST003'
        },
        response: null,
        errorMessage: 'Webhook endpoint returned 500 Internal Server Error',
        executedAt: new Date(Date.now() - 1800000)
      },
      {
        automationId: integration2.id,
        status: 'pending' as const,
        payload: {
          vendorId: 'VEN002',
          payoutAmount: 1200.00,
          currency: 'INR',
          commissionRate: 0.12
        },
        response: null,
        executedAt: new Date(Date.now() - 900000)
      }
    ];

    await db.insert(makeExecutionLogs).values(executionLogs);

    console.log('Make.com integrations seeded successfully');
    console.log(`- Created ${3} integrations`);
    console.log(`- Created ${executionLogs.length} execution logs`);
    
  } catch (error) {
    console.error('Error seeding Make.com integrations:', error);
    throw error;
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedMakeIntegrations().then(() => {
    console.log('Seeding completed');
    process.exit(0);
  }).catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });
}