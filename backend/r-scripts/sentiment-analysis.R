library(mongolite)
library(jsonlite)
library(syuzhet)
library(tm)
library(SnowballC)

# Connect to MongoDB
connection <- mongo(
  collection = "posts",
  db = "bda_mini",
  url = "mongodb://localhost:27017"
)

# Fetch recent posts
posts <- connection$find(
  query = '{}',
  fields = '{"content": 1, "timestamp": 1, "hashtags": 1}',
  limit = 1000
)

# Perform sentiment analysis
if (nrow(posts) > 0) {
  # Clean text
  clean_text <- function(text) {
    text <- tolower(text)
    text <- removePunctuation(text)
    text <- removeNumbers(text)
    text <- removeWords(text, stopwords("english"))
    text <- stripWhitespace(text)
    return(text)
  }
  
  posts$clean_content <- sapply(posts$content, clean_text)
  
  # Calculate sentiment scores
  sentiment_scores <- get_sentiment(posts$clean_content, method = "syuzhet")
  posts$sentiment_score <- sentiment_scores
  
  # Categorize sentiment
  posts$sentiment_label <- ifelse(sentiment_scores > 0.1, "positive",
                                 ifelse(sentiment_scores < -0.1, "negative", "neutral"))
  
  # Calculate sentiment distribution
  sentiment_dist <- table(posts$sentiment_label)
  sentiment_percentage <- prop.table(sentiment_dist) * 100
  
  # Get most positive and negative posts
  most_positive <- posts[which.max(posts$sentiment_score), ]
  most_negative <- posts[which.min(posts$sentiment_score), ]
  
  # Sentiment over time (if enough data)
  if (nrow(posts) > 30) {
    posts$date <- as.Date(posts$timestamp)
    daily_sentiment <- aggregate(sentiment_score ~ date, data = posts, mean)
    sentiment_trend <- list(
      dates = as.character(daily_sentiment$date),
      scores = daily_sentiment$sentiment_score
    )
  } else {
    sentiment_trend <- NULL
  }
  
  # Prepare results
  results <- list(
    overall_sentiment = list(
      positive = as.numeric(sentiment_percentage["positive"]),
      negative = as.numeric(sentiment_percentage["negative"]),
      neutral = as.numeric(sentiment_percentage["neutral"])
    ),
    average_sentiment_score = mean(sentiment_scores),
    total_posts_analyzed = nrow(posts),
    most_positive_post = list(
      content = most_positive$content,
      score = most_positive$sentiment_score
    ),
    most_negative_post = list(
      content = most_negative$content,
      score = most_negative$sentiment_score
    ),
    sentiment_trend = sentiment_trend
  )
  
  # Output JSON for Node.js
  print(toJSON(results, auto_unbox = TRUE))
  
} else {
  # No posts found
  results <- list(
    error = "No posts found for analysis",
    overall_sentiment = list(positive = 0, negative = 0, neutral = 0),
    average_sentiment_score = 0,
    total_posts_analyzed = 0
  )
  print(toJSON(results, auto_unbox = TRUE))
}
