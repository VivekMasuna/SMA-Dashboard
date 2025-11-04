import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, Tag, Select, Spin } from 'antd';
import { Bar } from 'react-chartjs-2';
import { analyticsAPI } from '../services/api';

const { Option } = Select;

const PlatformAnalytics = () => {
    const [platformData, setPlatformData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [days, setDays] = useState(30);

    useEffect(() => {
        fetchPlatformAnalytics();
    }, [days]);

    const fetchPlatformAnalytics = async () => {
        try {
            setLoading(true);
            const response = await analyticsAPI.getPlatformAnalytics(days);
            setPlatformData(response.data || []);
        } catch (err) {
            console.error('Error fetching platform analytics:', err);
        } finally {
            setLoading(false);
        }
    };

    const chartData = {
        labels: platformData.map(p => p.platform || 'Unknown'),
        datasets: [
            {
                label: 'Total Posts',
                data: platformData.map(p => p.totalPosts || 0),
                backgroundColor: 'rgba(102, 126, 234, 0.8)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 1
            },
            {
                label: 'Unique Users',
                data: platformData.map(p => p.uniqueUsers || 0),
                backgroundColor: 'rgba(118, 75, 162, 0.8)',
                borderColor: 'rgba(118, 75, 162, 1)',
                borderWidth: 1
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Platform Performance Comparison'
            }
        },
        scales: {
            y: {
                beginAtZero: true
            }
        }
    };

    const columns = [
        {
            title: 'Platform',
            dataIndex: 'platform',
            key: 'platform',
            render: (platform) => {
                const colors = {
                    twitter: 'blue',
                    facebook: 'cyan',
                    instagram: 'purple',
                    linkedin: 'geekblue'
                };
                return (
                    <Tag color={colors[platform] || 'default'}>
                        {platform || 'Unknown'}
                    </Tag>
                );
            }
        },
        {
            title: 'Posts',
            dataIndex: 'totalPosts',
            key: 'totalPosts',
            sorter: (a, b) => a.totalPosts - b.totalPosts
        },
        {
            title: 'Users',
            dataIndex: 'uniqueUsers',
            key: 'uniqueUsers',
            sorter: (a, b) => a.uniqueUsers - b.uniqueUsers
        },
        {
            title: 'Likes',
            dataIndex: 'totalLikes',
            key: 'totalLikes',
            sorter: (a, b) => a.totalLikes - b.totalLikes
        },
        {
            title: 'Retweets',
            dataIndex: 'totalRetweets',
            key: 'totalRetweets',
            sorter: (a, b) => a.totalRetweets - b.totalRetweets
        },
        {
            title: 'Avg Engagement',
            dataIndex: 'avgEngagement',
            key: 'avgEngagement',
            render: (value) => value ? value.toFixed(2) : 0,
            sorter: (a, b) => a.avgEngagement - b.avgEngagement
        }
    ];

    return (
        <Card
            className="chart-card"
            title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="gradient-text">Platform Analytics</span>
                    <Select
                        value={days}
                        onChange={setDays}
                        style={{ width: 150 }}
                        size="small"
                    >
                        <Option value={7}>Last 7 Days</Option>
                        <Option value={30}>Last 30 Days</Option>
                        <Option value={90}>Last 90 Days</Option>
                    </Select>
                </div>
            }
            loading={loading}
        >
            {platformData.length > 0 ? (
                <>
                    <div style={{ marginBottom: '24px', height: '300px' }}>
                        <Bar data={chartData} options={chartOptions} />
                    </div>
                    <Table
                        columns={columns}
                        dataSource={platformData}
                        rowKey="platform"
                        pagination={false}
                        size="small"
                    />
                </>
            ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                    No platform data available
                </div>
            )}
        </Card>
    );
};

export default PlatformAnalytics;

