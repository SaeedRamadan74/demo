let express = require('express');
let path = require('path');
let fs = require('fs');
let MongoClient = require('mongodb').MongoClient;
let bodyParser = require('body-parser');
let app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Serve home page
app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Serve profile picture
app.get('/profile-picture', function (req, res) {
  let img = fs.readFileSync(path.join(__dirname, "images/profile-1.jpg"));
  res.writeHead(200, { 'Content-Type': 'image/jpg' });
  res.end(img, 'binary');
});

// Connection URLs
let mongoUrlLocal = "mongodb://admin:password@localhost:27017/my-db?authSource=admin"; // for local dev
let mongoUrlDocker = "mongodb://admin:password@mongodb:27017/my-db?authSource=admin";  // for docker compose

// Use environment variable if set, else default to docker url
let mongoUrl = process.env.MONGO_URL || mongoUrlDocker;

let mongoClientOptions = { useNewUrlParser: true, useUnifiedTopology: true };
let databaseName = "my-db";

// Update profile
app.post('/update-profile', function (req, res) {
  let userObj = req.body;

  MongoClient.connect(mongoUrl, mongoClientOptions, function (err, client) {
    if (err) {
      console.error("MongoDB connection error:", err);
      return res.status(500).send({ error: "Database connection failed" });
    }

    let db = client.db(databaseName);
    userObj['userid'] = 1;

    let myquery = { userid: 1 };
    let newvalues = { $set: userObj };

    db.collection("users").updateOne(myquery, newvalues, { upsert: true }, function (err) {
      client.close();
      if (err) {
        console.error("Update error:", err);
        return res.status(500).send({ error: "Database update failed" });
      }
      console.log("Profile updated:", userObj);
      res.send(userObj);
    });
  });
});

// Get profile
app.get('/get-profile', function (req, res) {
  MongoClient.connect(mongoUrl, mongoClientOptions, function (err, client) {
    if (err) {
      console.error("MongoDB connection error:", err);
      return res.status(500).send({ error: "Database connection failed" });
    }

    let db = client.db(databaseName);

    db.collection("users").findOne({ userid: 1 }, function (err, result) {
      client.close();
      if (err) {
        console.error("Find error:", err);
        return res.status(500).send({ error: "Database query failed" });
      }
      res.send(result || {});
    });
  });
});

app.listen(3000, function () {
  console.log("app listening on port 3000!");
});

