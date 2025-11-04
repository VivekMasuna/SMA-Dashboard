import React, { useState, useEffect } from 'react';
import { Card, Statistic, Row, Col, List, Tag } from 'antd';
import {
    RiseOutlined,
    FallOutlined,
    EyeOutlined,
    LikeOutlined,
    MessageOutlined,
    UserOutlined
} from '@ant-design/icons';
import io from 'socket.io-client';

const RealTimeMetrics = () => {
    const [metrics, setMetrics] = useState({
        totalPosts: 0,
        totalUsers: 0,
        totalEngagement: 0,
        trendingHashtags: [],
        recentActivity: []
    });

    useEffect(() => {
        // Connect to Socket.io
        const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000');

        socket.on('newPost', (data) => {
            setMetrics(prev => ({
                ...prev,
                totalPosts: prev.totalPosts + 1,
                recentActivity: [
                    {
                        id: Date.now(),
                        user: data.user_name,
                        action: 'posted',
                        content: data.content.substring(0, 50) + '...',
                        time: 'Just now'
                    },
                    ...prev.recentActivity.slice(0, 4)
                ]
            }));
        });

        socket.on('metricsUpdate', (newMetrics) => {
            setMetrics(newMetrics);
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    return (
        <div>
            <Row gutter={16}>
                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Total Posts"
                            value={metrics.totalPosts}
                            prefix={<MessageOutlined />}
                            valueStyle={{ color: '#3f8600' }}
                            suffix={<RiseOutlined />}
                        />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Active Users"
                            value={metrics.totalUsers}
                            prefix={<UserOutlined />}
                            valueStyle={{ color: '#3f8600' }}
                        />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Total Engagement"
                            value={metrics.totalEngagement}
                            prefix={<LikeOutlined />}
                            valueStyle={{ color: '#3f8600' }}
                        />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Trending Hashtags"
                            value={metrics.trendingHashtags.length}
                            prefix={<EyeOutlined />}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={16} style={{ marginTop: 16 }}>
                <Col span={12}>
                    <Card title="Trending Now" size="small">
                        <List
                            size="small"
                            dataSource={metrics.trendingHashtags.slice(0, 8)}
                            renderItem={(item, index) => (
                                <List.Item>
                                    <Tag color="blue">#{index + 1}</Tag>
                                    #{item._id}
                                    <Tag color="green" style={{ marginLeft: 'auto' }}>
                                        {item.count} posts
                                    </Tag>
                                </List.Item>
                            )}
                        />
                    </Card>
                </Col>
                <Col span={12}>
                    <Card title="Recent Activity" size="small">
                        <List
                            size="small"
                            dataSource={metrics.recentActivity}
                            renderItem={(item) => (
                                <List.Item>
                                    <List.Item.Meta
                                        avatar={<UserOutlined />}
                                        title={item.user}
                                        description={
                                            <div>
                                                <div>{item.action}</div>
                                                <div style={{ fontSize: '12px', color: '#999' }}>
                                                    {item.content}
                                                </div>
                                                <div style={{ fontSize: '10px', color: '#ccc' }}>
                                                    {item.time}
                                                </div>
                                            </div>
                                        }
                                    />
                                </List.Item>
                            )}
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default RealTimeMetrics;