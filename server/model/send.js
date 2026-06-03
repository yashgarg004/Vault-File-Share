import mongoose from "mongoose";

const SenderSchema = new mongoose.Schema(
    {
        mainfile: {
            type: String,
            required: true
        },
        demofile: {
            type: String,
            required: true
        },
        paymentMethods: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },
        payment_id: {
            type: String,
        },
        amount: {
            type: Number,
            required: true
        },
        timer: {
            type: Number,
            required: function () {
                return !this.isPublic;
            },
            default: null,
        },
        sendBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        status: {
            type: String,
            enum: ["pending", "sent", "claimed", "paid", "downloaded", "expired", "listed"],
            default: "pending"
        },
        transactionId: {
            type: String,
            unique: true,
            required: true,
        },
        expiryAt: {
            type: Date,
            required: function () {
                return !this.isPublic;
            },
            default: null,
        },
        sendMode: {
            type: String,
            enum: ["private", "public"],
            default: "private",
        },

        receiver_email: {
            type: String,
            default: null,
            trim: true,
            lowercase: true,
        },

        receivers: [
            {
                email: {
                    type: String,
                },
                downloaded: {
                    type: Boolean,
                    default: false,
                },
                downloadAllowed: {
                    type: Boolean,
                    default: true,
                },
                downloadedAt: {
                    type: Date,
                    default: null,
                },
            },
        ],
        isPublic: {
            type: Boolean,
            default: false,
        },
        publicDownloads: {
            type: Number,
            default: 0,
        },
        publicBuyers: [
            {
                email: {
                    type: String,
                },
                downloadedAt: {
                    type: Date,
                }
            },
        ],
        parentFileId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Sender",
            default: null,
        },
        accessToken: {
            type: String,
            index: true,
            default: null,
        },
        paymentStatus: {
            type: String,
            enum: ["pending", "claimed", "paid"],
            default: "pending",
        },
        downloadUsed: {
            type: Boolean,
            default: false,
        },
        downloadedAt: {
            type: Date,
            default: null,
        },
        buyerUser: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        fileCategory: {
            type: String,
            enum: ["private_send", "public_listing", "received_copy"],
            default: "private_send",
        },
        recordType: {
            type: String,
            enum: ["parent", "child"],
            default: "parent",
        },
        downloadAllowed: {
            type: Boolean,
            default: false,
        },

        
    },
    { timestamps: true }
);


SenderSchema.index({ transactionId: 1 });
SenderSchema.index({ receiver_email: 1 });
SenderSchema.index({ expiryAt: 1 });
SenderSchema.index({ sendBy: 1 });

const Sender = mongoose.model("Sender", SenderSchema);
export default Sender;