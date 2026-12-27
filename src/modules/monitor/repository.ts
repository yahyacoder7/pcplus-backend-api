import { MonitorModel } from '../../models/Monitor.js';
import type { CreateMonitorBody, UpdateMonitorBody } from './schema.js';

// Only Mongoose queries live here — no business logic, no request/reply objects.
export const monitorRepository = {
  // Find the monitor specs linked to a product id (or null if missing).
  findByProductId(productId: string) {
    return MonitorModel.findOne({ productId });
  },

  // Insert a new monitor document and return the saved document (with its _id).
  create(data: CreateMonitorBody) {
    return MonitorModel.create(data);
  },

  // Update by product id and return the updated document after running schema validators.
  updateByProductId(productId: string, data: UpdateMonitorBody) {
    return MonitorModel.findOneAndUpdate({ productId }, data, {
      returnDocument: 'after',
      runValidators: true,
    });
  },

  // Delete by product id and return the removed document (or null if not found).
  deleteByProductId(productId: string) {
    return MonitorModel.findOneAndDelete({ productId });
  },
};
