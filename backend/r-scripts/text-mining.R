library(mongolite)
library(jsonlite)
library(tm)
library(wordcloud)
library(SnowballC)
library(tidytext)
library(dplyr)
library(ggplot2)

# Advanced Text Mining and Topic Analysis
perform_text_mining <- function() {
  # Connect to MongoDB
  conn <- mongo(collection = "posts", db = "bda_mini", url = "mongodb://localhost:27017")
  
  # Fetch posts with content
  posts <- conn$find(
    query = '{}',
    fields = '{"content": 1, "hashtags": 1, "timestamp": 1, "engagement.likes": 1}',
    limit = 5000
  )
  
  if (nrow(posts) > 0) {
    # Text preprocessing
    corpus <- Corpus(VectorSource(posts$content))
    
    # Text cleaning pipeline
    corpus_clean <- corpus %>%
      tm_map(content_transformer(tolower)) %>%
      tm_map(removePunctuation) %>%
      tm_map(removeNumbers) %>%
      tm_map(removeWords, stopwords("english")) %>%
      tm_map(stripWhitespace) %>%
      tm_map(stemDocument)
    
    # Create document-term matrix
    dtm <- DocumentTermMatrix(corpus_clean)
    
    # Remove sparse terms
    dtm_reduced <- removeSparseTerms(dtm, 0.99)
    
    # Convert to matrix for analysis
    dtm_matrix <- as.matrix(dtm_reduced)
    
    # Calculate term frequencies
    term_freq <- colSums(dtm_matrix)
    term_freq_df <- data.frame(
      term = names(term_freq),
      frequency = term_freq,
      stringsAsFactors = FALSE
    ) %>%
      arrange(desc(frequency))
    
    # Top terms
    top_terms <- head(term_freq_df, 50)
    
    # Hashtag analysis
    all_hashtags <- unlist(posts$hashtags)
    hashtag_freq <- table(all_hashtags)
    hashtag_df <- data.frame(
      hashtag = names(hashtag_freq),
      frequency = as.numeric(hashtag_freq),
      stringsAsFactors = FALSE
    ) %>%
      arrange(desc(frequency))
    
    # Popular hashtags
    top_hashtags <- head(hashtag_df, 20)
    
    # Content length analysis
    posts$content_length <- nchar(posts$content)
    content_stats <- list(
      avg_length = mean(posts$content_length),
      max_length = max(posts$content_length),
      min_length = min(posts$content_length),
      correlation_with_engagement = cor(posts$content_length, 
                                       posts$engagement$likes, 
                                       use = "complete.obs")
    )
    
    # Prepare results
    results <- list(
      term_analysis = list(
        top_terms = top_terms,
        total_unique_terms = nrow(term_freq_df),
        most_frequent_terms = head(top_terms, 10)
      ),
      hashtag_analysis = list(
        top_hashtags = top_hashtags,
        total_unique_hashtags = length(unique(all_hashtags)),
        most_popular_hashtags = head(top_hashtags, 10)
      ),
      content_analysis = list(
        stats = content_stats,
        total_posts_analyzed = nrow(posts),
        avg_daily_posts = nrow(posts) / length(unique(as.Date(posts$timestamp)))
      )
    )
    
  } else {
    results <- list(error = "No posts available for text mining.")
  }
  
  return(results)
}

# Execute text mining
results <- perform_text_mining()
print(toJSON(results, auto_unbox = TRUE))