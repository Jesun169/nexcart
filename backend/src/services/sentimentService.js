/**
 * Rule-based sentiment classifier.
 * Keyword-driven, uses star rating as a fallback signal. Not ML.
 */
const POSITIVE = [
  'excellent', 'great', 'unbelievable', 'fast', 'top-notch', 'love', 'amazing',
  'super', 'best', 'good', 'lightweight', 'comfortable', 'solid', 'awesome',
  'perfect', 'recommend', 'worth',
];

const NEGATIVE = [
  'disappointing', 'slow', 'heavy', 'poor', 'bad', 'defect', 'broke', 'terrible',
  'worst', 'snug', 'expensive', 'heating', 'issue', 'fail', 'broken', 'waste',
];

export const analyzeReviewSentiment = (comment, rating) => {
  const text = (comment || '').toLowerCase();
  const numericRating = Number(rating) || 3;

  if (!text) {
    return {
      sentiment: numericRating >= 4 ? 'positive' : numericRating <= 2 ? 'negative' : 'neutral',
      pros: [],
      cons: [],
    };
  }

  let posCount = 0;
  let negCount = 0;
  for (const t of POSITIVE) if (text.includes(t)) posCount++;
  for (const t of NEGATIVE) if (text.includes(t)) negCount++;

  let sentiment = 'neutral';
  if (numericRating >= 4 && posCount >= negCount) sentiment = 'positive';
  else if (numericRating <= 2 || negCount > posCount) sentiment = 'negative';
  else if (posCount > 0 && negCount > 0) sentiment = 'mixed';

  const pros = [];
  const cons = [];

  if (text.includes('battery')) {
    if (text.match(/battery\s+(lasts|life)/) || text.includes('long battery')) pros.push('Long Battery Life');
    if (text.includes('drain')) cons.push('Battery Drains Quickly');
  }
  if (text.match(/(display|screen).*(gorgeous|bright|crisp)/)) pros.push('Stunning Display');
  if (text.match(/(fast|performance|responsive)/)) pros.push('High Performance');
  if (text.includes('heavy')) cons.push('Heavy');
  if (text.match(/(snug|tight fit|runs small)/)) cons.push('Sizing Runs Small');

  if (pros.length === 0 && sentiment === 'positive') pros.push('High Quality Build', 'Good Value');
  if (cons.length === 0 && sentiment === 'negative') cons.push('Not As Expected');

  return { sentiment, pros, cons };
};