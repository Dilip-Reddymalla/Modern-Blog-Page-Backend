const postModel = require("../models/post.model");
const mongoose = require("mongoose");

// GET /api/get?page=&limit=&sort=
async function getAllPosts(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    const sortBy = req.query.sort === "popular" ? { likesCount: -1, createdAt: -1 } : { createdAt: -1 };

    const match = { status: "published", approvalStatus: "approved" };

    const pipeline = [
      { $match: match },
      { $sort: sortBy },
      { $facet: {
          data: [
            { $skip: skip },
            { $limit: limit },
            { $lookup: { from: "users", localField: "author", foreignField: "_id", as: "author" } },
            { $unwind: { path: "$author", preserveNullAndEmptyArrays: true } },
            { $addFields: { commentsCount: { $size: { $ifNull: ["$comments", []] } } } },
            { $project: { title: 1, slug:1, coverImage:1, "author._id":1, "author.username":1, likesCount:1, commentsCount:1, tags:1, createdAt:1 } }
          ],
          totalCount: [{ $count: "count" }]
      } },
    ];

    const result = await postModel.aggregate(pipeline).allowDiskUse(true);
    const posts = (result[0] && result[0].data) || [];
    const totalPosts = (result[0] && result[0].totalCount[0] && result[0].totalCount[0].count) || 0;

    res.status(200).json({ count: posts.length, totalPosts, totalPages: Math.ceil(totalPosts/limit), currentPage: page, posts });
  } catch (error) {
    next(error);
  }
}

async function pendingAprovalPosts(req, res, next) {
  try {
    const posts = await postModel.find({ status: "published", approvalStatus: "pending" }).sort({ createdAt: -1 }).lean();
    res.status(200).json({ count: posts.length, posts });
  } catch (error) {
    next(error);
  }
}

async function postBySlug(req, res, next) {
  try {
    const currentUserId = req.user?.id || null;

    const post = await postModel
      .findOne({ slug: req.params.slug })
      .select("title slug content coverImage tags likes likesCount comments createdAt author")
      .populate("author", "username")
      .populate("comments.user", "username")
      .lean();

    if (!post) return res.status(404).json({ message: "Post not found" });

    const userLiked = currentUserId
      ? (post.likes || []).some((likeId) => likeId.toString() === currentUserId)
      : false;

    const { likes, ...postData } = post;

    res.json({
      message: "Post fetched",
      post: {
        ...postData,
        userLiked,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function postByTag(req, res, next) {
  try {
    const posts = await postModel.find({ status: "published", approvalStatus: "approved", tags: { $in: [req.params.tag] } }).select("title slug tags createdAt").limit(50).lean();
    res.status(200).json({ message: "Fetched posts with the tag", posts });
  } catch (error) {
    next(error);
  }
}

async function searchPosts(req, res, next) {
  try {
    const { query } = req.query;
    if (!query) return res.status(400).json({ message: "Search query is required" });

    // Try text search first (requires text index). Fallback to regex if aggregation fails.
    const match = { status: "published", approvalStatus: "approved", $text: { $search: query } };
    const pipeline = [
      { $match: match },
      { $addFields: { commentsCount: { $size: { $ifNull: ["$comments", []] } }, score: { $meta: "textScore" } } },
      { $sort: { score: -1, createdAt: -1 } },
      { $limit: 50 },
      { $lookup: { from: "users", localField: "author", foreignField: "_id", as: "author" } },
      { $unwind: { path: "$author", preserveNullAndEmptyArrays: true } },
      { $project: { title:1, slug:1, "author.username":1, likesCount:1, commentsCount:1, createdAt:1 } }
    ];

    let posts = [];
    try {
      posts = await postModel.aggregate(pipeline).allowDiskUse(true);
    } catch (err) {
      // Fallback to regex search
      posts = await postModel.find({ status: "published", approvalStatus: "approved", $or: [ { title: { $regex: query, $options: "i" } }, { content: { $regex: query, $options: "i" } } ] }).select("title slug createdAt").limit(50).lean();
    }

    res.status(200).json({ count: posts.length, posts });
  } catch (error) {
    next(error);
  }
}

async function getDrafts(req, res, next) {
  try {
    const userId = req.user.id;
    const drafts = await postModel.find({ author: userId, status: "draft" }).sort({ createdAt: -1 }).lean();
    res.status(200).json({ count: drafts.length, drafts });
  } catch (error) {
    next(error);
  }
}

module.exports = { getAllPosts, pendingAprovalPosts, postBySlug, postByTag, searchPosts, getDrafts };
