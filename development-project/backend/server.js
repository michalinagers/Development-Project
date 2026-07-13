const express = require("express");
const cors = require("cors");
const app = express();
const { redisClient, connectRedis } = require("./routes/redis");
const userRoutes = require("./routes/userRoutes");
const userLogin = require("./routes/userLogin");
const appointments = require("./routes/appointments");
const patients = require("./routes/patientlist");
const results = require("./routes/results");


//middleware
app.use(cors());
app.use(express.json());

//redis connection first before starting server because other routes depend on it
//otherwise they might try to use redis before it is connected
//and that would cause errors
connectRedis()
  .then(() => {
    console.log("Redis ready");

    app.use("/users", userRoutes);
    app.use("/auth", userLogin);
    app.use("/appointments", appointments);
    app.use("/patientlist", patients);
    app.use("/results", results);


    // start server
    const PORT = 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Redis failed to connect:", err);
  });
