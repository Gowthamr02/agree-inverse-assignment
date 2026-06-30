import mongoose from 'mongoose';

/**
 * One raw sensor reading. We store the data exactly as the sensor reports it
 * (field names mirror the assignment JSON schema). All derived values
 * (VPD, stress %, trends, etc.) are computed from these raw fields so the
 * database stays a faithful, un-opinionated record of what the sensor saw.
 */
const readingSchema = new mongoose.Schema(
  {
    FId: { type: String, required: true }, // Farm ID
    Id: { type: String, required: true }, // Message ID (increments per reading)
    UId: { type: String }, // User ID
    BId: { type: String }, // Batch ID
    DId: { type: String, required: true, index: true }, // Device ID: D1/D2/D3

    CO2: Number, // ppm        400-1200
    WS: Number, //  m/s        0-10
    par: Number, // µmol/m²/s  0-2000
    CT: Number, //  °C         15-45  (canopy temperature)
    CH: Number, //  %          20-95  (canopy humidity)
    N: Number, //   mg/L       0-200
    P: Number, //   mg/L       0-100
    K: Number, //   mg/L       0-250
    ST: Number, //  °C         10-50  (soil temperature)
    SM: Number, //  %          0-100  (soil moisture)
    EC: Number, //  mS/cm      0-5
    Ph: Number, //  pH         4.5-8.5
  },
  { timestamps: true }
);

// Most queries are "latest N readings for a device", so index on device + time.
readingSchema.index({ DId: 1, createdAt: -1 });

export const Reading = mongoose.model('Reading', readingSchema);
