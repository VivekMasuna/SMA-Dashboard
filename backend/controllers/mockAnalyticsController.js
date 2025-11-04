const Post = require('../models/Post');

class MockAnalyticsController {
    
    // Mock sentiment analysis
    async getSentimentAnalysis(req, res) {
        try {
            // Get some posts to analyze
            const posts = await Post.find().limit(100);
            
            // Generate mock sentiment data
            const mockSentiment = {
                overall_sentiment: {
                    positive: Math.random() * 40 + 30, // 30-70%
                    negative: Math.random() * 20 + 10, // 10-30%
                    neutral: Math.random() * 30 + 20   // 20-50%
                },
                average_sentiment_score: (Math.random() * 0.6) - 0.3, // -0.3 to 0.3
                total_posts_analyzed: posts.length,
                most_positive_post: {
                    content: posts[0]?.content || "Great advancements in AI technology!",
                    score: 0.89
                },
                most_negative_post: {
                    content: posts[1]?.content || "Struggling with data processing issues.",
                    score: -0.76
                },
                sentiment_trend: {
                    dates: ['2024-01-01', '2024-01-02', '2024-01-03', '2024-01-04', '2024-01-05'],
                    scores: [0.1, -0.2, 0.3, -0.1, 0.4]
                }
            };

            console.log('📊 Using mock sentiment analysis data');
            res.json(mockSentiment);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    // Mock advanced analytics
    async getAdvancedAnalytics(req, res) {
        try {
            const mockAdvanced = {
                time_series_analysis: {
                    forecast: {
                        historical: [100, 150, 130, 200, 180, 220, 190, 210, 240, 230],
                        forecast_mean: [245, 260, 275, 290],
                        forecast_lower: [220, 230, 245, 260],
                        forecast_upper: [270, 290, 305, 320]
                    }
                },
                user_clustering: {
                    clusters: [
                        { cluster: 1, users: 45, avg_engagement_rate: 0.15, label: "High Engagers" },
                        { cluster: 2, users: 120, avg_engagement_rate: 0.08, label: "Medium Engagers" },
                        { cluster: 3, users: 235, avg_engagement_rate: 0.03, label: "Low Engagers" }
                    ],
                    total_users: 400
                },
                correlation_analysis: {
                    likes_retweets: 0.78,
                    likes_comments: 0.65,
                    retweets_comments: 0.71
                }
            };

            console.log('📈 Using mock advanced analytics data');
            res.json(mockAdvanced);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }

    // Mock forecasting
    async getForecasting(req, res) {
        try {
            const mockForecast = {
                historical_data: {
                    dates: ['2024-01-01', '2024-01-02', '2024-01-03', '2024-01-04', '2024-01-05'],
                    engagement: [100, 150, 130, 200, 180],
                    posts: [10, 15, 12, 20, 18]
                },
                forecasts: {
                    arima: {
                        mean: [190, 205, 220, 235],
                        lower: [170, 180, 195, 210],
                        upper: [210, 230, 245, 260]
                    }
                },
                model_accuracy: {
                    arima: { RMSE: 15.2, MAPE: 8.5 }
                },
                best_model: "arima"
            };

            console.log('🔮 Using mock forecasting data');
            res.json(mockForecast);
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
}

module.exports = new MockAnalyticsController();