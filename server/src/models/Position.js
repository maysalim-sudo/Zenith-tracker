const mongoose = require('mongoose');

/**
 * Where you stopped in an episode or a movie (season/episode null), saved by
 * Zenith Streaming and shown by both apps ("32 min in"). Finished ones are
 * deleted, so every document is something to resume.
 */
const PositionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tmdbId: { type: Number, required: true },
    mediaType: { type: String, enum: ['tv', 'movie'], required: true },
    season: { type: Number, default: null },
    episode: { type: Number, default: null },
    seconds: { type: Number, required: true },
    duration: { type: Number, required: true },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

PositionSchema.index({ userId: 1, tmdbId: 1, mediaType: 1, season: 1, episode: 1 }, { unique: true });
PositionSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('Position', PositionSchema);
