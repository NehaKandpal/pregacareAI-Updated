// We won't crash if MongoDB is not running anymore.
const connectDB = async () => {
    console.log("Using In-Memory Database for Prototype. No MongoDB required!");
};

module.exports = connectDB;
