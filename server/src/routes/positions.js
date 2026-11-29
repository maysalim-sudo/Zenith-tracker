const express = require('express');
const mongoose = require('mongoose');
const { z } = require('zod');
const Position = require('../models/Position');
const { validate } = require('../middleware/validate');
const { notFound } = require('../lib/errors');

// Saved playback positions. Mounted behind requireAuth and the database.
const router = express.Router();

const MIN_SECONDS = 30; // opening an episode by mistake isn't "0 min in"
const FINISHED = 0.9; // the same point Streaming checks the episode off

const mediaType = z.enum(['tv', 'movie']);
const tmdbId = z.coerce.number().int().positive();
const objectId = z.string().refine((v) => mongoose.isValidObjectId(v), 'is not a valid id');

router.put(
  '/',
  validate({
    body: z
      .object({
        tmdbId,
        mediaType,
        season: z.number().int().min(0).nullish(),
        episode: z.number().int().min(0).nullish(),
        seconds: z.number().min(0).max(86400),
        duration: z.number().positive().max(86400),
      })
      .refine((b) => b.seconds <= b.duration, 'seconds: is past the end'),
  }),
  async (req, res) => {
    const { seconds, duration, ...b } = req.valid.body;
    const key = {
      userId: req.userId,
      tmdbId: b.tmdbId,
      mediaType: b.mediaType,
      season: b.mediaType === 'tv' ? (b.season ?? null) : null,
      episode: b.mediaType === 'tv' ? (b.episode ?? null) : null,
    };
    if (seconds >= FINISHED * duration) {
      await Position.deleteOne(key);
      return res.json({ position: null, finished: true });
    }
    if (seconds < MIN_SECONDS) return res.json({ position: null });
    const position = await Position.findOneAndUpdate(key, { seconds, duration }, { upsert: true, new: true });
    res.json({ position });
  }
);

router.get(
  '/recent',
  validate({ query: z.object({ limit: z.coerce.number().int().min(1).max(50).default(20) }) }),
  async (req, res) => {
    const positions = await Position.find({ userId: req.userId }).sort({ updatedAt: -1 }).limit(req.valid.query.limit);
    res.json({ positions });
  }
);

router.get('/', validate({ query: z.object({ tmdbId, mediaType }) }), async (req, res) => {
  const positions = await Position.find({ userId: req.userId, ...req.valid.query }).sort({ updatedAt: -1 });
  res.json({ positions });
});

router.delete('/:id', validate({ params: z.object({ id: objectId }) }), async (req, res) => {
  const result = await Position.deleteOne({ _id: req.valid.params.id, userId: req.userId });
  if (result.deletedCount === 0) throw notFound('That position is not yours');
  res.json({ ok: true });
});

module.exports = router;
