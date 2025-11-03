const { validationResult } = require('express-validator');
const WasteRequest = require('../models/WasteRequest');
const User = require('../models/User');
const Notification = require('../utils/notification');

exports.createRequest = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { wasteType, quantity, address, pickupDate } = req.body;
    const reqDoc = new WasteRequest({
     user: req.user.id,
      wasteType,
      quantity,
      address,
      pickupDate
    });
    await reqDoc.save();

    const collectors = await User.find({ role: 'collector' }).limit(50);
    for (const c of collectors) {
      Notification.notifyCollectorNewRequest(c, reqDoc).catch(console.error);
    }

    res.status(201).json(reqDoc);
  } catch (err) {
    next(err);
  }
};

exports.getMyRequests = async (req, res, next) => {
  try {
    const docs = await WasteRequest.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(docs);
  } catch (err) {
    next(err);
  }
};

exports.getAvailable = async (req, res, next) => {
  try {
    const docs = await WasteRequest.find({ status: 'requested', assignedCollector: { $exists: false } }).sort({ createdAt: -1 }).limit(100);
    res.json(docs);
  } catch (err) {
    next(err);
  }
};

exports.assignCollector = async (req, res, next) => {
  try {
    const { id } = req.params;
    const request = await WasteRequest.findById(id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.assignedCollector) return res.status(400).json({ message: 'Already assigned' });

    request.assignedCollector = req.user.id;
    request.status = 'accepted';
    await request.save();

    const household = await User.findById(request.user);
    Notification.notifyUserCollectorAssigned(household, request).catch(console.error);

    res.json(request);
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const request = await WasteRequest.findById(id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (['collected','cancelled'].includes(status)) {
      const caller = req.currentUser;
      if (caller.role !== 'admin' && (!request.assignedCollector || request.assignedCollector.toString() !== caller._id.toString())) {
        return res.status(403).json({ message: 'Not authorized to change status' });
      }
    }

    request.status = status;
    await request.save();

    const household = await User.findById(request.user);
    Notification.notifyUserStatusChange(household, request).catch(console.error);

    res.json(request);
  } catch (err) {
    next(err);
  }
};
