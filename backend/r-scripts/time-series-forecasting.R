library(mongolite)
library(jsonlite)
library(forecast)
library(dplyr)

# Time Series Forecasting for Social Media Engagement
perform_forecasting <- function() {
  # Connect to MongoDB
  conn <- mongo(collection = "posts", db = "bda_mini", url = "mongodb://localhost:27017")
  
  # Fetch time series data
  time_series_data <- conn$aggregate('[
    {
      "$group": {
        "_id": {
          "$dateToString": { "format": "%Y-%m-%d", "date": "$timestamp" }
        },
        "posts": { "$sum": 1 },
        "total_engagement": {
          "$sum": {
            "$add": ["$engagement.likes", "$engagement.retweets", "$engagement.comments"]
          }
        },
        "avg_engagement": {
          "$avg": {
            "$add": ["$engagement.likes", "$engagement.retweets", "$engagement.comments"]
          }
        }
      }
    },
    { "$sort": { "_id": 1 } }
  ]')
  
  if (nrow(time_series_data) > 14) {
    # Convert to time series
    ts_engagement <- ts(time_series_data$total_engagement, frequency = 7)
    
    # Fit multiple models
    models <- list()
    
    # ARIMA model
    models$arima <- auto.arima(ts_engagement)
    
    # ETS model
    models$ets <- ets(ts_engagement)
    
    # Simple exponential smoothing
    models$ses <- ses(ts_engagement)
    
    # Generate forecasts
    forecasts <- list()
    forecast_days <- 7
    
    for (model_name in names(models)) {
      forecast_result <- forecast(models[[model_name]], h = forecast_days)
      forecasts[[model_name]] <- list(
        mean = as.numeric(forecast_result$mean),
        lower = as.numeric(forecast_result$lower[, 2]),
        upper = as.numeric(forecast_result$upper[, 2])
      )
    }
    
    # Model accuracy comparison
    accuracy_metrics <- lapply(models, function(model) {
      acc <- accuracy(model)
      list(
        ME = acc[1, "ME"],
        RMSE = acc[1, "RMSE"],
        MAE = acc[1, "MAE"],
        MPE = acc[1, "MPE"],
        MAPE = acc[1, "MAPE"]
      )
    })
    
    # Prepare results
    results <- list(
      historical_data = list(
        dates = time_series_data$_id,
        engagement = time_series_data$total_engagement,
        posts = time_series_data$posts
      ),
      forecasts = forecasts,
      model_accuracy = accuracy_metrics,
      best_model = names(which.min(sapply(accuracy_metrics, function(x) x$RMSE))),
      forecast_period = forecast_days
    )
    
  } else {
    results <- list(error = "Insufficient data for forecasting. Need at least 15 days of data.")
  }
  
  return(results)
}

# Execute and output results
results <- perform_forecasting()
print(toJSON(results, auto_unbox = TRUE))