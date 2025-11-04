const Post = require('../models/Post');

class NodeSentimentController {
    
    async getSentimentAnalysis(req, res) {
        try {
            const posts = await Post.find().limit(500);
            
            if (posts.length === 0) {
                return res.status(404).json({ message: "No posts available for analysis" });
            }

            let positive = 0;
            let negative = 0;
            let neutral = 0;
            let totalScore = 0;
            let sentimentScores = [];

            const analyzedPosts = posts.map(post => {
                // Use the sentiment analysis function
                const score = this.analyzeSentiment(post.content);
                
                totalScore += score;
                sentimentScores.push(score);

                // Categorize sentiment
                if (score > 0.1) {
                    positive++;
                } else if (score < -0.1) {
                    negative++;
                } else {
                    neutral++;
                }

                return {
                    content: post.content,
                    score: score
                };
            });

            // Find most positive and negative posts
            const mostPositive = analyzedPosts.reduce((max, post) => post.score > max.score ? post : max, analyzedPosts[0]);
            const mostNegative = analyzedPosts.reduce((min, post) => post.score < min.score ? post : min, analyzedPosts[0]);

            const results = {
                overall_sentiment: {
                    positive: (positive / posts.length) * 100,
                    negative: (negative / posts.length) * 100,
                    neutral: (neutral / posts.length) * 100
                },
                average_sentiment_score: totalScore / posts.length,
                total_posts_analyzed: posts.length,
                most_positive_post: {
                    content: mostPositive.content,
                    score: mostPositive.score
                },
                most_negative_post: {
                    content: mostNegative.content,
                    score: mostNegative.score
                },
                sentiment_distribution: {
                    very_positive: sentimentScores.filter(s => s > 2).length,
                    positive: sentimentScores.filter(s => s > 0.1 && s <= 2).length,
                    neutral: sentimentScores.filter(s => s >= -0.1 && s <= 0.1).length,
                    negative: sentimentScores.filter(s => s < -0.1 && s >= -2).length,
                    very_negative: sentimentScores.filter(s => s < -2).length
                }
            };

            console.log(`✅ Node.js sentiment analysis completed: ${posts.length} posts analyzed`);
            res.json(results);

        } catch (error) {
            console.error('Error in Node.js sentiment analysis:', error);
            res.status(500).json({ message: error.message });
        }
    }

    // Simple sentiment analysis function
    analyzeSentiment(text) {
        if (!text || typeof text !== 'string') {
            return 0;
        }

        const positiveWords = [
            'good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'awesome',
            'love', 'like', 'nice', 'perfect', 'best', 'better', 'happy', 'joy', 'pleased',
            'success', 'win', 'winner', 'achievement', 'progress', 'improve', 'brilliant',
            'outstanding', 'superb', 'remarkable', 'impressive', 'exciting', 'promising',
            'innovative', 'breakthrough', 'revolutionary', 'cutting-edge', 'advanced'
        ];

        const negativeWords = [
            'bad', 'terrible', 'awful', 'horrible', 'hate', 'dislike', 'worst', 'worse',
            'sad', 'angry', 'upset', 'frustrated', 'failure', 'lose', 'loser', 'problem',
            'issue', 'error', 'bug', 'broken', 'difficult', 'hard', 'challenging', 'struggle',
            'disappointing', 'poor', 'weak', 'terrible', 'awful', 'horrible', 'complicated',
            'inefficient', 'outdated', 'limited', 'restrictive', 'problematic'
        ];

        const words = text.toLowerCase().split(/\s+/);
        let score = 0;

        words.forEach(word => {
            // Remove punctuation
            const cleanWord = word.replace(/[^\w]/g, '');
            
            if (positiveWords.includes(cleanWord)) {
                score += 1;
            } else if (negativeWords.includes(cleanWord)) {
                score -= 1;
            }
        });

        // Normalize score based on text length
        return words.length > 0 ? score / Math.sqrt(words.length) : 0;
    }
}

// Create instance and bind methods
const controller = new NodeSentimentController();

// Ensure methods are properly bound
controller.getSentimentAnalysis = controller.getSentimentAnalysis.bind(controller);
controller.analyzeSentiment = controller.analyzeSentiment.bind(controller);

module.exports = controller;