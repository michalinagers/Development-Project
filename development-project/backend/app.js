const express = require('express');
const cors = require('cors');
const app = express();


const userRoutes = require('./routes/userRoutes');
const userLogin = require('./routes/userLogin'); 

//middleware
app.use(cors());
app.use(express.json());

//routes
app.use('/users', userRoutes);
app.use('/auth', userLogin);  

//starting server
app.listen(5000, () => console.log('Server running on port 5000'));
