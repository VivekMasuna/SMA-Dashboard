library(mongolite)
library(jsonlite)
library(cluster)
library(dplyr)
library(ggplot2)

# User Clustering based on Engagement Patterns
perform_user_clustering <- function() {
  # Connect to MongoDB
  conn <- mongo(collection = "posts", db = "bda_mini", url = "mongodb://localhost:27017")
  
  # Get user engagement data
  user_data <- conn$aggregate('[
    {
      "$group": {
        "_id": "$user_id",
        "username": { "$first": "$user_name" },
        "post_count": { "$sum": 1 },
        "total_likes": { "$sum": "$engagement.likes" },
        "total_retweets": { "$sum": "$engagement.retweets" },
        "total_comments": { "$sum": "$engagement.comments" },
        "avg_likes": { "$avg": "$engagement.likes" },
        "avg_retweets": { "$avg": "$engagement.retweets" },
        "avg_comments": { "$avg": "$engagement.comments" },
        "engagement_rate": {
          "$avg": {
            "$divide": [
              { "$add": ["$engagement.likes", "$engagement.retweets", "$engagement.comments"] },
              { "$add": [1, "$engagement.likes", "$engagement.retweets", "$engagement.comments"] }
            ]
          }
        }
      }
    }
  ]')
  
  if (nrow(user_data) >= 5) {
    # Prepare features for clustering
    features <- user_data %>%
      select(post_count, avg_likes, avg_retweets, avg_comments, engagement_rate) %>%
      scale()
    
    # Remove NA values
    features_clean <- na.omit(features)
    user_data_clean <- user_data[attr(features_clean, "na.action") == NULL, ]
    
    # Determine optimal number of clusters using silhouette method
    max_clusters <- min(10, nrow(features_clean) - 1)
    silhouette_scores <- sapply(2:max_clusters, function(k) {
      set.seed(123)
      model <- kmeans(features_clean, centers = k, nstart = 25)
      sil <- silhouette(model$cluster, dist(features_clean))
      mean(sil[, 3])
    })
    
    optimal_k <- which.max(silhouette_scores) + 1
    
    # Perform clustering with optimal k
    set.seed(123)
    kmeans_result <- kmeans(features_clean, centers = optimal_k, nstart = 25)
    
    # Add cluster assignments to user data
    user_data_clean$cluster <- kmeans_result$cluster
    
    # Calculate cluster profiles
    cluster_profiles <- user_data_clean %>%
      group_by(cluster) %>%
      summarise(
        user_count = n(),
        avg_post_count = mean(post_count),
        avg_likes = mean(avg_likes),
        avg_retweets = mean(avg_retweets),
        avg_comments = mean(avg_comments),
        avg_engagement_rate = mean(engagement_rate),
        total_engagement = sum(total_likes + total_retweets + total_comments)
      ) %>%
      mutate(
        cluster_label = case_when(
          avg_engagement_rate > quantile(avg_engagement_rate, 0.8) ~ "High Engagers",
          avg_engagement_rate > quantile(avg_engagement_rate, 0.5) ~ "Medium Engagers",
          TRUE ~ "Low Engagers"
        )
      )
    
    # Prepare results
    results <- list(
      clustering_results = list(
        optimal_clusters = optimal_k,
        silhouette_scores = setNames(as.list(silhouette_scores), as.character(2:max_clusters)),
        cluster_profiles = cluster_profiles,
        user_assignments = user_data_clean %>% select(_id, username, cluster, post_count, engagement_rate)
      ),
      summary = list(
        total_users = nrow(user_data_clean),
        users_clustered = nrow(user_data_clean),
        clustering_quality = max(silhouette_scores)
      )
    )
    
  } else {
    results <- list(error = "Insufficient users for clustering. Need at least 5 users.")
  }
  
  return(results)
}

# Execute clustering
results <- perform_user_clustering()
print(toJSON(results, auto_unbox = TRUE))