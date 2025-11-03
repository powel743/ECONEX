const WasteRequest = require('../models/WasteRequest');

exports.aggregatedCollectedKg = async (req, res, next) => {
  try {
    const agg = await WasteRequest.aggregate([
      { $match: { status: 'collected' } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' } }, totalKg: { $sum: '$weightKg' } } },
      { $sort: { _id: -1 } },
      { $limit: 30 }
    ]);
    res.json(agg);
  } catch (err) {
    next(err);
  }
};
