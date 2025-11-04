library(mongolite)
library(jsonlite)
library(forecast)
library(ggplot2)
library(cluster)
library(dplyr)

# Advanced Analytics R Script
perform_advanced_analytics <- function() {
  # Connect to MongoDB
  conn <- mongo(collection = "posts", db = "bda_mini", url = "mongodb://localhost:27017")
  
  # Fetch data for time series analysis
  posts_data <- conn$find(
    fields = '{"timestamp": 1, "engagement.likes": 1, "engagement.retweets": 1, "engagement.comments": 1}'
  )
  
  if (nrow(posts_data) > 0) {
    # Convert timestamp and create time series
    posts_data$date <- as.Date(posts_data$timestamp)
    daily_engagement <- posts_data %>%
      group_by(date) %>%
      summarise(
        posts = n(),
        total_engagement = sum(engagement.likes + engagement.retweets + engagement.comments),
        avg_engagement = mean(engagement.likes + engagement.retweets + engagement.comments)
      ) %>%
      arrange(date)
    
    # Time series forecasting
    ts_data <- ts(daily_engagement$total_engagement, frequency = 7)
    
    if (length(ts_data) > 13) {
      # Fit ARIMA model
      fit <- auto.arima(ts_data)
      forecast_result <- forecast(fit, h = 7)
      
      # Prepare forecasting results
      forecast_data <- list(
        historical = as.numeric(ts_data),
        forecast_mean = as.numeric(forecast_result$mean),
        forecast_lower = as.numeric(forecast_result$lower[, 2]),
        forecast_upper = as.numeric(forecast_result$upper[, 2])
      )
    } else {
      forecast_data <- NULL
    }
    
    # User clustering based on engagement patterns
    user_engagement <- posts_data %>%
      group_by(user_id = posts_data$`_id`) %>%
      summarise(
        post_count = n(),
        avg_likes = mean(engagement.likes),
        avg_retweets = mean(engagement.retweets),
        avg_comments = mean(engagement.comments)
      )
    
    if (nrow(user_engagement) > 2) {
      # Perform k-means clustering
      engagement_matrix <- scale(user_engagement[, c("avg_likes", "avg_retweets", "avg_comments")])
      kmeans_result <- kmeans(engagement_matrix, centers = min(3, nrow(user_engagement) - 1))
      
      user_engagement$cluster <- kmeans_result$cluster
      
      cluster_profiles <- user_engagement %>%
        group_by(cluster) %>%
        summarise(
          users = n(),
          avg_post_count = mean(post_count),
          avg_engagement_score = mean(avg_likes + avg_retweets + avg_comments)
        )
    } else {
      cluster_profiles <- NULL
    }
    
    # Engagement correlation analysis
    correlation_matrix <- cor(posts_data[, c("engagement.likes", "engagement.retweets", "engagement.comments")])
    
    # Prepare final results
    results <- list(
      time_series_analysis = list(
        forecast = forecast_data,
        daily_engagement = daily_engagement
      ),
      user_clustering = list(
        clusters = cluster_profiles,
        total_users = nrow(user_engagement)
      ),
      correlation_analysis = as.list(correlation_matrix)
    )
    
    return(results)
  } else {
    return(list(error = "Insufficient data for analysis"))
  }
}

# Execute analysis and output JSON
results <- perform_advanced_analytics()
print(toJSON(results, auto_unbox = TRUE))