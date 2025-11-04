const mongoose = require('mongoose');
require('dotenv').config();

class DataEnhancer {
    constructor() {
        this.postsCollection = null;
    }

    // ✅ Connect to MongoDB
    async connectDB() {
        try {
            await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bda_mini');
            this.postsCollection = mongoose.connection.db.collection('posts');
            console.log('✅ Connected to MongoDB');
        } catch (error) {
            console.error('❌ Database connection failed:', error);
            process.exit(1);
        }
    }

    // 🎯 Generate realistic engagement metrics
    generateEngagementMetrics(content, hashtags) {
        const base = {
            likes: Math.floor(Math.random() * 40),
            retweets: Math.floor(Math.random() * 20),
            comments: Math.floor(Math.random() * 15),
        };

        const popularTags = ['AI', 'MachineLearning', 'DataScience', 'BigData', 'Python', 'JavaScript', 'CloudComputing', 'Programming'];
        const tagBoost = hashtags?.filter(tag => popularTags.includes(tag)).length * 10;
        const contentBoost = content?.length > 100 ? 15 : 0;
        const viralFactor = Math.random() < 0.01 ? 10 : 1;

        return {
            likes: Math.floor((base.likes + tagBoost + contentBoost) * viralFactor),
            retweets: Math.floor((base.retweets + tagBoost * 0.5) * viralFactor),
            comments: Math.floor((base.comments + tagBoost * 0.3) * viralFactor),
            shares: Math.floor(Math.random() * 10 * viralFactor),
        };
    }

    // 🕒 Generate random realistic timestamps (last 30 days)
    generateRealisticTimestamp() {
        const now = new Date();
        const randomDays = Math.floor(Math.random() * 30);
        const randomHours = Math.floor(Math.random() * 24);
        const randomMinutes = Math.floor(Math.random() * 60);
        return new Date(now - ((randomDays * 24 + randomHours) * 60 + randomMinutes) * 60 * 1000);
    }

    // 💬 Sentiment analysis (basic lexical)
    calculateSentiment(content) {
        const pos = ['good', 'great', 'amazing', 'excellent', 'love', 'happy', 'progress', 'success', 'awesome'];
        const neg = ['bad', 'terrible', 'hate', 'sad', 'angry', 'problem', 'issue', 'error', 'failure'];

        let score = 0;
        const words = content?.toLowerCase().split(/\s+/) || [];

        for (const w of words) {
            const word = w.replace(/[^\w]/g, '');
            if (pos.includes(word)) score++;
            if (neg.includes(word)) score--;
        }

        return words.length ? Math.max(-1, Math.min(1, score / words.length)) : 0;
    }

    // 🔁 Enhance all posts (no limit)
    async enhanceAllPosts() {
        try {
            console.log('🔄 Enhancing all posts...');
            const posts = await this.postsCollection.find({}).toArray(); // ✅ Fetch all posts
            let updated = 0;

            for (const post of posts) {
                const updates = {
                    engagement: this.generateEngagementMetrics(post.content, post.hashtags),
                    timestamp: this.generateRealisticTimestamp(),
                    sentiment_score: this.calculateSentiment(post.content),
                    language: 'en',
                    platform: 'twitter',
                };

                await this.postsCollection.updateOne({ _id: post._id }, { $set: updates });
                updated++;

                if (updated % 100 === 0) console.log(`📊 Updated ${updated} posts...`);
            }

            console.log(`🎉 Enhancement complete. Total updated: ${updated}`);
            return updated;
        } catch (err) {
            console.error('❌ Error enhancing posts:', err);
        }
    }

    // 👤 Add user profile data (location + consistent usernames)
    async enhanceUserProfiles() {
        console.log('\n👤 Enhancing user profiles...');
        const locations = [
            'New York, USA', 'London, UK', 'Berlin, Germany', 'Bangalore, India',
            'Toronto, Canada', 'Sydney, Australia', 'Tokyo, Japan', 'Singapore',
            'Paris, France', 'San Francisco, USA'
        ];

        const users = await this.postsCollection.aggregate([
            { $group: { _id: "$user_id", username: { $first: "$user_name" } } }
        ]).toArray();

        let updated = 0;
        for (const user of users) {
            const randomLoc = locations[Math.floor(Math.random() * locations.length)];
            await this.postsCollection.updateMany(
                { user_id: user._id },
                { $set: { location: randomLoc, user_name: user.username || `user_${Math.floor(Math.random() * 10000)}` } }
            );
            updated++;
        }

        console.log(`✅ Enhanced ${updated} user profiles.`);
        return updated;
    }

    // 📈 Generate summary statistics
    async generateStatistics() {
        console.log('\n📊 Generating summary statistics...');
        const stats = await this.postsCollection.aggregate([
            {
                $group: {
                    _id: null,
                    totalPosts: { $sum: 1 },
                    avgLikes: { $avg: "$engagement.likes" },
                    avgRetweets: { $avg: "$engagement.retweets" },
                    avgComments: { $avg: "$engagement.comments" },
                    avgSentiment: { $avg: "$sentiment_score" },
                },
            },
        ]).toArray();

        const result = stats[0];
        console.log(`
📈 Enhanced Data Summary:
==========================
Total Posts: ${result?.totalPosts || 0}
Avg Likes: ${result?.avgLikes?.toFixed(2) || 0}
Avg Retweets: ${result?.avgRetweets?.toFixed(2) || 0}
Avg Comments: ${result?.avgComments?.toFixed(2) || 0}
Avg Sentiment: ${result?.avgSentiment?.toFixed(3) || 0}
        `);
    }

    // 🚀 Full run
    async runEnhancement() {
        try {
            await this.connectDB();
            console.log('🚀 Starting Full Enhancement Process...\n');

            await this.enhanceAllPosts();
            await this.enhanceUserProfiles();
            await this.generateStatistics();

            console.log('\n✅ Enhancement process completed successfully!');
        } catch (error) {
            console.error('💥 Enhancement process failed:', error);
        } finally {
            await mongoose.connection.close();
            console.log('\n🔌 Database connection closed.');
        }
    }
}

// Run directly
if (require.main === module) {
    const enhancer = new DataEnhancer();
    enhancer.runEnhancement();
}

module.exports = DataEnhancer;
