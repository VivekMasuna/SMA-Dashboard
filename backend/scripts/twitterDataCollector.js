const mongoose = require('mongoose');
const axios = require('axios');
const Post = require('../models/Post');
require('dotenv').config();

class TwitterDataCollector {
    constructor() {
        this.bearerToken = process.env.TWITTER_BEARER_TOKEN;
        this.requestsMade = 0;
        this.rateLimitDelay = 60000; // 1 minute between requests
    }

    async connectDB() {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
    }

    // Method 1: Search for tweets by hashtag with rate limiting (always 50 tweets)
    async searchTweetsByHashtag(hashtag, maxResults = 50) {
        if (!this.bearerToken) {
            console.log('⚠️ No Twitter Bearer Token found. Skipping fetch...');
            return [];
        }

        // Rate limiting: wait if we've made recent requests
        if (this.requestsMade > 0) {
            console.log(`⏳ Rate limiting: waiting ${this.rateLimitDelay / 1000} seconds...`);
            await this.delay(this.rateLimitDelay);
        }

        try {
            const response = await axios.get(
                `https://api.twitter.com/2/tweets/search/recent`,
                {
                    params: {
                        query: `#${hashtag} -is:retweet lang:en`,
                        'tweet.fields': 'created_at,public_metrics,author_id',
                        'user.fields': 'username,name',
                        max_results: 50,
                        expansions: 'author_id'
                    },
                    headers: {
                        'Authorization': `Bearer ${this.bearerToken}`
                    },
                    timeout: 10000
                }
            );

            this.requestsMade++;
            console.log(`✅ Successfully fetched ${response.data.data?.length || 0} tweets for #${hashtag}`);
            return this.processTwitterResponse(response.data);

        } catch (error) {
            if (error.response?.status === 429) {
                console.log(`❌ Rate limit exceeded for #${hashtag}. Returning no data...`);
                return [];
            } else if (error.response?.status === 401) {
                console.log('❌ Invalid Twitter Bearer Token. Returning no data...');
                return [];
            } else {
                console.log(`⚠️ Twitter API error for #${hashtag}: ${error.message}. Returning no data...`);
                return [];
            }
        }
    }

    // Fallback data generation removed

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    processTwitterResponse(data) {
        const posts = [];
        const users = data.includes?.users || [];

        data.data?.forEach(tweet => {
            const user = users.find(u => u.id === tweet.author_id);

            // Extract hashtags from tweet text
            const hashtags = tweet.text.match(/#\w+/g)?.map(tag => tag.slice(1)) || [];

            const post = {
                post_id: tweet.id,
                user_id: tweet.author_id,
                user_name: user?.username || 'unknown',
                content: tweet.text,
                hashtags: hashtags,
                engagement: {
                    likes: tweet.public_metrics?.like_count || 0,
                    retweets: tweet.public_metrics?.retweet_count || 0,
                    comments: tweet.public_metrics?.reply_count || 0,
                    shares: 0
                },
                timestamp: new Date(tweet.created_at),
                language: 'en',
                platform: 'twitter',
                sentiment_score: 0
            };

            posts.push(post);
        });

        return posts;
    }

    async savePostsToDB(posts) {
        try {
            const result = await Post.insertMany(posts, { ordered: false });
            console.log(`💾 Saved ${result.length} posts to database`);
            return result.length;
        } catch (error) {
            if (error.code === 11000) {
                console.log('📝 Some posts already exist, skipping duplicates');
                return error.result?.nInserted || 0;
            }
            throw error;
        }
    }

    async collectDataFromHashtags(hashtags = ['AI'], postsPerHashtag = 50) {
        await this.connectDB();

        let totalSaved = 0;

        // Normalize to a single hashtag
        const targetHashtag = Array.isArray(hashtags) ? (hashtags[0] || 'AI') : hashtags;

        console.log('🚀 Starting data collection...');
        console.log(`📊 Configuration: single hashtag, 50 posts`);

        console.log(`\n🔍 Collecting data for #${targetHashtag}...`);
        const posts = await this.searchTweetsByHashtag(targetHashtag, 50);

        if (posts.length > 0) {
            const savedCount = await this.savePostsToDB(posts);
            totalSaved += savedCount;
            console.log(`✅ Saved ${savedCount} posts for #${targetHashtag}`);
        } else {
            console.log(`❌ No posts found for #${targetHashtag}`);
        }

        console.log(`\n🎉 TOTAL POSTS SAVED: ${totalSaved}`);

        // Show final statistics
        await this.showDatabaseStats();

        return totalSaved;
    }

    async showDatabaseStats() {
        try {
            const totalPosts = await Post.countDocuments();
            const totalUsers = await Post.distinct('user_id').length;
            const totalHashtags = await Post.distinct('hashtags').length;

            console.log('\n📊 FINAL DATABASE STATISTICS:');
            console.log(`   Total Posts: ${totalPosts}`);
            console.log(`   Total Users: ${totalUsers}`);
            console.log(`   Total Hashtags: ${totalHashtags}`);

            // Show top 5 hashtags
            const topHashtags = await Post.aggregate([
                { $unwind: '$hashtags' },
                { $group: { _id: '$hashtags', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 5 }
            ]);

            console.log('\n🏆 TOP 5 HASHTAGS:');
            topHashtags.forEach((tag, index) => {
                console.log(`   ${index + 1}. #${tag._id}: ${tag.count} posts`);
            });

        } catch (error) {
            console.log('Could not fetch database statistics:', error.message);
        }
    }
}

// Run if called directly
if (require.main === module) {
    const collector = new TwitterDataCollector();

    // Use only the first hashtag argument if provided; always fetch 50
    const hashtagArg = process.argv[2] ? process.argv[2].split(',')[0] : 'MachineLearning';
    const count = 50;

    console.log(`🎯 Target: #${hashtagArg} with ${count} posts`);

    collector.collectDataFromHashtags([hashtagArg], count)
        .then(() => process.exit(0))
        .catch(error => {
            console.error('❌ Error in data collection:', error);
            process.exit(1);
        });
}

module.exports = TwitterDataCollector;
