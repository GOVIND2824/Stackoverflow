import Questions from "../models/Questions.js";
import User from "../models/auth.js";
import mongoose from "mongoose";

export async function AskQuestion(req, res) {
  const { questionTitle, questionBody, questionTags } = req.body;
  try {
    const author = await User.findById(req.userId).select("name");
    if (!author) return res.sendStatus(401);
    await Questions.create({ questionTitle, questionBody, questionTags, userId: req.userId, userPosted: author.name });
    res.json("Posted a question successfully");
  } catch {
    res.status(400).json({ message: "Could not post the question." });
  }
}

export async function getAllQuestions(_req, res) {
  try {
    res.json(await Questions.find().sort({ askedOn: -1 }));
  } catch {
    res.status(500).json({ message: "Could not load questions." });
  }
}

export async function deleteQuestion(req, res) {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) return res.sendStatus(400);
  try {
    const result = await Questions.deleteOne({ _id: id, userId: req.userId });
    if (!result.deletedCount) return res.sendStatus(404);
    res.json({ message: "Question deleted." });
  } catch {
    res.status(500).json({ message: "Could not delete the question." });
  }
}

export async function voteQuestion(req, res) {
  const { id } = req.params;
  const direction = req.body.value;
  if (!mongoose.isObjectIdOrHexString(id) || !["upVote", "downVote"].includes(direction)) return res.sendStatus(400);
  const other = direction === "upVote" ? "downVote" : "upVote";
  const voters = { $ifNull: ["$" + direction, []] };
  const otherVoters = { $ifNull: ["$" + other, []] };
  const voter = req.userId;
  try {
    const result = await Questions.updateOne({ _id: id }, [{ $set: {
      [direction]: { $cond: [
        { $in: [voter, voters] },
        { $setDifference: [voters, [voter]] },
        { $setUnion: [voters, [voter]] },
      ] },
      [other]: { $setDifference: [otherVoters, [voter]] },
    } }]);
    if (!result.matchedCount) return res.sendStatus(404);
    res.json({ message: "Vote saved." });
  } catch {
    res.status(500).json({ message: "Could not save the vote." });
  }
}
