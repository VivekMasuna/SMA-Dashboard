import React from 'react';
import { Layout, ConfigProvider } from 'antd';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import PostsPage from './components/PostsPage';
import AdvancedAnalytics from './components/AdvancedAnalytics';
import './App.css';

const { Content } = Layout;

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#667eea',
          borderRadius: 8,
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        },
      }}
    >
      <Router>
        <Layout style={{ minHeight: '100vh', background: '#f5f7fa' }}>
          <Header />
          <Content style={{ padding: '24px', background: '#f5f7fa' }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/posts" element={<PostsPage />} />
              <Route path="/analytics" element={<AdvancedAnalytics />} />
            </Routes>
          </Content>
        </Layout>
      </Router>
    </ConfigProvider>
  );
}

export default App;
