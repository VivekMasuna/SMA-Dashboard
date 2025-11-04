const mongoose = require('mongoose');
const Post = require('../models/Post');
require('dotenv').config();

// Sample data arrays
const sampleUsers = [
    'tech_enthusiast', 'data_scientist', 'ai_researcher', 'web_developer',
    'cloud_architect', 'python_lover', 'javascript_dev', 'data_analyst',
    'machine_learning', 'big_data_expert', 'software_engineer', 'devops_guru',
    'cybersecurity_expert', 'iot_developer', 'blockchain_builder'
];

const sampleHashtags = [
    'BigData', 'DataScience', 'AI', 'MachineLearning', 'Python', 'JavaScript',
    'Analytics', 'Hadoop', 'MongoDB', 'NoSQL', 'Tech', 'Programming',
    'DeepLearning', 'IoT', 'Cloud', 'Business', 'Startup', 'Innovation',
    'Technology', 'DataAnalysis', 'DataVisualization', 'Statistics',
    'ArtificialIntelligence', 'NeuralNetworks', 'CloudComputing'
];

const sampleLocations = [
    'San Francisco, CA', 'New York, NY', 'London, UK', 'Bangalore, India',
    'Berlin, Germany', 'Toronto, Canada', 'Sydney, Australia', 'Singapore',
    'Tokyo, Japan', 'Remote', 'Austin, TX', 'Boston, MA', 'Seattle, WA'
];

const sampleContent = [
    "Just implemented a new machine learning model for customer segmentation! #AI #MachineLearning #DataScience",
    "Working on a big data pipeline using Hadoop and Spark. The scale is incredible! #BigData #Hadoop #DataEngineering",
    "Exploring the latest features in MongoDB 6.0. The aggregation framework keeps getting better! #MongoDB #NoSQL #Database",
    "Just published a research paper on neural network optimization techniques. #DeepLearning #AI #Research",
    "Building real-time analytics dashboard with React and Node.js. The MERN stack is powerful! #JavaScript #React #NodeJS",
    "Data visualization is key to understanding complex datasets. Check out these insights! #DataViz #Analytics #BusinessIntelligence",
    "The future of AI is looking brighter every day. Exciting times ahead! #ArtificialIntelligence #Innovation #Tech",
    "Just completed a massive data migration project. Lessons learned: plan, test, and monitor! #DataMigration #Cloud #DevOps",
    "Python continues to dominate the data science landscape. Pandas and NumPy are lifesavers! #Python #DataScience #Programming",
    "Real-time stream processing with Kafka and Flink. The possibilities are endless! #StreamProcessing #BigData #RealTime",
    "Containerizing our analytics applications with Docker and Kubernetes. #DevOps #CloudNative #Containers",
    "The importance of data governance in modern enterprises cannot be overstated. #DataGovernance #Business #Compliance",
    "Just optimized our database queries and reduced response time by 80%! #Performance #Optimization #Database",
    "Exploring the intersection of IoT and big data. The amount of data generated is staggering! #IoT #BigData #Technology",
    "Natural Language Processing is revolutionizing how we interact with technology. #NLP #AI #MachineLearning"
];

// Generate random date within last 30 days
function getRandomDate() {
    const now = new Date();
    const pastDate = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
    return new Date(pastDate.getTime() + Math.random() * (now.getTime() - pastDate.getTime()));
}

// Generate random engagement metrics
function generateEngagement() {
    return {
        likes: Math.floor(Math.random() * 500),
        retweets: Math.floor(Math.random() * 200),
        comments: Math.floor(Math.random() * 100),
        shares: Math.floor(Math.random() * 50)
    };
}

// Generate random hashtags (2-4 per post)
function generateHashtags() {
    const count = Math.floor(Math.random() * 3) + 2;
    const shuffled = [...sampleHashtags].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

// Generate sample posts
async function generateSampleData(count = 1000) {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        await Post.deleteMany({});
        console.log('Cleared existing posts');

        const posts = [];

        for (let i = 0; i < count; i++) {
            const userIndex = Math.floor(Math.random() * sampleUsers.length);
            const contentIndex = Math.floor(Math.random() * sampleContent.length);
            const locationIndex = Math.floor(Math.random() * sampleLocations.length);

            const post = {
                post_id: `post_${Date.now()}_${i}`,
                user_id: `user_${userIndex}`,
                user_name: sampleUsers[userIndex],
                content: sampleContent[contentIndex],
                hashtags: generateHashtags(),
                engagement: generateEngagement(),
                timestamp: getRandomDate(),
                language: 'en',
                location: sampleLocations[locationIndex],
                platform: 'twitter',
                sentiment_score: (Math.random() * 2) - 1, // -1 to 1
                category: ['tech', 'data_science', 'programming', 'business'][Math.floor(Math.random() * 4)]
            };

            posts.push(post);
        }

        // Insert in batches to avoid memory issues
        const batchSize = 100;
        for (let i = 0; i < posts.length; i += batchSize) {
            const batch = posts.slice(i, i + batchSize);
            await Post.insertMany(batch);
            console.log(`Inserted batch ${i / batchSize + 1}`);
        }

        console.log(`Successfully generated ${count} sample posts`);

        // Print some statistics
        const totalPosts = await Post.countDocuments();
        const totalUsers = await Post.distinct('user_id').length;
        const totalHashtags = await Post.distinct('hashtags').length;

        console.log('\n📊 Database Statistics:');
        console.log(`Total Posts: ${totalPosts}`);
        console.log(`Total Users: ${totalUsers}`);
        console.log(`Total Hashtags: ${totalHashtags}`);

    } catch (error) {
        console.error('Error generating sample data:', error);
    } finally {
        await mongoose.connection.close();
        console.log('Database connection closed');
    }
}

// Run if called directly
if (require.main === module) {
    const count = process.argv[2] || 1000;
    generateSampleData(parseInt(count));
}

module.exports = generateSampleData;
