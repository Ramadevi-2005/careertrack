const Application = require('../models/Application');
const { asyncHandler } = require('./applicationController');

// GET /api/dashboard/stats
const getStats = asyncHandler(async (req, res) => {
  // Count applications per status in one database query
  const grouped = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);

  const counts = {};
  grouped.forEach((item) => {
    counts[item._id] = item.count;
  });

  const stats = {
    total: grouped.reduce((sum, item) => sum + item.count, 0),
    applied: counts['Applied'] || 0,
    assessment: counts['Assessment'] || 0,
    interview: counts['Interview'] || 0,
    selected: counts['Selected'] || 0,
    rejected: counts['Rejected'] || 0,
    onHold: counts['On Hold'] || 0,
  };

  res.status(200).json({ success: true, data: stats });
});

module.exports = { getStats };
