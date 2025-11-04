// Format numbers with commas
export const formatNumber = (num) => {
    return new Intl.NumberFormat().format(num);
  };
  
  // Format date
  export const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };
  
  // Get color based on value
  export const getColorForValue = (value, maxValue) => {
    const percentage = (value / maxValue) * 100;
    
    if (percentage > 80) return '#ff4d4f';
    if (percentage > 60) return '#faad14';
    if (percentage > 40) return '#52c41a';
    if (percentage > 20) return '#1890ff';
    return '#d9d9d9';
  };
  
  // Debounce function
  export const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };
  
  // Generate random color
  export const generateRandomColor = () => {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  };