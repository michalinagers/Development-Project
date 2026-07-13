const { createClient } = require("redis");

const redisClient = createClient({
  url: "redis://default:JN9AcqjmQL7DZ8wt2XYcUJvs0IwZ1zJ3@redis-11370.crce204.eu-west-2-3.ec2.cloud.redislabs.com:11370",
  socket: {
    keepAlive: 5000,        //to prevent connections from being closed even if there are no requests from the client
    //https://learn.microsoft.com/en-us/azure/azure-cache-for-redis/cache-best-practices-connection
    reconnectStrategy: () => 1000
  }
  //https://www.youtube.com/watch?v=eYBINZRRcmM this is the tutorial i found
  //which helped me fix the redis connection issue ''Redis Client Error: Error: read ETIMEDOUT at TCP.onStreamRead (node:internal/stream_base_commons:216:20)
  //the ping interval forces the client to send a ping to the server every 10 seconds to keep the connection alive
});

redisClient.on("error", (err) => console.error("Redis Client Error:", err));

const connectRedis = async () => {
  await redisClient.connect();
  console.log("Redis connected");
};

module.exports = { redisClient, connectRedis };
