const mongoose = require('mongoose');

const engagementSchema = new mongoose.Schema({
  likes: { type: Number, default: 0 },
  retweets: { type: Number, default: 0 },
  comments: { type: Number, default: 0 },
  shares: { type: Number, default: 0 }
});

const postSchema = new mongoose.Schema({
  post_id: { type: String, required: true, unique: true },
  user_id: { type: String, required: true },
  user_name: { type: String, required: true },
  content: { type: String, required: true },
  hashtags: [{ type: String }],
  engagement: engagementSchema,
  timestamp: { type: Date, default: Date.now },
  language: { type: String, default: 'en' },
  location: { type: String },
  platform: { type: String, enum: ['twitter', 'facebook', 'instagram', 'linkedin'], default: 'twitter' },
  sentiment_score: { type: Number, default: 0 },
  category: { type: String }
}, {
  timestamps: true
});

// Indexes for better query performance
postSchema.index({ timestamp: -1 });
postSchema.index({ hashtags: 1 });
postSchema.index({ 'engagement.likes': -1 });
postSchema.index({ user_id: 1, timestamp: -1 });

// Virtual for total engagement
postSchema.virtual('total_engagement').get(function() {
  return this.engagement.likes + this.engagement.retweets + this.engagement.comments + this.engagement.shares;
});

// Static method for trending hashtags
postSchema.statics.getTrendingHashtags = function(days = 7, limit = 10) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    { $match: { timestamp: { $gte: startDate } } },
    { $unwind: '$hashtags' },
    { $group: { _id: '$hashtags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: limit }
  ]);
};

// Instance method to calculate virality score
postSchema.methods.calculateVirality = function() {
  const baseScore = this.total_engagement;
  const timeFactor = 1 / (1 + (Date.now() - this.timestamp) / (1000 * 60 * 60 * 24));
  return baseScore * timeFactor;
};

module.exports = mongoose.model('Post', postSchema);
