import React, { useState, useEffect } from 'react';
import { Card, Spin, Alert, Progress, List } from 'antd';
import { Pie } from 'react-chartjs-2';
import api from '../services/api';

const SentimentAnalysis = () => {
    const [sentimentData, setSentimentData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchSentimentAnalysis();
    }, []);

    const fetchSentimentAnalysis = async () => {
        try {
            setLoading(true);
            const response = await api.get('/r-analytics/sentiment');
            setSentimentData(response.data);
            // Clear error if we got data (even if it's mock data)
            setError(null);
        } catch (err) {
            setError('Failed to fetch sentiment analysis');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <Spin />;
    }

    if (error) {
        return <Alert message={error} type="error" />;
    }

    if (!sentimentData) {
        return <Alert message="No sentiment data available" type="info" />;
    }

    const pieData = {
        labels: ['Positive', 'Negative', 'Neutral'],
        datasets: [
            {
                data: [
                    sentimentData.overall_sentiment.positive || 0,
                    sentimentData.overall_sentiment.negative || 0,
                    sentimentData.overall_sentiment.neutral || 0,
                ],
                backgroundColor: [
                    'rgba(75, 192, 192, 0.8)',
                    'rgba(255, 99, 132, 0.8)',
                    'rgba(255, 206, 86, 0.8)',
                ],
                borderColor: [
                    'rgba(75, 192, 192, 1)',
                    'rgba(255, 99, 132, 1)',
                    'rgba(255, 206, 86, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    const sentimentPercent = Math.round((sentimentData.average_sentiment_score + 1) * 50);
    const isMockData = sentimentData._mock || false;

    return (
        <div className="sentiment-card">
            {isMockData && (
                <Alert
                    message="Mock Data"
                    description={sentimentData._warning || "R is not available. Displaying sample data."}
                    type="warning"
                    showIcon
                    style={{ marginBottom: '16px' }}
                    closable
                />
            )}
            <div className="sentiment-score">
                <Progress
                    type="circle"
                    percent={sentimentPercent}
                    format={percent => `${percent}%`}
                    width={120}
                    strokeColor={{
                        '0%': '#ff4d4f',
                        '50%': '#faad14',
                        '100%': '#52c41a',
                    }}
                    trailColor="#f0f0f0"
                />
                <div className="sentiment-label">
                    Average Sentiment: {sentimentData.average_sentiment_score?.toFixed(3)}
                </div>
            </div>

            <div style={{ marginTop: '24px' }}>
                <Pie 
                    data={pieData} 
                    options={{ 
                        responsive: true, 
                        maintainAspectRatio: true,
                        plugins: {
                            legend: {
                                position: 'bottom',
                                labels: {
                                    padding: 10,
                                    font: {
                                        size: 11,
                                        weight: 500
                                    }
                                }
                            }
                        }
                    }} 
                    height={180}
                />
            </div>

            {sentimentData.most_positive_post && sentimentData.most_negative_post && (
                <List
                    size="small"
                    style={{ marginTop: '24px' }}
                    dataSource={[
                        {
                            type: 'positive',
                            content: sentimentData.most_positive_post.content,
                            score: sentimentData.most_positive_post.score
                        },
                        {
                            type: 'negative',
                            content: sentimentData.most_negative_post.content,
                            score: sentimentData.most_negative_post.score
                        }
                    ]}
                    renderItem={item => (
                        <List.Item
                            style={{
                                padding: '12px',
                                margin: '8px 0',
                                borderRadius: '8px',
                                background: item.type === 'positive' 
                                    ? 'linear-gradient(90deg, rgba(82, 196, 26, 0.1) 0%, rgba(82, 196, 26, 0.05) 100%)' 
                                    : 'linear-gradient(90deg, rgba(255, 77, 79, 0.1) 0%, rgba(255, 77, 79, 0.05) 100%)',
                                border: `1px solid ${item.type === 'positive' ? 'rgba(82, 196, 26, 0.3)' : 'rgba(255, 77, 79, 0.3)'}`
                            }}
                        >
                            <List.Item.Meta
                                title={
                                    <span style={{
                                        fontWeight: 600,
                                        color: item.type === 'positive' ? '#52c41a' : '#ff4d4f',
                                        fontSize: '13px'
                                    }}>
                                        {item.type === 'positive' ? '✨ Most Positive Post' : '⚠️ Most Negative Post'}
                                    </span>
                                }
                                description={
                                    <div>
                                        <div style={{
                                            fontSize: '11px',
                                            color: item.type === 'positive' ? '#52c41a' : '#ff4d4f',
                                            marginBottom: '6px',
                                            fontWeight: 500
                                        }}>
                                            Score: {item.score?.toFixed(3)}
                                        </div>
                                        <div style={{ 
                                            fontSize: '12px',
                                            color: '#666',
                                            lineHeight: '1.5'
                                        }}>
                                            {item.content.length > 120 ? item.content.substring(0, 120) + '...' : item.content}
                                        </div>
                                    </div>
                                }
                            />
                        </List.Item>
                    )}
                />
            )}
        </div>
    );
};

export default SentimentAnalysis;