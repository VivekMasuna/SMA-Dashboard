const Post = require('../models/Post');
const { exec } = require('child_process');
const path = require('path');

exports.getDashboardStats = async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const stats = await Promise.all([
      // Total posts
      Post.countDocuments({ timestamp: { $gte: startDate } }),
      
      // Total users
      Post.distinct('user_id', { timestamp: { $gte: startDate } }),
      
      // Total engagement
      Post.aggregate([
        { $match: { timestamp: { $gte: startDate } } },
        { $project: { total: { $add: ['$engagement.likes', '$engagement.retweets', '$engagement.comments'] } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      
      // Trending hashtags
      Post.getTrendingHashtags(parseInt(days), 10)
    ]);

    res.json({
      totalPosts: stats[0],
      totalUsers: stats[1].length,
      totalEngagement: stats[2][0]?.total || 0,
      trendingHashtags: stats[3]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTrendingHashtags = async (req, res) => {
  try {
    const { days = 7, limit = 20 } = req.query;
    const hashtags = await Post.getTrendingHashtags(parseInt(days), parseInt(limit));
    res.json(hashtags);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserAnalytics = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const userStats = await Post.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: '$user_id',
          user_name: { $first: '$user_name' },
          post_count: { $sum: 1 },
          total_likes: { $sum: '$engagement.likes' },
          total_retweets: { $sum: '$engagement.retweets' },
          total_comments: { $sum: '$engagement.comments' },
          avg_engagement: { $avg: { $add: ['$engagement.likes', '$engagement.retweets', '$engagement.comments'] } }
        }
      },
      { $sort: { post_count: -1 } },
      { $limit: 50 }
    ]);

    res.json(userStats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTimeSeriesData = async (req, res) => {
  try {
    const { days = 30, groupBy = 'day' } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    let format, dateFormat;
    if (groupBy === 'hour') {
      format = '%Y-%m-%d %H:00:00';
      dateFormat = '%Y-%m-%d %H';
    } else if (groupBy === 'day') {
      format = '%Y-%m-%d';
      dateFormat = '%Y-%m-%d';
    } else {
      format = '%Y-%m';
      dateFormat = '%Y-%m';
    }

    const timeSeries = await Post.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: {
            $dateToString: { format: format, date: '$timestamp' }
          },
          post_count: { $sum: 1 },
          total_likes: { $sum: '$engagement.likes' },
          total_retweets: { $sum: '$engagement.retweets' },
          total_comments: { $sum: '$engagement.comments' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(timeSeries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTopPosts = async (req, res) => {
  try {
    const { days = 7, limit = 10, sortBy = 'engagement' } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    let sortField = {};
    if (sortBy === 'engagement') {
      sortField = { 'engagement.likes': -1, 'engagement.retweets': -1 };
    } else if (sortBy === 'recent') {
      sortField = { timestamp: -1 };
    } else if (sortBy === 'virality') {
      // Sort by calculated engagement per time
      sortField = { timestamp: -1 };
    }

    const posts = await Post.find({ timestamp: { $gte: startDate } })
      .sort(sortField)
      .limit(parseInt(limit))
      .exec();

    // Calculate virality score if needed
    const postsWithVirality = posts.map(post => {
      const postObj = post.toObject();
      postObj.virality_score = post.calculateVirality();
      postObj.total_engagement = post.total_engagement;
      return postObj;
    });

    if (sortBy === 'virality') {
      postsWithVirality.sort((a, b) => b.virality_score - a.virality_score);
    }

    res.json(postsWithVirality);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPlatformAnalytics = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const platformStats = await Post.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      {
        $group: {
          _id: '$platform',
          totalPosts: { $sum: 1 },
          totalLikes: { $sum: '$engagement.likes' },
          totalRetweets: { $sum: '$engagement.retweets' },
          totalComments: { $sum: '$engagement.comments' },
          avgEngagement: { $avg: { $add: ['$engagement.likes', '$engagement.retweets', '$engagement.comments'] } },
          uniqueUsers: { $addToSet: '$user_id' }
        }
      },
      {
        $project: {
          platform: '$_id',
          totalPosts: 1,
          totalLikes: 1,
          totalRetweets: 1,
          totalComments: 1,
          avgEngagement: { $round: ['$avgEngagement', 2] },
          uniqueUsers: { $size: '$uniqueUsers' }
        }
      },
      { $sort: { totalPosts: -1 } }
    ]);

    res.json(platformStats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getComparisonAnalytics = async (req, res) => {
  try {
    const { period = 'week', metric = 'posts' } = req.query;
    const now = new Date();
    
    let currentStart, previousStart;
    
    if (period === 'week') {
      currentStart = new Date(now);
      currentStart.setDate(currentStart.getDate() - 7);
      previousStart = new Date(currentStart);
      previousStart.setDate(previousStart.getDate() - 7);
    } else if (period === 'month') {
      currentStart = new Date(now);
      currentStart.setMonth(currentStart.getMonth() - 1);
      previousStart = new Date(currentStart);
      previousStart.setMonth(previousStart.getMonth() - 1);
    } else {
      currentStart = new Date(now);
      currentStart.setDate(currentStart.getDate() - 7);
      previousStart = new Date(currentStart);
      previousStart.setDate(previousStart.getDate() - 7);
    }

    const [current, previous] = await Promise.all([
      getMetricData(currentStart, now, metric),
      getMetricData(previousStart, currentStart, metric)
    ]);

    const change = previous > 0 ? ((current - previous) / previous * 100) : 0;
    const changeAbsolute = current - previous;

    res.json({
      current,
      previous,
      change: Math.round(change * 100) / 100,
      changeAbsolute,
      trend: change > 0 ? 'up' : change < 0 ? 'down' : 'neutral',
      period,
      metric
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

async function getMetricData(startDate, endDate, metric) {
  switch (metric) {
    case 'posts':
      return Post.countDocuments({ timestamp: { $gte: startDate, $lte: endDate } });
    
    case 'users':
      const users = await Post.distinct('user_id', { timestamp: { $gte: startDate, $lte: endDate } });
      return users.length;
    
    case 'engagement':
      const engagement = await Post.aggregate([
        { $match: { timestamp: { $gte: startDate, $lte: endDate } } },
        { $project: { total: { $add: ['$engagement.likes', '$engagement.retweets', '$engagement.comments'] } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]);
      return engagement[0]?.total || 0;
    
    default:
      return 0;
  }
}

exports.getSentimentAnalysis = async (req, res) => {
  try {
    const rScriptPath = path.join(__dirname, '../r-scripts/sentiment-analysis.R');
    
    // Check if R is available first
    exec('Rscript --version', (versionError) => {
      if (versionError) {
        console.warn('R is not available. Returning mock sentiment data.');
        const mockData = {
          overall_sentiment: {
            positive: 65,
            negative: 20,
            neutral: 15
          },
          average_sentiment_score: 0.45,
          most_positive_post: {
            content: "Love this product! It's amazing and exceeded all my expectations. Highly recommend!",
            score: 0.92
          },
          most_negative_post: {
            content: "Very disappointed with the service. Poor quality and terrible customer support.",
            score: -0.85
          },
          _mock: true,
          _warning: 'R is not available. This is mock data.'
        };
        return res.json(mockData);
      }
      
      // R is available, execute the script
      exec(`Rscript ${rScriptPath}`, { timeout: 30000 }, (error, stdout, stderr) => {
        if (error) {
          console.error(`Error executing R script: ${error.message}`);
          
          // Check if it's a "command not found" error
          if (error.message.includes('not recognized') || error.message.includes('not found') || stderr.includes('not recognized')) {
            console.warn('Rscript not found. Returning mock sentiment data.');
            const mockData = {
              overall_sentiment: {
                positive: 65,
                negative: 20,
                neutral: 15
              },
              average_sentiment_score: 0.45,
              most_positive_post: {
                content: "Love this product! It's amazing and exceeded all my expectations. Highly recommend!",
                score: 0.92
              },
              most_negative_post: {
                content: "Very disappointed with the service. Poor quality and terrible customer support.",
                score: -0.85
              },
              _mock: true,
              _warning: 'R is not available. This is mock data.'
            };
            return res.json(mockData);
          }
          
          return res.status(500).json({ 
            message: 'Error running sentiment analysis',
            error: error.message,
            stderr: stderr 
          });
        }
        
        try {
          const result = JSON.parse(stdout);
          res.json(result);
        } catch (parseError) {
          console.error('Error parsing R script output:', parseError);
          res.status(500).json({ 
            message: 'Error parsing R script output',
            error: parseError.message,
            output: stdout
          });
        }
      });
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
