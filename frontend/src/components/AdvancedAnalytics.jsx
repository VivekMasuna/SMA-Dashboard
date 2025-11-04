import React, { useState, useEffect } from 'react';
import { Card, Tabs, Spin, Alert, Button, Row, Col } from 'antd';
import { Line, Bar, Scatter } from 'react-chartjs-2';
import {
    BarChartOutlined,
    ClusterOutlined,
    LineChartOutlined,
    FileTextOutlined
} from '@ant-design/icons';
import api from '../services/api';

const { TabPane } = Tabs;

const AdvancedAnalytics = () => {
    const [forecastData, setForecastData] = useState(null);
    const [clusteringData, setClusteringData] = useState(null);
    const [textMiningData, setTextMiningData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('forecasting');

    const fetchAdvancedAnalytics = async (type) => {
        try {
            setLoading(true);
            let endpoint = '';

            switch (type) {
                case 'forecasting':
                    endpoint = '/r-analytics/forecasting';
                    break;
                case 'clustering':
                    endpoint = '/r-analytics/clustering';
                    break;
                case 'text-mining':
                    endpoint = '/r-analytics/text-mining';
                    break;
                default:
                    return;
            }

            const response = await api.get(endpoint);

            switch (type) {
                case 'forecasting':
                    setForecastData(response.data);
                    break;
                case 'clustering':
                    setClusteringData(response.data);
                    break;
                case 'text-mining':
                    setTextMiningData(response.data);
                    break;
            }
        } catch (error) {
            console.error(`Failed to fetch ${type} data:`, error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'forecasting') {
            fetchAdvancedAnalytics('forecasting');
        } else if (activeTab === 'clustering') {
            fetchAdvancedAnalytics('clustering');
        } else if (activeTab === 'text-mining') {
            fetchAdvancedAnalytics('text-mining');
        }
    }, [activeTab]);

    const renderForecastingTab = () => {
        if (!forecastData || forecastData.error) {
            return (
                <Alert
                    message={forecastData?.error || "No forecasting data available"}
                    type="info"
                />
            );
        }

        const chartData = {
            labels: [...forecastData.historical_data.dates, ...Array(7).fill('Future')],
            datasets: [
                {
                    label: 'Historical Engagement',
                    data: [...forecastData.historical_data.engagement, ...Array(7).fill(null)],
                    borderColor: 'rgb(75, 192, 192)',
                    backgroundColor: 'rgba(75, 192, 192, 0.2)',
                },
                {
                    label: 'Forecast',
                    data: [...Array(forecastData.historical_data.engagement.length).fill(null), ...forecastData.forecasts.arima.mean],
                    borderColor: 'rgb(255, 99, 132)',
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    borderDash: [5, 5],
                },
                {
                    label: 'Forecast Lower Bound',
                    data: [...Array(forecastData.historical_data.engagement.length).fill(null), ...forecastData.forecasts.arima.lower],
                    borderColor: 'rgb(255, 99, 132, 0.3)',
                    backgroundColor: 'rgba(255, 99, 132, 0.1)',
                    borderDash: [2, 2],
                    pointRadius: 0,
                },
                {
                    label: 'Forecast Upper Bound',
                    data: [...Array(forecastData.historical_data.engagement.length).fill(null), ...forecastData.forecasts.arima.upper],
                    borderColor: 'rgb(255, 99, 132, 0.3)',
                    backgroundColor: 'rgba(255, 99, 132, 0.1)',
                    borderDash: [2, 2],
                    pointRadius: 0,
                }
            ]
        };

        return (
            <div>
                <Line
                    data={chartData}
                    options={{
                        responsive: true,
                        plugins: {
                            title: {
                                display: true,
                                text: '7-Day Engagement Forecast (ARIMA Model)'
                            }
                        }
                    }}
                    height={100}
                />

                <Row gutter={16} style={{ marginTop: 20 }}>
                    <Col span={8}>
                        <Card size="small" title="Best Model">
                            {forecastData.best_model}
                        </Card>
                    </Col>
                    <Col span={8}>
                        <Card size="small" title="RMSE">
                            {forecastData.model_accuracy[forecastData.best_model]?.RMSE?.toFixed(2)}
                        </Card>
                    </Col>
                    <Col span={8}>
                        <Card size="small" title="MAPE">
                            {forecastData.model_accuracy[forecastData.best_model]?.MAPE?.toFixed(2)}%
                        </Card>
                    </Col>
                </Row>
            </div>
        );
    };

    const renderClusteringTab = () => {
        if (!clusteringData || clusteringData.error) {
            return (
                <Alert
                    message={clusteringData?.error || "No clustering data available"}
                    type="info"
                />
            );
        }

        // Safely access nested properties with fallbacks
        const clusterResults = clusteringData.clustering_results || {};
        const clusterProfiles = clusterResults.cluster_profiles || clusteringData.clusters || [];
        const summary = clusteringData.summary || {};

        if (!clusterProfiles || clusterProfiles.length === 0) {
            return (
                <Alert
                    message="No clustering data available"
                    description="Please ensure you have user data in the database."
                    type="info"
                />
            );
        }

        return (
            <div>
                {clusteringData._error && (
                    <Alert
                        message="Using Fallback Data"
                        description={clusteringData.message || "R is not available, using Node.js clustering"}
                        type="warning"
                        style={{ marginBottom: 16 }}
                    />
                )}
                <Row gutter={16}>
                    <Col span={12}>
                        <Card title="Cluster Profiles" size="small">
                            <Bar
                                data={{
                                    labels: clusterProfiles.map(c => c.cluster_label || `Cluster ${c.cluster_id || c.cluster}`),
                                    datasets: [
                                        {
                                            label: 'Average Engagement Rate',
                                            data: clusterProfiles.map(c => parseFloat(c.avg_engagement_rate || c.avg_engagement || 0)),
                                            backgroundColor: 'rgba(54, 162, 235, 0.8)',
                                        }
                                    ]
                                }}
                                options={{
                                    responsive: true,
                                    plugins: {
                                        title: {
                                            display: true,
                                            text: 'Engagement Rate by Cluster'
                                        }
                                    }
                                }}
                                height={100}
                            />
                        </Card>
                    </Col>
                    <Col span={12}>
                        <Card title="Cluster Summary" size="small">
                            <p><strong>Optimal Clusters:</strong> {clusterResults.optimal_clusters || clusterProfiles.length}</p>
                            <p><strong>Total Users:</strong> {summary.total_users || clusterProfiles.reduce((sum, c) => sum + (c.user_count || 0), 0)}</p>
                            <p><strong>Clustering Quality:</strong> {summary.clustering_quality ? summary.clustering_quality.toFixed(3) : 'N/A'}</p>
                            <p><strong>Clusters Identified:</strong> {summary.clusters_identified || clusterProfiles.filter(c => (c.user_count || 0) > 0).length}</p>
                        </Card>
                    </Col>
                </Row>
            </div>
        );
    };

    const renderTextMiningTab = () => {
        if (!textMiningData || textMiningData.error) {
            return (
                <Alert
                    message={textMiningData?.error || "No text mining data available"}
                    type="info"
                />
            );
        }

        // Safely access nested properties with fallbacks
        const termAnalysis = textMiningData.term_analysis || {};
        const topTerms = termAnalysis.top_terms || { term: [], frequency: [] };
        const hashtagAnalysis = textMiningData.hashtag_analysis || {};
        const contentAnalysis = textMiningData.content_analysis || {};

        if (!topTerms.term || topTerms.term.length === 0) {
            return (
                <Alert
                    message="No text mining data available"
                    description="Please ensure you have posts with content in the database."
                    type="info"
                />
            );
        }

        return (
            <div>
                {textMiningData._error && (
                    <Alert
                        message="Using Fallback Data"
                        description={textMiningData.message || "R is not available, using Node.js text mining"}
                        type="warning"
                        style={{ marginBottom: 16 }}
                    />
                )}
                <Row gutter={16}>
                    <Col span={12}>
                        <Card title="Top Terms" size="small">
                            <Bar
                                data={{
                                    labels: topTerms.term.slice(0, 10),
                                    datasets: [
                                        {
                                            label: 'Frequency',
                                            data: topTerms.frequency.slice(0, 10),
                                            backgroundColor: 'rgba(255, 99, 132, 0.8)',
                                        }
                                    ]
                                }}
                                options={{
                                    indexAxis: 'y',
                                    responsive: true,
                                }}
                                height={100}
                            />
                        </Card>
                    </Col>
                    <Col span={12}>
                        <Card title="Text Statistics" size="small">
                            <p><strong>Total Posts Analyzed:</strong> {contentAnalysis.total_posts_analyzed || 0}</p>
                            <p><strong>Unique Terms:</strong> {termAnalysis.total_unique_terms || 0}</p>
                            <p><strong>Unique Hashtags:</strong> {hashtagAnalysis.total_unique_hashtags || 0}</p>
                            <p><strong>Avg Content Length:</strong> {contentAnalysis.stats?.avg_length ? contentAnalysis.stats.avg_length.toFixed(0) : 'N/A'} chars</p>
                        </Card>
                    </Col>
                </Row>
            </div>
        );
    };

    return (
        <Card>
            <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                items={[
                    {
                        key: 'forecasting',
                        label: (
                            <span>
                                <LineChartOutlined />
                                Forecasting
                            </span>
                        ),
                        children: loading ? <Spin /> : renderForecastingTab()
                    },
                    {
                        key: 'clustering',
                        label: (
                            <span>
                                <ClusterOutlined />
                                User Clustering
                            </span>
                        ),
                        children: loading ? <Spin /> : renderClusteringTab()
                    },
                    {
                        key: 'text-mining',
                        label: (
                            <span>
                                <FileTextOutlined />
                                Text Mining
                            </span>
                        ),
                        children: loading ? <Spin /> : renderTextMiningTab()
                    }
                ]}
            />

            <div style={{ marginTop: 16, textAlign: 'center' }}>
                <Button
                    type="primary"
                    onClick={() => fetchAdvancedAnalytics(activeTab)}
                    loading={loading}
                >
                    Refresh Analysis
                </Button>
            </div>
        </Card>
    );
};

export default AdvancedAnalytics;