import { db } from "./db";
import { aftershipTrackings, trackingEvents, orderShipments } from "../shared/schema";
import { eq } from "drizzle-orm";

interface AfterShipTrackingData {
  tracking_number: string;
  slug: string;
  active: boolean;
  android: string[];
  custom_fields: any;
  customer_name: string;
  delivery_time: number;
  destination_country_iso3: string;
  emails: string[];
  expected_delivery: string;
  ios: string[];
  note: string;
  order_id: string;
  order_id_path: string;
  origin_country_iso3: string;
  shipment_package_count: number;
  shipment_pickup_date: string;
  shipment_delivery_date: string;
  shipment_type: string;
  shipment_weight: number;
  shipment_weight_unit: string;
  signed_by: string;
  smses: string[];
  source: string;
  tag: string;
  title: string;
  tracked_count: number;
  last_updated_at: string;
  created_at: string;
  updated_at: string;
  checkpoints: AfterShipCheckpoint[];
}

interface AfterShipCheckpoint {
  slug: string;
  city: string;
  created_at: string;
  location: string;
  country_name: string;
  message: string;
  country_iso3: string;
  tag: string;
  subtag: string;
  subtag_message: string;
  checkpoint_time: string;
  coordinates: number[];
  state: string;
  zip: string;
}

interface AfterShipResponse {
  meta: {
    code: number;
  };
  data: {
    tracking: AfterShipTrackingData;
  };
}

interface AfterShipCreateRequest {
  tracking_number: string;
  slug: string;
  title?: string;
  smses?: string[];
  emails?: string[];
  order_id?: string;
  order_id_path?: string;
  custom_fields?: any;
}

class AfterShipService {
  private apiKey: string;
  private baseUrl = 'https://api.aftership.com/v4';

  constructor() {
    this.apiKey = process.env.AFTERSHIP_API_KEY || '';
    if (!this.apiKey) {
      console.warn('AFTERSHIP_API_KEY not found - shipment tracking will be disabled');
    }
  }

  private async makeRequest(endpoint: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', data?: any) {
    if (!this.apiKey) {
      throw new Error('AfterShip API key not configured');
    }

    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'aftership-api-key': this.apiKey,
      'Content-Type': 'application/json',
    };

    const options: RequestInit = {
      method,
      headers,
    };

    if (data && (method === 'POST' || method === 'PUT')) {
      options.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(url, options);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(`AfterShip API error: ${result.meta?.message || response.statusText}`);
      }

      return result;
    } catch (error) {
      console.error('AfterShip API request failed:', error);
      throw error;
    }
  }

  async createTracking(trackingData: AfterShipCreateRequest): Promise<AfterShipTrackingData> {
    const response: AfterShipResponse = await this.makeRequest('/trackings', 'POST', {
      tracking: trackingData
    });
    return response.data.tracking;
  }

  async getTracking(slug: string, trackingNumber: string): Promise<AfterShipTrackingData> {
    const response: AfterShipResponse = await this.makeRequest(`/trackings/${slug}/${trackingNumber}`);
    return response.data.tracking;
  }

  async updateTracking(slug: string, trackingNumber: string, updateData: Partial<AfterShipCreateRequest>): Promise<AfterShipTrackingData> {
    const response: AfterShipResponse = await this.makeRequest(`/trackings/${slug}/${trackingNumber}`, 'PUT', {
      tracking: updateData
    });
    return response.data.tracking;
  }

  async deleteTracking(slug: string, trackingNumber: string): Promise<void> {
    await this.makeRequest(`/trackings/${slug}/${trackingNumber}`, 'DELETE');
  }

  async getLastCheckpoint(slug: string, trackingNumber: string): Promise<AfterShipCheckpoint | null> {
    const response: AfterShipResponse = await this.makeRequest(`/last_checkpoint/${slug}/${trackingNumber}`);
    return response.data.tracking.checkpoints?.[0] || null;
  }

  // Database integration methods
  async saveTrackingToDatabase(orderId: number, shipmentId: number | null, trackingData: AfterShipTrackingData): Promise<void> {
    try {
      await db.insert(aftershipTrackings).values({
        orderId,
        shipmentId,
        aftershipId: trackingData.tracking_number,
        trackingNumber: trackingData.tracking_number,
        slug: trackingData.slug,
        carrierName: trackingData.slug,
        tag: trackingData.tag,
        title: trackingData.title,
        origin_country_iso3: trackingData.origin_country_iso3,
        destination_country_iso3: trackingData.destination_country_iso3,
        shipment_package_count: trackingData.shipment_package_count,
        shipment_type: trackingData.shipment_type,
        delivery_time: trackingData.delivery_time,
        expected_delivery: trackingData.expected_delivery ? new Date(trackingData.expected_delivery) : null,
        signed_by: trackingData.signed_by,
        source: trackingData.source,
        tag_updated_at: trackingData.last_updated_at ? new Date(trackingData.last_updated_at) : null,
        checkpoints: trackingData.checkpoints || [],
        last_updated_at: trackingData.last_updated_at ? new Date(trackingData.last_updated_at) : null,
      }).onConflictDoUpdate({
        target: aftershipTrackings.aftershipId,
        set: {
          tag: trackingData.tag,
          title: trackingData.title,
          signed_by: trackingData.signed_by,
          tag_updated_at: trackingData.last_updated_at ? new Date(trackingData.last_updated_at) : null,
          checkpoints: trackingData.checkpoints || [],
          last_updated_at: trackingData.last_updated_at ? new Date(trackingData.last_updated_at) : null,
        }
      });

      // Save tracking events
      if (trackingData.checkpoints && trackingData.checkpoints.length > 0 && shipmentId) {
        for (const checkpoint of trackingData.checkpoints) {
          await db.insert(trackingEvents).values({
            shipmentId,
            status: checkpoint.tag,
            description: checkpoint.message,
            location: `${checkpoint.city}, ${checkpoint.state}, ${checkpoint.country_name}`,
            eventDate: new Date(checkpoint.checkpoint_time),
            aftershipId: trackingData.tracking_number,
            carrierCode: checkpoint.slug,
            checkpointData: checkpoint,
          }).onConflictDoNothing();
        }
      }
    } catch (error) {
      console.error('Failed to save tracking data to database:', error);
      throw error;
    }
  }

  async getTrackingFromDatabase(orderId: number): Promise<any> {
    try {
      const tracking = await db
        .select()
        .from(aftershipTrackings)
        .where(eq(aftershipTrackings.orderId, orderId))
        .limit(1);

      return tracking[0] || null;
    } catch (error) {
      console.error('Failed to get tracking data from database:', error);
      throw error;
    }
  }

  async syncTrackingData(slug: string, trackingNumber: string, orderId: number, shipmentId: number | null): Promise<AfterShipTrackingData> {
    try {
      const trackingData = await this.getTracking(slug, trackingNumber);
      await this.saveTrackingToDatabase(orderId, shipmentId, trackingData);
      return trackingData;
    } catch (error) {
      console.error('Failed to sync tracking data:', error);
      throw error;
    }
  }

  // Helper method to determine carrier slug from tracking number
  detectCarrierSlug(trackingNumber: string): string {
    // Basic carrier detection logic - can be expanded
    if (/^1Z[0-9A-Z]{16}$/.test(trackingNumber)) {
      return 'ups';
    } else if (/^[0-9]{12}$/.test(trackingNumber)) {
      return 'fedex';
    } else if (/^[0-9]{22}$/.test(trackingNumber)) {
      return 'usps';
    } else if (/^[0-9]{10}$/.test(trackingNumber)) {
      return 'dhl';
    } else {
      return 'unknown';
    }
  }

  // Webhook handler for AfterShip notifications
  async handleWebhook(webhookData: any): Promise<void> {
    try {
      const { tracking } = webhookData.msg;
      
      if (tracking && tracking.order_id) {
        const orderId = parseInt(tracking.order_id);
        
        // Find shipment for this order
        const shipment = await db
          .select()
          .from(orderShipments)
          .where(eq(orderShipments.orderId, orderId))
          .limit(1);

        const shipmentId = shipment[0]?.id || null;
        
        await this.saveTrackingToDatabase(orderId, shipmentId, tracking);
        
        // Update order shipment status based on tracking status
        if (shipmentId) {
          let shipmentStatus = 'in_transit';
          
          switch (tracking.tag) {
            case 'Delivered':
              shipmentStatus = 'delivered';
              break;
            case 'OutForDelivery':
              shipmentStatus = 'out_for_delivery';
              break;
            case 'Exception':
              shipmentStatus = 'exception';
              break;
            case 'InfoReceived':
              shipmentStatus = 'processing';
              break;
          }

          await db
            .update(orderShipments)
            .set({ 
              status: shipmentStatus,
              deliveredAt: tracking.tag === 'Delivered' ? new Date() : null
            })
            .where(eq(orderShipments.id, shipmentId));
        }
      }
    } catch (error) {
      console.error('Failed to handle AfterShip webhook:', error);
      throw error;
    }
  }
}

export const aftershipService = new AfterShipService();