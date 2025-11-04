import React, { useState, useEffect } from 'react';
import { Card, Spin, Alert, List, Avatar, Statistic, Row, Col } from 'antd';
import { UserOutlined, TrophyOutlined, MessageOutlined } from '@ant-design/icons';
import { analyticsAPI } from '../services/api';

const UserAnalytics = () => {
    const [userData, setUserData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchUserAnalytics();
    }, []);

    const fetchUserAnalytics = async () => {
        try {
            setLoading(true);
            const response = await analyticsAPI.getUserAnalytics(30);
            // Backend returns array of users directly
            setUserData(response.data || []);
            setError(null);
        } catch (err) {
            setError('Failed to fetch user analytics');
            console.error('Error fetching user analytics:', err);
            // Set empty array as fallback
            setUserData([]);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <Spin />;
    }

    if (error && userData.length === 0) {
        return <Alert message={error} type="error" />;
    }

    const topUsers = Array.isArray(userData) ? userData.slice(0, 5) : [];

    return (
        <div>
            {userData.length > 0 && (
                <Row gutter={16} style={{ marginBottom: '16px' }}>
                    <Col span={24}>
                        <Statistic
                            title="Total Active Users"
                            value={userData.length}
                            prefix={<UserOutlined />}
                            valueStyle={{ fontSize: '24px' }}
                        />
                    </Col>
                </Row>
            )}
            
            {error && userData.length > 0 && (
                <Alert message={error} type="warning" showIcon style={{ marginBottom: '16px' }} />
            )}
            
            {topUsers.length === 0 && !loading && (
                <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                    No user data available
                </div>
            )}
            
            <List
                size="small"
                dataSource={topUsers}
                renderItem={(item, index) => {
                    const username = item.user_name || item._id || `User ${index + 1}`;
                    const posts = item.post_count || 0;
                    const totalEngagement = (item.total_likes || 0) + (item.total_retweets || 0) + (item.total_comments || 0);
                    
                    return (
                        <List.Item
                            style={{
                                border: 'none',
                                padding: '12px 0',
                                borderBottom: '1px solid #f0f0f0'
                            }}
                        >
                            <List.Item.Meta
                                avatar={
                                    <Avatar 
                                        icon={<UserOutlined />}
                                        style={{ 
                                            backgroundColor: index === 0 ? '#faad14' : index === 1 ? '#d9d9d9' : index === 2 ? '#ff7a45' : '#1890ff'
                                        }}
                                    />
                                }
                                title={
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {index === 0 && <TrophyOutlined style={{ color: '#faad14' }} />}
                                        <span>{username}</span>
                                    </div>
                                }
                                description={
                                    <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#666' }}>
                                        <span><MessageOutlined /> {posts} posts</span>
                                        <span>👥 {totalEngagement} engagement</span>
                                    </div>
                                }
                            />
                        </List.Item>
                    );
                }}
            />
        </div>
    );
};

export default UserAnalytics;

