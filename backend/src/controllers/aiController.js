import { asyncHandler } from '../utils/asyncHandler.js';
import { parseNaturalLanguageQuery } from '../services/nlpService.js';
import { getRecommendationsForUser } from '../services/recommendationService.js';

export const handleAiQuery = asyncHandler(async (req, res) => {
  const { query } = req.body;
  const parsed = parseNaturalLanguageQuery(query);
  res.json({
    success: true,
    data: {
      query,
      extractedFilters: parsed.extractedFilters,
      parsedKeywords: parsed.parsedKeywords,
    },
  });
});

export const getUserRecommendations = asyncHandler(async (req, res) => {
  const recs = await getRecommendationsForUser(req.user?._id || null, 6);
  res.json({ success: true, data: recs });
});