import mongoose from 'mongoose';

const deviceSchema = new mongoose.Schema(
  {
    // Logical device id used across the app: D1, D2, D3
    deviceId: { type: String, required: true, unique: true },
    // Hardware label shown in the header, e.g. "esp8266 / D1"
    hardware: { type: String, default: 'esp8266' },
    farmId: { type: String, required: true },
    farmName: { type: String, default: 'Agri Inverse Farm' },
    plantType: { type: String, default: 'Cucumber' },
    farmHealth: { type: String, default: 'Healthy' },
    plantPhase: { type: String, default: 'Harvest' },
  },
  { timestamps: true }
);

export const Device = mongoose.model('Device', deviceSchema);
