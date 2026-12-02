import mongoose from "mongoose";
import Questions from "../models/Questions.js";
import User from "../models/auth.js";

export async function postAnswer(req, res) {
  const { id } = req.params;
  const { answerBody } = req.body;
  if (!mongoose.isObjectIdOrHexString(id) || typeof answerBody !== "string" || !answerBody.trim()) {
    return res.status(400).json({ message: "Enter an answer for a valid question." });
  }
  try {
    const author = await User.findById(req.userId).select("name");
    if (!author) return res.status(401).json({ message: "Please log in again." });
    const updated = await Questions.findByIdAndUpdate(id, {
      $push: { answer: { answerBody, userAnswered: author.name, userId: req.userId } },
      $inc: { noOfAnswers: 1 },
    }, { new: true });
    if (!updated) return res.sendStatus(404);
    res.json(updated);
  } catch {
    res.status(500).json({ message: "Could not save the answer." });
  }
}

export async function deleteAnswer(req, res) {
  const { id } = req.params;
  const { answerId } = req.body;
  if (!mongoose.isObjectIdOrHexString(id) || !mongoose.isObjectIdOrHexString(answerId)) return res.sendStatus(400);
  try {
    const result = await Questions.updateOne(
      { _id: id, answer: { $elemMatch: { _id: answerId, userId: req.userId } } },
      { $pull: { answer: { _id: answerId, userId: req.userId } }, $inc: { noOfAnswers: -1 } }
    );
    if (!result.modifiedCount) return res.sendStatus(404);
    res.json({ message: "Answer deleted." });
  } catch {
    res.status(500).json({ message: "Could not delete the answer." });
  }
}
