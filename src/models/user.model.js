const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
{
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 30,
        index: true,
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        index: true,
    },

    password: {
        type: String,
        required: true,
        minlength: 6
    },

    bio: {
        type: String,
        default: ""
    },

    role: {
        type: String,
        enum: ["user", "admin", "owner"],
        default: "user",
        index: true,
    },

    status: {
        type: String,
        enum: ["active", "banned"],
        default: "active",
        index: true,
    }

},
{
    timestamps: true
});

// Compound index for role and status queries
userSchema.index({ role: 1, status: 1 });

const userModel = mongoose.model("user", userSchema);

module.exports = userModel;