// import { db } from "./db";
// import { makeIntegrations, makeExecutions } from "../shared/schema";
// import { eq, and, sql } from "drizzle-orm";

// export async function triggerMakeWebhook(event: string, data: any) {
//   try {
//     console.log(`Triggering Make.com webhooks for event: ${event}`);

//     // Find active integrations that listen to this event
//     const activeIntegrations = await db
//       .select()
//       .from(makeIntegrations)
//       .where(and(
//         eq(makeIntegrations.isActive, true),
//         sql`${makeIntegrations.triggerEvents} @> ${JSON.stringify([event])}`
//       ));

//     console.log(`Found ${activeIntegrations.length} active integrations for event: ${event}`);

//     for (const integration of activeIntegrations) {
//       try {
//         const payload = {
//           event,
//           data,
//           timestamp: new Date().toISOString(),
//           source: 'ecommerce-platform',
//           integrationId: integration.id
//         };

//         console.log(`Sending webhook to: ${integration.webhookUrl.substring(0, 50)}...`);

//         const response = await fetch(integration.webhookUrl, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             ...(integration.secretKey && { 'X-Secret-Key': integration.secretKey }),
//             'User-Agent': 'Ecommerce-Platform-Webhook/1.0'
//           },
//           body: JSON.stringify(payload),
//           timeout: 30000 // 30 second timeout
//         });

//         const statusText = response.ok ? 'success' : 'failed';
//         const message = response.ok ?
//           `${event} webhook sent successfully (${response.status})` :
//           `Webhook failed with status ${response.status}: ${response.statusText}`;

//         // Log execution
//         await db.insert(makeExecutions).values({
//           integrationId: integration.id,
//           status: statusText,
//           message,
//           requestData: payload,
//           responseData: response.ok ? { status: response.status, statusText: response.statusText } : null,
//           executedAt: new Date()
//         });

//         // Update last run time
//         await db
//           .update(makeIntegrations)
//           .set({ lastRun: new Date() })
//           .where(eq(makeIntegrations.id, integration.id));

//         console.log(`Webhook ${statusText} for integration: ${integration.name}`);

//       } catch (webhookError) {
//         console.error(`Error triggering webhook for integration ${integration.id}:`, webhookError);

//         // Log failed execution
//         await db.insert(makeExecutions).values({
//           integrationId: integration.id,
//           status: 'failed',
//           message: `Webhook error: ${webhookError.message}`,
//           requestData: { event, data },
//           executedAt: new Date()
//         });
//       }
//     }
//   } catch (error) {
//     console.error('Error in triggerMakeWebhook:', error);
//   }
// }

// // Predefined webhook events
// export const WEBHOOK_EVENTS = {
//   ORDER_CREATED: 'order.created',
//   ORDER_UPDATED: 'order.updated',
//   PAYMENT_RECEIVED: 'payment.received',
//   PAYMENT_FAILED: 'payment.failed',
//   REFUND_PROCESSED: 'refund.processed',
//   VENDOR_PAYOUT: 'vendor.payout',
//   LOW_STOCK: 'low.stock',
//   PRODUCT_CREATED: 'product.created',
//   PRODUCT_UPDATED: 'product.updated',
//   USER_REGISTERED: 'user.registered'
// } as const;

// // Helper functions for common webhook triggers
// export async function notifyOrderCreated(order: any) {
//   await triggerMakeWebhook(WEBHOOK_EVENTS.ORDER_CREATED, {
//     orderId: order.id,
//     userId: order.userId,
//     total: order.total,
//     status: order.status,
//     items: order.items,
//     createdAt: order.createdAt
//   });
// }

// export async function notifyPaymentReceived(payment: any) {
//   await triggerMakeWebhook(WEBHOOK_EVENTS.PAYMENT_RECEIVED, {
//     paymentId: payment.id,
//     orderId: payment.orderId,
//     amount: payment.amount,
//     method: payment.method,
//     status: payment.status
//   });
// }

// export async function notifyLowStock(product: any, currentStock: number) {
//   await triggerMakeWebhook(WEBHOOK_EVENTS.LOW_STOCK, {
//     productId: product.id,
//     productName: product.name,
//     currentStock,
//     threshold: product.lowStockThreshold || 10,
//     vendorId: product.vendorId
//   });
// }
