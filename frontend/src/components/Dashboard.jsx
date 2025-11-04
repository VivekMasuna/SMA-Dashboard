import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, DatePicker, Select, Spin, Alert, Button, Space } from 'antd';
import {
    MessageOutlined,
    UserOutlined,
    LikeOutlined,
    ShareAltOutlined,
    RiseOutlined,
    ReloadOutlined
} from '@ant-design/icons';
import { Line, Bar, Pie, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import api from '../services/api';
import HashtagAnalysis from './HashtagAnalysis';
import UserAnalytics from './UserAnalytics';
import SentimentAnalysis from './SentimentAnalysis';
import ComparisonMetrics from './ComparisonMetrics';
import PlatformAnalytics from './PlatformAnalytics';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

const { RangePicker } = DatePicker;
const { Option } = Select;

const Dashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [timeSeriesData, setTimeSeriesData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [days, setDays] = useState(7);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDashboardData();
        fetchTimeSeriesData();
    }, [days]);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/analytics/dashboard?days=${days}`);
            setDashboardData(response.data);
            setError(null);
        } catch (err) {
            setError('Failed to fetch dashboard data');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchTimeSeriesData = async () => {
        try {
            const response = await api.get(`/analytics/time-series?days=${days}&groupBy=day`);
            setTimeSeriesData(response.data);
        } catch (err) {
            console.error('Failed to fetch time series data:', err);
        }
    };

    const handleDateRangeChange = (value) => {
        setDays(value);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <Spin size="large" tip="Loading dashboard data..." />
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <Alert 
                    message={error} 
                    type="error" 
                    showIcon
                    description="Please check your backend connection and try again."
                />
            </div>
        );
    }

    const timeSeriesChartData = {
        labels: timeSeriesData?.map(item => item._id) || [],
        datasets: [
            {
                label: 'Posts',
                data: timeSeriesData?.map(item => item.post_count) || [],
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                yAxisID: 'y',
            },
            {
                label: 'Engagement',
                data: timeSeriesData?.map(item => item.total_likes + item.total_retweets + item.total_comments) || [],
                borderColor: 'rgb(255, 99, 132)',
                backgroundColor: 'rgba(255, 99, 132, 0.2)',
                yAxisID: 'y1',
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        interaction: {
            mode: 'index',
            intersect: false,
        },
        scales: {
            y: {
                type: 'linear',
                display: true,
                position: 'left',
            },
            y1: {
                type: 'linear',
                display: true,
                position: 'right',
                grid: {
                    drawOnChartArea: false,
                },
            },
        },
    };

    return (
        <div className="dashboard-container slide-in-up">
            {/* Header Controls */}
            <div className="dashboard-header">
                <div>
                    <h1>Analytics Overview</h1>
                    <p style={{ margin: '8px 0 0 0', color: '#666', fontSize: '14px' }}>
                        Comprehensive insights into your social media performance
                    </p>
                </div>
                <Space>
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={() => {
                            fetchDashboardData();
                            fetchTimeSeriesData();
                        }}
                        loading={loading}
                    >
                        Refresh
                    </Button>
                    <Select
                        value={days}
                        onChange={handleDateRangeChange}
                        style={{ width: 200 }}
                        size="large"
                    >
                        <Option value={7}>Last 7 Days</Option>
                        <Option value={30}>Last 30 Days</Option>
                        <Option value={90}>Last 90 Days</Option>
                        <Option value={365}>Last Year</Option>
                    </Select>
                </Space>
            </div>

            {/* Statistics Cards */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                <Col xs={24} sm={12} lg={6}>
                    <Card className="stats-card">
                        <Statistic
                            title="Total Posts"
                            value={dashboardData?.totalPosts || 0}
                            prefix={<MessageOutlined style={{ fontSize: '24px', color: '#667eea' }} />}
                            valueStyle={{ color: '#333', fontSize: '28px', fontWeight: 700 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card className="stats-card">
                        <Statistic
                            title="Unique Users"
                            value={dashboardData?.totalUsers || 0}
                            prefix={<UserOutlined style={{ fontSize: '24px', color: '#667eea' }} />}
                            valueStyle={{ color: '#333', fontSize: '28px', fontWeight: 700 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card className="stats-card">
                        <Statistic
                            title="Total Engagement"
                            value={dashboardData?.totalEngagement || 0}
                            prefix={<LikeOutlined style={{ fontSize: '24px', color: '#667eea' }} />}
                            valueStyle={{ color: '#333', fontSize: '28px', fontWeight: 700 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card className="stats-card">
                        <Statistic
                            title="Trending Hashtags"
                            value={dashboardData?.trendingHashtags?.length || 0}
                            prefix={<RiseOutlined style={{ fontSize: '24px', color: '#667eea' }} />}
                            valueStyle={{ color: '#333', fontSize: '28px', fontWeight: 700 }}
                        />
                    </Card>
                </Col>
            </Row>

            {/* Comparison Metrics */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                <Col xs={24}>
                    <ComparisonMetrics />
                </Col>
            </Row>

            {/* Charts Row */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                <Col xs={24} lg={12}>
                    <Card className="chart-card" title={<span className="gradient-text">Posts & Engagement Over Time</span>}>
                        <div className="chart-container">
                            <Line data={timeSeriesChartData} options={chartOptions} />
                        </div>
                    </Card>
                </Col>
                <Col xs={24} lg={12}>
                    <Card className="chart-card" title={<span className="gradient-text">Top Trending Hashtags</span>}>
                        <HashtagAnalysis data={dashboardData?.trendingHashtags || []} />
                    </Card>
                </Col>
            </Row>

            {/* Platform Analytics */}
            <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                <Col xs={24}>
                    <PlatformAnalytics />
                </Col>
            </Row>

            {/* Additional Analytics */}
            <Row gutter={[16, 16]}>
                <Col xs={24} lg={8}>
                    <Card className="chart-card" title={<span className="gradient-text">User Analytics</span>}>
                        <UserAnalytics />
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card className="chart-card" title={<span className="gradient-text">Sentiment Analysis</span>}>
                        <SentimentAnalysis />
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card className="chart-card" title={<span className="gradient-text">Engagement Distribution</span>}>
                        <div className="engagement-donut">
                            <Doughnut
                                data={{
                                    labels: ['Likes', 'Retweets', 'Comments'],
                                    datasets: [
                                        {
                                            data: [
                                                dashboardData?.totalEngagement ? Math.round(dashboardData.totalEngagement * 0.6) : 0,
                                                dashboardData?.totalEngagement ? Math.round(dashboardData.totalEngagement * 0.3) : 0,
                                                dashboardData?.totalEngagement ? Math.round(dashboardData.totalEngagement * 0.1) : 0,
                                            ],
                                            backgroundColor: [
                                                'rgba(102, 126, 234, 0.8)',
                                                'rgba(118, 75, 162, 0.8)',
                                                'rgba(255, 159, 64, 0.8)',
                                            ],
                                            borderColor: [
                                                'rgba(102, 126, 234, 1)',
                                                'rgba(118, 75, 162, 1)',
                                                'rgba(255, 159, 64, 1)',
                                            ],
                                            borderWidth: 2,
                                        }
                                    ]
                                }}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: true,
                                    plugins: {
                                        legend: {
                                            position: 'bottom',
                                            labels: {
                                                padding: 15,
                                                font: {
                                                    size: 12,
                                                    weight: 500
                                                }
                                            }
                                        }
                                    }
                                }}
                            />
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default Dashboard;